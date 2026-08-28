import { Router } from 'express';
import { competicionesActivas, obtenerCompeticionPorId } from '../config/competiciones';
import { leerDeCache } from '../cache/cacheService';
import { calcularProbabilidadPartido, armarCombinadaAlta, type SeleccionCombinada } from '../analitica/motorProbabilidad';
import type { EstadisticasEquipo, Partido } from '../modelos/tipos';

export const rutaPartidos = Router();

interface PartidoConProbabilidad {
  partido: Partido;
  competicionNombre: string;
  probabilidad: ReturnType<typeof calcularProbabilidadPartido>;
}

/** Recorre la caché de todas las competiciones activas y calcula probabilidades para cada partido próximo. */
function calcularTodasLasProbabilidades(): PartidoConProbabilidad[] {
  const resultado: PartidoConProbabilidad[] = [];
  for (const competicion of competicionesActivas()) {
    const partidos = leerDeCache<Partido[]>(`partidos:${competicion.id}`) ?? [];
    for (const partido of partidos) {
      if (partido.estado !== 'programado') continue;
      const estadisticasLocal = leerDeCache<EstadisticasEquipo>(`estadisticas:${partido.local.id}:${competicion.id}`);
      const estadisticasVisitante = leerDeCache<EstadisticasEquipo>(`estadisticas:${partido.visitante.id}:${competicion.id}`);
      const probabilidad = calcularProbabilidadPartido(
        estadisticasLocal,
        estadisticasVisitante,
        [],
        partido.local.nombre,
        partido.visitante.nombre,
      );
      if (probabilidad) resultado.push({ partido, competicionNombre: competicion.nombre, probabilidad });
    }
  }
  return resultado;
}

/** 3 a 5 partidos con mayor probabilidad de acierto, para el carrusel de Inicio. */
rutaPartidos.get('/destacados', (_req, res) => {
  const todos = calcularTodasLasProbabilidades();
  const ordenados = todos
    .map((item) => ({
      ...item,
      probabilidadMaxima: Math.max(item.probabilidad!.probabilidadLocal, item.probabilidad!.probabilidadVisitante),
    }))
    .sort((a, b) => b.probabilidadMaxima - a.probabilidadMaxima)
    .slice(0, 5);
  res.json({
    destacados: ordenados.map((item) => ({
      partido: item.partido,
      competicionNombre: item.competicionNombre,
      probabilidad: item.probabilidad,
    })),
  });
});

/** Sugerencia de combinada alta (cuota objetivo estimada >= 6.0), construida con probabilidades independientes. */
rutaPartidos.get('/combinada-alta', (_req, res) => {
  const todos = calcularTodasLasProbabilidades();
  const candidatos: (SeleccionCombinada & { competicionNombre: string; partido: Partido })[] = todos.map((item) => {
    const local = item.probabilidad!.probabilidadLocal >= item.probabilidad!.probabilidadVisitante;
    return {
      partidoId: item.partido.id,
      descripcion: `${local ? item.partido.local.nombre : item.partido.visitante.nombre} gana (${item.competicionNombre})`,
      probabilidad: Math.max(item.probabilidad!.probabilidadLocal, item.probabilidad!.probabilidadVisitante),
      competicionNombre: item.competicionNombre,
      partido: item.partido,
    };
  });
  const combinada = armarCombinadaAlta(candidatos);
  res.json(combinada);
});

/** Búsqueda por competición y paginación general (usado como respaldo del filtro de ligas). */
rutaPartidos.get('/', (req, res) => {
  const idCompeticion = req.query.liga as string | undefined;
  if (!idCompeticion) return res.status(400).json({ error: 'Parámetro "liga" es requerido.' });
  const competicion = obtenerCompeticionPorId(idCompeticion);
  if (!competicion) return res.status(404).json({ error: 'Competición no encontrada.' });
  const partidos = leerDeCache<Partido[]>(`partidos:${competicion.id}`) ?? [];
  res.json({ competicionId: competicion.id, partidos });
});
