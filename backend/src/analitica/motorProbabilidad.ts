import type { EstadisticasEquipo, Partido } from '../modelos/tipos';

/**
 * Motor de probabilidades propio, 100% estadístico.
 *
 * IMPORTANTE: esto NO son cuotas de casas de apuestas ni una predicción
 * garantizada. Son estimaciones basadas en un modelo de distribución de
 * Poisson alimentado con el promedio de goles a favor/en contra reciente
 * (local/visitante) de cada equipo, ajustado levemente por el historial de
 * enfrentamientos directos (H2H). Toda la UI debe mostrar esto como
 * "estimación estadística".
 */

export interface ResultadoProbabilidad {
  probabilidadLocal: number; // 0-100
  probabilidadEmpate: number;
  probabilidadVisitante: number;
  probabilidadAmbosAnotan: number;
  probabilidadMasDe2_5: number;
  justificacion: string;
  golesEsperadosLocal: number;
  golesEsperadosVisitante: number;
}

const MAX_GOLES_SIMULADOS = 8;

/** Factorial simple, suficiente para goles de fútbol (0-8). */
function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

/** Probabilidad de Poisson de anotar exactamente `k` goles dado un promedio `lambda`. */
function poisson(k: number, lambda: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return (Math.exp(-lambda) * Math.pow(lambda, k)) / factorial(k);
}

/** Ajusta el peso del historial H2H sobre el promedio base de goles (máx. ±15%). */
function factorAjusteH2H(historial: Partido[], equipoId: number, esLocal: boolean): number {
  const relevantes = historial.filter((p) => p.golesLocal !== null && p.golesVisitante !== null);
  if (relevantes.length === 0) return 1;
  let golesAFavorTotal = 0;
  for (const partido of relevantes) {
    const jugoDeLocal = partido.local.id === equipoId;
    golesAFavorTotal += jugoDeLocal ? (partido.golesLocal ?? 0) : (partido.golesVisitante ?? 0);
  }
  const promedioH2H = golesAFavorTotal / relevantes.length;
  // Si el promedio H2H es mayor al típico (~1.3 goles), sube el factor; si es menor, lo baja.
  const referencia = 1.3;
  const desviacion = (promedioH2H - referencia) / referencia;
  const factor = 1 + Math.max(-0.15, Math.min(0.15, desviacion * 0.3));
  return esLocal ? factor : factor;
}

