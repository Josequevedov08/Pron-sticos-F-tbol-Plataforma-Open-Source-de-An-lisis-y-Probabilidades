import { Router } from 'express';
import { proveedorFootballData } from '../proveedores/footballData';
import {
  catalogoTieneDatos,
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

/**
 * Búsqueda y Almacenamiento Acumulativo bajo Demanda:
 * el catálogo de equipos (ligas cubiertas por el plan gratuito de
 * football-data.org) se sincroniza una única vez y luego toda búsqueda es
 * una simple consulta a Supabase, sin costo de API.
 */
rutaEquipos.get('/buscar', async (req, res) => {
  const consulta = (req.query.q as string | undefined)?.trim();
  if (!consulta || consulta.length < 2) {
    return res.status(400).json({ error: 'Escribe al menos 2 caracteres para buscar.' });
  }

  if (!(await catalogoTieneDatos())) {
    console.log('[equipos] Catálogo vacío: sincronizando por primera vez (puede tardar ~1 minuto)...');
    const equipos = await proveedorFootballData.sincronizarCatalogoCompleto();
    await guardarCatalogo(equipos);
  }

  const equipos = await buscarEnCatalogo(consulta);
  res.json({ equipos });
});

/**
 * Perfil de equipo bajo demanda: próximo partido (cacheado o recién pedido),
 * estadísticas de ambos equipos (calculadas por nosotros a partir de su
 * historial real), historial de enfrentamientos directos (acumulado en
 * Supabase) y la probabilidad calculada con el motor propio.
 */
rutaEquipos.get('/:id', async (req, res) => {
  const equipoId = Number(req.params.id);
  if (Number.isNaN(equipoId)) return res.status(400).json({ error: 'ID de equipo inválido.' });

  let partido = await obtenerProximoPartidoCacheado(equipoId);
  let fuentePartido: 'cache' | 'api' = 'cache';
  if (!partido) {
    partido = await proveedorFootballData.obtenerProximoPartido(equipoId);
    fuentePartido = 'api';
    if (partido) await guardarPartido(partido);
  }

  if (!partido) {
    return res.json({
      equipoId,
      proximoPartido: null,
      mensaje:
        'No se encontró un próximo partido para este equipo. Solo se cubren, por ahora, las ~12 competiciones del plan gratuito (principales ligas europeas, Champions League, Eurocopa y Mundial).',
    });
  }

  const temporada = partido.temporada ?? new Date().getFullYear();

  async function obtenerEstadisticas(id: number): Promise<EstadisticasEquipo | null> {
    const cacheadas = await obtenerEstadisticasCacheadas(id, temporada);
    if (cacheadas) return cacheadas;
    const finalizados = await proveedorFootballData.obtenerUltimosPartidosFinalizados(id, 10);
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

  // Historial H2H: reutiliza lo ya acumulado; si no hay nada guardado todavía, pide una vez y lo guarda.
  let h2h = await obtenerHistorialH2HCacheado(partido.local.id, partido.visitante.id);
  if (h2h.length === 0) {
    h2h = await proveedorFootballData.obtenerHistorialEnfrentamientos(partido.id);
    if (h2h.length > 0) await guardarPartidos(h2h);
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
    estadisticasLocal,
    estadisticasVisitante,
    historialEnfrentamientos: h2h,
    probabilidad,
  });
});
