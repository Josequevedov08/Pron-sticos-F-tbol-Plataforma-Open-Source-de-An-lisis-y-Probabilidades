import axios from 'axios';
import { entorno, tieneFootballData } from '../config/env';
import type { Partido, Equipo, EstadoPartido, EquipoCatalogo, PosicionTabla } from '../modelos/tipos';

/**
 * football-data.org es el único proveedor de datos en vivo.
 *
 * Se descartó API-Football: su plan gratuito bloquea el parámetro `next`
 * (próximo partido), restringe `season` a 2022-2024 (nada de temporada
 * actual) y bloquea `last` en head-to-head — verificado en vivo contra la
 * API real, no es una suposición. football-data.org sí entrega temporada
 * actual para las competiciones de su plan gratuito (TIER_ONE), a costa de
 * cubrir menos ligas (~12): Premier League, Championship, LaLiga,
 * Bundesliga, Serie A, Ligue 1, Eredivisie, Primeira Liga, Brasileirão,
 * Champions League, Eurocopa y Mundial. Fuera de esas competiciones no hay
 * datos de temporada actual disponibles gratis en ningún proveedor conocido.
 *
 * Como el plan gratuito tampoco expone un endpoint de estadísticas de
 * equipo, las estadísticas para el motor de probabilidad se calculan
 * nosotros mismos a partir del historial de partidos finalizados
 * (ver `analitica/calculoForma.ts`), en vez de depender de un endpoint que
 * no existe en el plan gratuito de nadie.
 */

const CLIENTE = axios.create({
  baseURL: 'https://api.football-data.org/v4',
  headers: entorno.footballDataKey ? { 'X-Auth-Token': entorno.footballDataKey } : {},
  timeout: 10_000,
});

// football-data.org limita el plan gratuito a ~10 requests/minuto. Se encola en vez de dejar que el
// servidor responda 429.
const MAX_LLAMADAS_POR_MINUTO = 9;
const VENTANA_MS = 60_000;
const historialLlamadas: number[] = [];

async function esperarTurno(): Promise<void> {
  const ahora = Date.now();
  while (historialLlamadas.length > 0 && ahora - historialLlamadas[0] > VENTANA_MS) {
    historialLlamadas.shift();
  }
  if (historialLlamadas.length >= MAX_LLAMADAS_POR_MINUTO) {
    const esperaMs = VENTANA_MS - (ahora - historialLlamadas[0]) + 250;
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, esperaMs)));
    return esperarTurno();
  }
  historialLlamadas.push(Date.now());
}

async function conGuardas<T>(etiqueta: string, accion: () => Promise<T>, valorPorDefecto: T): Promise<T> {
  if (!tieneFootballData()) return valorPorDefecto;
  try {
    await esperarTurno();
    return await accion();
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      console.warn(`[football-data.org] Clave inválida o sin permiso (HTTP ${status}) en "${etiqueta}". Revisa FOOTBALL_DATA_KEY en tu .env.`);
    } else if (status === 429) {
      console.warn(`[football-data.org] Límite de requests por minuto alcanzado en "${etiqueta}"; se omite esta vez.`);
    } else {
      console.warn(`[football-data.org] Falló "${etiqueta}": ${error?.message ?? error}`);
    }
    return valorPorDefecto;
  }
}

function mapearEstado(estado: string): EstadoPartido {
  if (['IN_PLAY', 'PAUSED'].includes(estado)) return 'en_juego';
  if (estado === 'FINISHED') return 'finalizado';
  if (estado === 'POSTPONED') return 'aplazado';
  if (['CANCELLED', 'SUSPENDED'].includes(estado)) return 'cancelado';
  return 'programado'; // SCHEDULED, TIMED
}

function mapearEquipo(equipo: any): Equipo {
  return { id: equipo.id, nombre: equipo.name, escudoUrl: equipo.crest };
}

function mapearPartido(match: any): Partido {
  const temporada = match.season?.startDate ? new Date(match.season.startDate).getFullYear() : null;
  return {
    id: match.id,
    competicionNombre: match.competition?.name ?? 'Desconocida',
    ligaIdProveedor: match.competition?.id ?? null,
    temporada,
    etapa: match.stage ?? null,
    fechaHoraIso: match.utcDate,
    estado: mapearEstado(match.status),
    local: mapearEquipo(match.homeTeam),
    visitante: mapearEquipo(match.awayTeam),
    golesLocal: match.score?.fullTime?.home ?? null,
    golesVisitante: match.score?.fullTime?.away ?? null,
  };
}

/** Códigos de competición incluidos en el plan gratuito (TIER_ONE) — se piden dinámicamente, nunca hardcoded. */
async function obtenerCompeticionesLibres(): Promise<string[]> {
  return conGuardas(
    'competiciones-libres',
    async () => {
      const { data } = await CLIENTE.get('/competitions');
      return (data.competitions ?? []).filter((c: any) => c.plan === 'TIER_ONE').map((c: any) => c.code as string);
    },
    [],
  );
}

/** Todo el roster de una competición — usado para construir el catálogo de búsqueda. */
async function obtenerEquiposDeCompeticion(codigo: string): Promise<EquipoCatalogo[]> {
  return conGuardas(
    `equipos-competicion:${codigo}`,
    async () => {
      const { data } = await CLIENTE.get(`/competitions/${codigo}/teams`);
      return (data.teams ?? []).map((t: any) => ({ ...mapearEquipo(t), competenciaCodigo: codigo }));
    },
    [],
  );
}

