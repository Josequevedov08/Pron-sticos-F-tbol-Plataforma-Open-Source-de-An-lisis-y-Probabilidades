import cron from 'node-cron';
import { competicionesActivas } from '../config/competiciones';
import { entorno } from '../config/env';
import { guardarEnCache, edadCacheHoras } from '../cache/cacheService';
import { partidosProximosDeCompeticion, tablaDeCompeticion, cuadroDeCompeticion, estadisticasDeEquipo } from '../proveedores/repositorio';
import type { EstadisticasEquipo } from '../modelos/tipos';

/**
 * Refresca la caché por lotes, respetando el límite diario de requests del
 * plan gratuito de API-Football (~100/día). En vez de recorrer las ~50
 * competiciones configuradas de una sola vez (lo que agotaría la cuota),
 * este trabajo:
 *  1. Prioriza competiciones cuya caché ya expiró (más antigua primero).
 *  2. Corta el ciclo al llegar a `MAX_REQUESTS_POR_CICLO`.
 *  3. Se ejecuta cada `HORAS_ENTRE_REFRESCOS` horas (variable de entorno),
 *     de forma que en el día se cubren todas las competiciones de forma
 *     rotativa sin exceder la cuota.
 */

const MAX_REQUESTS_POR_CICLO = 15;
const TTL_HORAS_PARTIDOS = entorno.horasEntreRefrescos;
const TTL_HORAS_TABLA = 12;
const VENTANA_DIAS_PARTIDOS = 2;

let requestsUsadosEnCiclo = 0;

function puedeSeguir(): boolean {
  return requestsUsadosEnCiclo < MAX_REQUESTS_POR_CICLO;
}

async function refrescarCompeticion(competicionId: string) {
  const { obtenerCompeticionPorId } = await import('../config/competiciones');
  const competicion = obtenerCompeticionPorId(competicionId);
  if (!competicion || competicion.idApiFootball === null) return;

  if (!puedeSeguir()) return;
  const partidos = await partidosProximosDeCompeticion(competicion, VENTANA_DIAS_PARTIDOS);
  requestsUsadosEnCiclo += 1;
  guardarEnCache(`partidos:${competicion.id}`, partidos);

  if (!puedeSeguir()) return;
  const tabla = await tablaDeCompeticion(competicion);
  requestsUsadosEnCiclo += 1;
  guardarEnCache(`tabla:${competicion.id}`, tabla);

  if (competicion.formato !== 'liga' && puedeSeguir()) {
    const cuadro = await cuadroDeCompeticion(competicion);
    requestsUsadosEnCiclo += 1;
    guardarEnCache(`cuadro:${competicion.id}`, cuadro);
  }

  // Estadísticas de los equipos que juegan próximamente (necesarias para el motor de probabilidad).
  const equiposUnicos = new Map<number, string>();
  for (const partido of partidos) {
    equiposUnicos.set(partido.local.id, competicion.id);
    equiposUnicos.set(partido.visitante.id, competicion.id);
  }
  for (const [equipoId] of equiposUnicos) {
    if (!puedeSeguir()) break;
    const claveCache = `estadisticas:${equipoId}:${competicion.id}`;
    if ((edadCacheHoras(claveCache) ?? Infinity) < TTL_HORAS_TABLA) continue; // aún fresca, ahorra requests
    const estadisticas: EstadisticasEquipo | null = await estadisticasDeEquipo(competicion, equipoId);
    requestsUsadosEnCiclo += 1;
    if (estadisticas) guardarEnCache(claveCache, estadisticas);
  }
}

export async function ejecutarCicloDeRefresco() {
  requestsUsadosEnCiclo = 0;
  const competiciones = competicionesActivas();

  // Prioriza las competiciones con caché más vieja (o nunca cacheadas).
  const ordenadas = [...competiciones].sort((a, b) => {
    const edadA = edadCacheHoras(`partidos:${a.id}`) ?? Infinity;
    const edadB = edadCacheHoras(`partidos:${b.id}`) ?? Infinity;
    return edadB - edadA;
  });

  for (const competicion of ordenadas) {
    if (!puedeSeguir()) break;
    const edad = edadCacheHoras(`partidos:${competicion.id}`);
    if (edad !== null && edad < TTL_HORAS_PARTIDOS) continue;
    try {
      await refrescarCompeticion(competicion.id);
    } catch (error) {
      console.warn(`[refresco-programado] Error refrescando ${competicion.id}: ${(error as Error).message}`);
    }
  }
  console.log(`[refresco-programado] Ciclo terminado. Requests usados: ${requestsUsadosEnCiclo}/${MAX_REQUESTS_POR_CICLO}`);
}

export function iniciarTrabajoDeRefresco() {
  // Corre una vez al iniciar el servidor...
  ejecutarCicloDeRefresco().catch((e) => console.warn('[refresco-programado] Falló el ciclo inicial:', e.message));
  // ...y luego cada N horas configuradas.
  const horas = Math.max(1, entorno.horasEntreRefrescos);
  cron.schedule(`0 */${horas} * * *`, () => {
    ejecutarCicloDeRefresco().catch((e) => console.warn('[refresco-programado] Falló el ciclo:', e.message));
  });
}
