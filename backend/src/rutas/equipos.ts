import { Router } from 'express';
import { proveedorFootballData } from '../proveedores/footballData';
import { proveedorTheSportsDb, esIdFutve } from '../proveedores/theSportsDb';
import {
  catalogoTieneEquiposFootballData,
  catalogoTieneEquiposFutve,
  guardarCatalogo,
  buscarEnCatalogo,
  guardarPartido,
  guardarPartidos,
  obtenerProximoPartidoCacheado,
  obtenerHistorialH2HCacheado,
  obtenerEstadisticasCacheadas,
  guardarEstadisticas,
} from '../repositorios/equiposRepo';
import { calcularEstadisticasDesdeHistorial } from '../analitica/calculoForma';
import { calcularProbabilidadPartido } from '../analitica/motorProbabilidad';
import type { EstadisticasEquipo } from '../modelos/tipos';

export const rutaEquipos = Router();

/** Cuántos partidos finalizados se buscan como mínimo para tener una muestra robusta (ver footballData.ts). */
const TAMANO_MUESTRA_ESTADISTICAS = 12;

/**
 * Búsqueda y Almacenamiento Acumulativo bajo Demanda:
 * el catálogo de equipos se sincroniza una única vez por fuente (ligas cubiertas por el plan
 * gratuito de football-data.org, y por separado la Liga FUTVE vía TheSportsDB) y luego toda
 * búsqueda es una simple consulta a Supabase, sin costo de API.
 */
rutaEquipos.get('/buscar', async (req, res) => {
  const consulta = (req.query.q as string | undefined)?.trim();
  if (!consulta || consulta.length < 2) {
    return res.status(400).json({ error: 'Escribe al menos 2 caracteres para buscar.' });
  }

  if (!(await catalogoTieneEquiposFootballData())) {
    console.log('[equipos] Catálogo (football-data.org) vacío: sincronizando por primera vez (puede tardar ~1 minuto)...');
    const equipos = await proveedorFootballData.sincronizarCatalogoCompleto();
    await guardarCatalogo(equipos);
  }
  if (!(await catalogoTieneEquiposFutve())) {
    console.log('[equipos] Catálogo (Liga FUTVE) vacío: sincronizando por primera vez...');
    const equiposFutve = await proveedorTheSportsDb.obtenerEquiposLigaFutve();
    await guardarCatalogo(equiposFutve);
  }

  const equipos = await buscarEnCatalogo(consulta);
  res.json({ equipos });
});

/**
 * Perfil de equipo bajo demanda: próximo partido (cacheado o recién pedido),
 * estadísticas de ambos equipos (calculadas por nosotros a partir de su
 * historial real, con muestra robusta de hasta 12 partidos), historial de
 * enfrentamientos directos (acumulado en Supabase), posición en tabla (o
 * fase del torneo si no aplica) y la probabilidad calculada con el motor
 * propio.
 *
 * El proveedor a consultar (football-data.org o TheSportsDB para Liga FUTVE)
 * se decide mirando el ID: los IDs de FUTVE llevan un desplazamiento fijo
 * (`esIdFutve`) para nunca chocar con los de football-data.org.
 */