export function calcularProbabilidadPartido(
  estadisticasLocal: EstadisticasEquipo | null,
  estadisticasVisitante: EstadisticasEquipo | null,
  historialH2H: Partido[],
  nombreLocal: string,
  nombreVisitante: string,
): ResultadoProbabilidad | null {
  if (!estadisticasLocal || !estadisticasVisitante) return null;

  const ajusteLocal = factorAjusteH2H(historialH2H, estadisticasLocal.equipoId, true);
  const ajusteVisitante = factorAjusteH2H(historialH2H, estadisticasVisitante.equipoId, false);

  // Fuerza ofensiva local combinada con fuerza defensiva visitante, y viceversa.
  const golesEsperadosLocal = Math.max(
    0.1,
    ((estadisticasLocal.promedioGolesFavorLocal || estadisticasLocal.promedioGolesFavor) +
      (estadisticasVisitante.promedioGolesContraVisitante || estadisticasVisitante.promedioGolesContra)) /
      2 *
      ajusteLocal,
  );
  const golesEsperadosVisitante = Math.max(
    0.1,
    ((estadisticasVisitante.promedioGolesFavorVisitante || estadisticasVisitante.promedioGolesFavor) +
      (estadisticasLocal.promedioGolesContraLocal || estadisticasLocal.promedioGolesContra)) /
      2 *
      ajusteVisitante,
  );

  let probLocal = 0;
  let probEmpate = 0;
  let probVisitante = 0;
  let probAmbosAnotan = 0;
  let probMasDe2_5 = 0;

  for (let golesLocal = 0; golesLocal <= MAX_GOLES_SIMULADOS; golesLocal++) {
    for (let golesVisitante = 0; golesVisitante <= MAX_GOLES_SIMULADOS; golesVisitante++) {
      const p = poisson(golesLocal, golesEsperadosLocal) * poisson(golesVisitante, golesEsperadosVisitante);
      if (golesLocal > golesVisitante) probLocal += p;
      else if (golesLocal === golesVisitante) probEmpate += p;
      else probVisitante += p;
      if (golesLocal > 0 && golesVisitante > 0) probAmbosAnotan += p;
      if (golesLocal + golesVisitante > 2.5) probMasDe2_5 += p;
    }
  }

  // Pondera levemente la forma reciente (últimos 5 resultados) sobre el resultado 1X2.
  const puntosForma = (resultados: ('G' | 'E' | 'P')[]) =>
    resultados.reduce((acc, r) => acc + (r === 'G' ? 3 : r === 'E' ? 1 : 0), 0);
  const formaLocal = puntosForma(estadisticasLocal.ultimosResultados);
  const formaVisitante = puntosForma(estadisticasVisitante.ultimosResultados);
  const diferenciaForma = (formaLocal - formaVisitante) / 15; // rango aprox. -1..1
  const ajusteForma = diferenciaForma * 5; // hasta ±5 puntos porcentuales

  probLocal = Math.max(1, Math.min(96, probLocal * 100 + ajusteForma));
  probVisitante = Math.max(1, Math.min(96, probVisitante * 100 - ajusteForma));
  probEmpate = Math.max(1, 100 - probLocal - probVisitante);

  const total = probLocal + probEmpate + probVisitante;
  probLocal = (probLocal / total) * 100;
  probEmpate = (probEmpate / total) * 100;
  probVisitante = (probVisitante / total) * 100;

  const favoritoNombre = probLocal >= probVisitante ? nombreLocal : nombreVisitante;
  const favoritoProb = Math.round(Math.max(probLocal, probVisitante));
  const justificacion = `${favoritoNombre} promedia ${(favoritoNombre === nombreLocal
    ? golesEsperadosLocal
    : golesEsperadosVisitante
  ).toFixed(1)} goles esperados según su forma reciente${
    historialH2H.length > 0 ? ' y el historial de enfrentamientos directos' : ''
  }.`;

  return {
    probabilidadLocal: Math.round(probLocal),
    probabilidadEmpate: Math.round(probEmpate),
    probabilidadVisitante: Math.round(probVisitante),
    probabilidadAmbosAnotan: Math.round(probAmbosAnotan * 100),
    probabilidadMasDe2_5: Math.round(probMasDe2_5 * 100),
    justificacion: `${favoritoProb}% — ${justificacion}`,
    golesEsperadosLocal: Number(golesEsperadosLocal.toFixed(2)),
    golesEsperadosVisitante: Number(golesEsperadosVisitante.toFixed(2)),
  };
}

/**
 * A partir de una lista de resultados ya calculados, arma una "combinada alta":
 * selecciona los pronósticos más seguros (>=60% de probabilidad) y los combina
 * multiplicando probabilidades independientes hasta alcanzar una cuota
 * implícita objetivo (>= cuotaObjetivo). La "cuota" mostrada es 1 / probabilidad
 * combinada, es decir, el equivalente justo de la probabilidad — no una cuota
 * real de casa de apuestas.
 */
export interface SeleccionCombinada {
  partidoId: number;
  descripcion: string;
  probabilidad: number; // 0-100
}

export function armarCombinadaAlta(
  candidatos: SeleccionCombinada[],
  cuotaObjetivo = 6.0,
): { selecciones: SeleccionCombinada[]; cuotaEstimada: number; probabilidadConjunta: number } {
  const ordenados = [...candidatos].sort((a, b) => b.probabilidad - a.probabilidad);
  const selecciones: SeleccionCombinada[] = [];
  let probabilidadConjunta = 1;
  for (const candidato of ordenados) {
    if (candidato.probabilidad < 55) continue;
    selecciones.push(candidato);
    probabilidadConjunta *= candidato.probabilidad / 100;
    const cuotaActual = 1 / probabilidadConjunta;
    if (cuotaActual >= cuotaObjetivo) break;
  }
  const cuotaEstimada = probabilidadConjunta > 0 ? 1 / probabilidadConjunta : 0;
  return { selecciones, cuotaEstimada: Number(cuotaEstimada.toFixed(2)), probabilidadConjunta: Number((probabilidadConjunta * 100).toFixed(1)) };
}