/**
 * Sincroniza el catálogo completo (todas las competiciones libres). Costoso (~12 requests); se llama
 * solo una vez. Un mismo club puede aparecer en más de una competición (ej. Real Madrid en LaLiga y en
 * la Champions League), así que se deduplica por ID antes de devolver la lista.
 */
async function sincronizarCatalogoCompleto(): Promise<EquipoCatalogo[]> {
  const codigos = await obtenerCompeticionesLibres();
  const porId = new Map<number, EquipoCatalogo>();
  for (const codigo of codigos) {
    for (const equipo of await obtenerEquiposDeCompeticion(codigo)) {
      if (!porId.has(equipo.id)) porId.set(equipo.id, equipo);
    }
  }
  return Array.from(porId.values());
}

async function obtenerProximoPartido(equipoId: number): Promise<Partido | null> {
  return conGuardas(
    `proximo-partido:${equipoId}`,
    async () => {
      const { data } = await CLIENTE.get(`/teams/${equipoId}/matches`, { params: { status: 'SCHEDULED', limit: 1 } });
      const match = data.matches?.[0];
      return match ? mapearPartido(match) : null;
    },
    null,
  );
}

/** Un solo pedido de partidos finalizados, opcionalmente acotado a una temporada concreta. */
async function pedirPartidosFinalizados(equipoId: number, limite: number, temporada?: number): Promise<Partido[]> {
  return conGuardas(
    `finalizados:${equipoId}:${temporada ?? 'actual'}`,
    async () => {
      const params: Record<string, unknown> = { status: 'FINISHED', limit: limite };
      if (temporada !== undefined) params.season = temporada;
      const { data } = await CLIENTE.get(`/teams/${equipoId}/matches`, { params });
      return (data.matches ?? []).map(mapearPartido);
    },
    [],
  );
}

/**
 * Últimos partidos finalizados de un equipo — insumo para calcular sus estadísticas nosotros mismos.
 *
 * BUG CORREGIDO: por defecto, este endpoint de football-data.org solo devuelve partidos de la
 * temporada EN CURSO. A inicio de temporada eso puede ser 1 o 2 partidos — una muestra demasiado
 * pequeña para promedios de goles confiables (causaba probabilidades absurdas, ej. favoreciendo a
 * un equipo débil sobre uno fuerte por un solo resultado casual). Ahora, si la temporada actual no
 * alcanza el tamaño de muestra pedido, se completa con partidos de la temporada anterior hasta
 * juntar una muestra real y robusta de hasta `limite` partidos (recomendado: 10-15).
 */
async function obtenerUltimosPartidosFinalizados(equipoId: number, temporadaActual: number, limite: number): Promise<Partido[]> {
  const deTemporadaActual = await pedirPartidosFinalizados(equipoId, limite, temporadaActual);
  if (deTemporadaActual.length >= limite) return deTemporadaActual;

  const faltantes = limite - deTemporadaActual.length;
  const deTemporadaAnterior = await pedirPartidosFinalizados(equipoId, faltantes, temporadaActual - 1);

  const combinados = [...deTemporadaActual, ...deTemporadaAnterior];
  combinados.sort((a, b) => b.fechaHoraIso.localeCompare(a.fechaHoraIso)); // más reciente primero
  return combinados.slice(0, limite);
}

/**
 * Posición de un equipo en la tabla de su liga (solo aplica a formato de liga regular con tabla
 * única de tipo "TOTAL" — competiciones de copa/eliminatoria no tienen esto y deben mostrar la
 * fase del partido en su lugar).
 */
async function obtenerPosicionEnTabla(ligaIdProveedor: number, equipoId: number): Promise<PosicionTabla | null> {
  return conGuardas(
    `tabla:${ligaIdProveedor}`,
    async () => {
      const { data } = await CLIENTE.get(`/competitions/${ligaIdProveedor}/standings`);
      const tabla = data.standings?.find((s: any) => s.type === 'TOTAL')?.table;
      if (!tabla) return null;
      const fila = tabla.find((f: any) => f.team?.id === equipoId);
      if (!fila) return null;
      return { equipoId, posicion: fila.position, totalEquipos: tabla.length };
    },
    null,
  );
}

/**
 * Historial de enfrentamientos directos, a partir del ID de un partido concreto entre esos dos
 * equipos. Se ordena explícitamente de más reciente a más antiguo — el motor de probabilidad
 * pondera por recencia y depende de este orden, no se puede asumir que la API ya lo entregue así.
 */
async function obtenerHistorialEnfrentamientos(partidoId: number): Promise<Partido[]> {
  return conGuardas(
    `h2h:${partidoId}`,
    async () => {
      const { data } = await CLIENTE.get(`/matches/${partidoId}/head2head`, { params: { limit: 10 } });
      const partidos: Partido[] = (data.matches ?? []).map(mapearPartido);
      return partidos.sort((a, b) => b.fechaHoraIso.localeCompare(a.fechaHoraIso));
    },
    [],
  );
}

export const proveedorFootballData = {
  nombre: 'football-data.org',
  disponible: tieneFootballData,
  sincronizarCatalogoCompleto,
  obtenerProximoPartido,
  obtenerUltimosPartidosFinalizados,
  obtenerHistorialEnfrentamientos,
  obtenerPosicionEnTabla,
};
