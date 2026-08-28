import axios from 'axios';
import type { Partido, Equipo, EstadoPartido, EquipoCatalogo } from '../modelos/tipos';

/**
 * TheSportsDB — proveedor adicional usado únicamente para la Liga FUTVE (Venezuela), que
 * football-data.org no cubre en ningún plan (verificado en vivo: Venezuela no aparece en su
 * catálogo de competiciones). Usa la clave pública de pruebas "3": para tráfico de producción
 * real conviene solicitar una clave propia gratuita en https://www.thesportsdb.com/support (nivel
 * "Free" de su Patreon), ya que la clave "3" es compartida por todo el mundo y sus límites de
 * velocidad son informales y variables.
 *
 * Igual que football-data.org, NO expone estadísticas de partido (remates, corners, tarjetas,
 * faltas, fuera de juego) — solo resultados y calendario. Tampoco tiene un endpoint de
 * enfrentamientos-directos ni de tabla de posiciones confiable en el plan gratuito, así que esos
 * dos datos para equipos de FUTVE dependen exclusivamente de lo que se vaya acumulando en
 * Supabase con el tiempo, no de una consulta directa.
 *
 * IMPORTANTE — espacio de IDs: los IDs de equipos/eventos de TheSportsDB son numéricos, igual que
 * los de football-data.org. Para que nunca choquen al compartir las mismas tablas de Supabase
 * (`equipos`, `partidos`), se les suma `DESPLAZAMIENTO_ID` antes de guardarlos. `rutas/equipos.ts`
 * decide a qué proveedor consultar mirando si el ID cae por encima de ese desplazamiento
 * (`esIdFutve`).
 */

const DESPLAZAMIENTO_ID = 900_000_000;

export function esIdFutve(id: number): boolean {
  return id >= DESPLAZAMIENTO_ID;
}
function conDesplazamiento(idOriginal: number): number {
  return DESPLAZAMIENTO_ID + idOriginal;
}
function sinDesplazamiento(idConDesplazamiento: number): number {
  return idConDesplazamiento - DESPLAZAMIENTO_ID;
}

const CLIENTE = axios.create({
  baseURL: 'https://www.thesportsdb.com/api/v1/json/3',
  timeout: 10_000,
});

/** Nombre exacto que usa TheSportsDB internamente — verificado en vivo, no es el nombre de marca. */
const NOMBRE_LIGA_EN_PROVEEDOR = 'Venezuela Primera Division';
/** Nombre que se muestra en la app. */
const NOMBRE_LIGA_FUTVE = 'Liga FUTVE';

async function conGuardas<T>(etiqueta: string, accion: () => Promise<T>, valorPorDefecto: T): Promise<T> {
  try {
    return await accion();
  } catch (error: any) {
    console.warn(`[thesportsdb] Falló "${etiqueta}": HTTP ${error?.response?.status ?? '?'} ${error?.message ?? error}`);
    return valorPorDefecto;
  }
}

function mapearEstado(status: string): EstadoPartido {
  if (['FT', 'AET', 'AP', 'Match Finished'].includes(status)) return 'finalizado';
  if (['1H', '2H', 'HT', 'LIVE', 'ET'].includes(status)) return 'en_juego';
  if (status === 'Postponed') return 'aplazado';
  if (status === 'Cancelled' || status === 'Abandoned') return 'cancelado';
  return 'programado'; // NS (Not Started) y similares
}

function mapearEquipoCatalogo(t: any): EquipoCatalogo {
  return {
    id: conDesplazamiento(Number(t.idTeam)),
    nombre: t.strTeam,
    escudoUrl: t.strTeamBadge ?? t.strBadge ?? '',
    pais: 'Venezuela',
    competenciaCodigo: 'VE1',
  };
}

function equipoDesdeEvento(idOriginal: string, nombre: string, escudo: string | null): Equipo {
  return { id: conDesplazamiento(Number(idOriginal)), nombre, escudoUrl: escudo ?? '', pais: 'Venezuela' };
}

/** TheSportsDB no siempre entrega `strTimestamp` (UTC confiable); si falta, se compone con fecha+hora. */
function fechaHoraIso(evento: any): string {
  if (evento.strTimestamp) return evento.strTimestamp.endsWith('Z') ? evento.strTimestamp : `${evento.strTimestamp}Z`;
  return `${evento.dateEvent}T${evento.strTime ?? '00:00:00'}Z`;
}

function numeroOnull(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  return Number.isNaN(n) ? null : n;
}

function mapearPartido(evento: any): Partido {
  return {
    id: conDesplazamiento(Number(evento.idEvent)),
    competicionNombre: NOMBRE_LIGA_FUTVE,
    ligaIdProveedor: null, // sin endpoint de tabla de posiciones confiable en el plan gratuito
    temporada: evento.dateEvent ? new Date(evento.dateEvent).getFullYear() : null,
    etapa: 'REGULAR_SEASON',
    fechaHoraIso: fechaHoraIso(evento),
    estado: mapearEstado(evento.strStatus),
    local: equipoDesdeEvento(evento.idHomeTeam, evento.strHomeTeam, evento.strHomeTeamBadge),
    visitante: equipoDesdeEvento(evento.idAwayTeam, evento.strAwayTeam, evento.strAwayTeamBadge),
    golesLocal: numeroOnull(evento.intHomeScore),
    golesVisitante: numeroOnull(evento.intAwayScore),
  };
}

async function obtenerEquiposLigaFutve(): Promise<EquipoCatalogo[]> {
  return conGuardas(
    'equipos-futve',
    async () => {
      const { data } = await CLIENTE.get('/search_all_teams.php', { params: { l: NOMBRE_LIGA_EN_PROVEEDOR } });
      return (data.teams ?? []).map(mapearEquipoCatalogo);
    },
    [],
  );
}

async function obtenerProximoPartido(equipoIdConDesplazamiento: number): Promise<Partido | null> {
  return conGuardas(
    `proximo-partido-futve:${equipoIdConDesplazamiento}`,
    async () => {
      const idOriginal = sinDesplazamiento(equipoIdConDesplazamiento);
      const { data } = await CLIENTE.get('/eventsnext.php', { params: { id: idOriginal } });
      const evento = data.events?.[0];
      return evento ? mapearPartido(evento) : null;
    },
    null,
  );
}

/**
 * TheSportsDB solo entrega hasta 5 partidos finalizados por equipo en su plan gratuito (no acepta
 * un parámetro de cantidad) — un límite real de la fuente, no algo que podamos ampliar nosotros.
 * Sigue siendo mucho más honesto que fabricar más datos de los que existen.
 */
async function obtenerUltimosPartidosFinalizados(equipoIdConDesplazamiento: number): Promise<Partido[]> {
  return conGuardas(
    `ultimos-futve:${equipoIdConDesplazamiento}`,
    async () => {
      const idOriginal = sinDesplazamiento(equipoIdConDesplazamiento);
      const { data } = await CLIENTE.get('/eventslast.php', { params: { id: idOriginal } });
      return (data.results ?? []).map(mapearPartido);
    },
    [],
  );
}

export const proveedorTheSportsDb = {
  nombre: 'TheSportsDB (Liga FUTVE)',
  esIdFutve,
  obtenerEquiposLigaFutve,
  obtenerProximoPartido,
  obtenerUltimosPartidosFinalizados,
};
