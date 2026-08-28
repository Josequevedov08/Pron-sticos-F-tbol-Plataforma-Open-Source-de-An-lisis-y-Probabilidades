import type { Partido, EstadisticasEquipo } from '../modelos/tipos';

/**
 * Calcula las estadísticas de un equipo (promedios de goles, forma reciente)
 * a partir de su historial real de partidos finalizados. Ningún proveedor
 * gratuito expone ya un endpoint de "estadísticas de equipo" para la
 * temporada actual, así que se calculan aquí mismo — más transparente además:
 * cualquiera puede revisar exactamente cómo se obtiene cada promedio.
 */
export function calcularEstadisticasDesdeHistorial(equipoId: number, temporada: number, partidos: Partido[]): EstadisticasEquipo {
  const finalizados = partidos.filter((p) => p.estado === 'finalizado' && p.golesLocal !== null && p.golesVisitante !== null);
  const ordenados = [...finalizados].sort((a, b) => a.fechaHoraIso.localeCompare(b.fechaHoraIso));

  let golesFavorTotal = 0;
  let golesContraTotal = 0;
  let golesFavorLocal = 0;
  let golesContraLocal = 0;
  let partidosComoLocal = 0;
  let golesFavorVisitante = 0;
  let golesContraVisitante = 0;
  let partidosComoVisitante = 0;
  const resultados: ('G' | 'E' | 'P')[] = [];

  for (const partido of ordenados) {
    const esLocal = partido.local.id === equipoId;
    const golesFavor = (esLocal ? partido.golesLocal : partido.golesVisitante) as number;
    const golesContra = (esLocal ? partido.golesVisitante : partido.golesLocal) as number;

    golesFavorTotal += golesFavor;
    golesContraTotal += golesContra;
    if (esLocal) {
      golesFavorLocal += golesFavor;
      golesContraLocal += golesContra;
      partidosComoLocal += 1;
    } else {
      golesFavorVisitante += golesFavor;
      golesContraVisitante += golesContra;
      partidosComoVisitante += 1;
    }
    resultados.push(golesFavor > golesContra ? 'G' : golesFavor === golesContra ? 'E' : 'P');
  }

  const n = ordenados.length;
  const promedio = (total: number, cantidad: number) => (cantidad > 0 ? Number((total / cantidad).toFixed(2)) : 0);

  return {
    equipoId,
    temporada,
    partidosAnalizados: n,
    promedioGolesFavor: promedio(golesFavorTotal, n),
    promedioGolesContra: promedio(golesContraTotal, n),
    promedioGolesFavorLocal: promedio(golesFavorLocal, partidosComoLocal),
    promedioGolesContraLocal: promedio(golesContraLocal, partidosComoLocal),
    promedioGolesFavorVisitante: promedio(golesFavorVisitante, partidosComoVisitante),
    promedioGolesContraVisitante: promedio(golesContraVisitante, partidosComoVisitante),
    ultimosResultados: resultados.slice(-5),
  };
}