rutaEquipos.get('/:id', async (req, res) => {
  const equipoId = Number(req.params.id);
  if (Number.isNaN(equipoId)) return res.status(400).json({ error: 'ID de equipo inválido.' });
  const esFutve = esIdFutve(equipoId);

  let partido = await obtenerProximoPartidoCacheado(equipoId);
  let fuentePartido: 'cache' | 'api' = 'cache';
  if (!partido) {
    partido = esFutve
      ? await proveedorTheSportsDb.obtenerProximoPartido(equipoId)
      : await proveedorFootballData.obtenerProximoPartido(equipoId);
    fuentePartido = 'api';
    if (partido) await guardarPartido(partido);
  }

  if (!partido) {
    return res.json({
      equipoId,
      proximoPartido: null,
      mensaje: esFutve
        ? 'No se encontró un próximo partido para este equipo de la Liga FUTVE en la fuente disponible.'
        : 'No se encontró un próximo partido para este equipo. Solo se cubren, por ahora, las ~12 competiciones del plan gratuito (principales ligas europeas, Champions League, Eurocopa y Mundial) y la Liga FUTVE.',
    });
  }

  const temporada = partido.temporada ?? new Date().getFullYear();

  async function obtenerEstadisticas(id: number): Promise<EstadisticasEquipo | null> {
    const cacheadas = await obtenerEstadisticasCacheadas(id, temporada);
    if (cacheadas) return cacheadas;
    // Muestra robusta: si la temporada en curso no tiene suficientes partidos jugados todavía
    // (típico a inicio de temporada), se completa con la temporada anterior — ver footballData.ts.
    // (TheSportsDB no soporta esa combinación de temporadas en su plan gratuito: entrega como
    // máximo los últimos 5 partidos finalizados de un equipo, sin importar la temporada.)
    const finalizados = esIdFutve(id)
      ? await proveedorTheSportsDb.obtenerUltimosPartidosFinalizados(id)
      : await proveedorFootballData.obtenerUltimosPartidosFinalizados(id, temporada, TAMANO_MUESTRA_ESTADISTICAS);
    if (finalizados.length === 0) return null;
    await guardarPartidos(finalizados); // se acumulan también como historial general del equipo
    const estadisticas = calcularEstadisticasDesdeHistorial(id, temporada, finalizados);
    await guardarEstadisticas(estadisticas);
    return estadisticas;
  }

  const [estadisticasLocal, estadisticasVisitante] = await Promise.all([
    obtenerEstadisticas(partido.local.id),
    obtenerEstadisticas(partido.visitante.id),
  ]);

  // Historial H2H: reutiliza lo ya acumulado; si no hay nada guardado todavía, pide una vez y lo
  // guarda (TheSportsDB no tiene un endpoint confiable de H2H en su plan gratuito, así que para
  // FUTVE el historial solo crece con lo que se vaya acumulando de forma natural en Supabase).
  let h2h = await obtenerHistorialH2HCacheado(partido.local.id, partido.visitante.id);
  if (h2h.length === 0 && !esFutve) {
    h2h = await proveedorFootballData.obtenerHistorialEnfrentamientos(partido.id);
    if (h2h.length > 0) await guardarPartidos(h2h);
  }

  // Posición en tabla: solo tiene sentido en fase de liga regular con datos de football-data.org
  // (FUTVE no tiene endpoint de tabla confiable en el plan gratuito, así que `ligaIdProveedor`
  // queda en null para esos partidos y este bloque se omite automáticamente).
  let posicionLocal: number | null = null;
  let posicionVisitante: number | null = null;
  if (partido.etapa === 'REGULAR_SEASON' && partido.ligaIdProveedor) {
    const [tablaLocal, tablaVisitante] = await Promise.all([
      proveedorFootballData.obtenerPosicionEnTabla(partido.ligaIdProveedor, partido.local.id),
      proveedorFootballData.obtenerPosicionEnTabla(partido.ligaIdProveedor, partido.visitante.id),
    ]);
    posicionLocal = tablaLocal?.posicion ?? null;
    posicionVisitante = tablaVisitante?.posicion ?? null;
  }

  const probabilidad = calcularProbabilidadPartido(
    estadisticasLocal,
    estadisticasVisitante,
    h2h,
    partido.local.nombre,
    partido.visitante.nombre,
  );

  res.json({
    equipoId,
    proximoPartido: partido,
    fuentePartido,
    competicionNombre: partido.competicionNombre,
    posicionLocal,
    posicionVisitante,
    estadisticasLocal,
    estadisticasVisitante,
    historialEnfrentamientos: h2h,
    probabilidad,
  });
});
