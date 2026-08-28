import { Router } from 'express';
import { competicionesActivas, obtenerCompeticionPorId } from '../config/competiciones';
import { leerDeCache } from '../cache/cacheService';
import { buscarEquiposPorNombre, estadisticasDeEquipo, historialEnfrentamientos } from '../proveedores/repositorio';
import { calcularProbabilidadPartido } from '../analitica/motorProbabilidad';
import type { EstadisticasEquipo, Partido } from '../modelos/tipos';

export const rutaEquipos = Router();

/** Buscador global: nombre de equipo -> próximo partido + estadísticas, sin navegar menús. */
rutaEquipos.get('/buscar', async (req, res) => {
  const consulta = (req.query.q as string | undefined)?.trim();
  if (!consulta || consulta.length < 2) {
    return res.status(400).json({ error: 'Escribe al menos 2 caracteres para buscar.' });
  }
  try {
    const equipos = await buscarEquiposPorNombre(consulta);
    res.json({ equipos: equipos.slice(0, 10) });
  } catch {
    res.json({ equipos: [] }); // se omite limpiamente si el proveedor falla
  }
});

/** Busca el próximo partido cacheado de un equipo, recorriendo todas las competiciones activas. */
function buscarProximoPartidoDeEquipo(equipoId: number): { partido: Partido; competicionId: string } | null {
  for (const competicion of competicionesActivas()) {
    const partidos = leerDeCache<Partido[]>(`partidos:${competicion.id}`) ?? [];
    const encontrado = partidos.find(
      (p) => (p.local.id === equipoId || p.visitante.id === equipoId) && p.estado === 'programado',
    );
    if (encontrado) return { partido: encontrado, competicionId: competicion.id };
  }
  return null;
}

/** Perfil de equipo: próximo partido, estadísticas y análisis de probabilidad. */
rutaEquipos.get('/:id', async (req, res) => {
  const equipoId = Number(req.params.id);
  if (Number.isNaN(equipoId)) return res.status(400).json({ error: 'ID de equipo inválido.' });

  const proximo = buscarProximoPartidoDeEquipo(equipoId);
  if (!proximo) {
    return res.json({ equipoId, proximoPartido: null, mensaje: 'No hay partidos próximos en caché para este equipo.' });
  }

  const competicion = obtenerCompeticionPorId(proximo.competicionId);
  let estadisticasEquipo = leerDeCache<EstadisticasEquipo>(`estadisticas:${equipoId}:${proximo.competicionId}`);
  if (!estadisticasEquipo && competicion) {
    estadisticasEquipo = await estadisticasDeEquipo(competicion, equipoId);
  }

  const rivalId = proximo.partido.local.id === equipoId ? proximo.partido.visitante.id : proximo.partido.local.id;
  const estadisticasRival = leerDeCache<EstadisticasEquipo>(`estadisticas:${rivalId}:${proximo.competicionId}`);

  const h2h = await historialEnfrentamientos(proximo.partido.local.id, proximo.partido.visitante.id);

  const probabilidad = calcularProbabilidadPartido(
    proximo.partido.local.id === equipoId ? estadisticasEquipo : estadisticasRival,
    proximo.partido.visitante.id === equipoId ? estadisticasEquipo : estadisticasRival,
    h2h,
    proximo.partido.local.nombre,
    proximo.partido.visitante.nombre,
  );

  res.json({
    equipoId,
    proximoPartido: proximo.partido,
    competicionNombre: competicion?.nombre ?? proximo.competicionId,
    estadisticas: estadisticasEquipo,
    historialEnfrentamientos: h2h,
    probabilidad,
  });
});
