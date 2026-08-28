import axios from 'axios';
import { entorno, tieneApiFootball } from '../config/env';
import type {
  ProveedorDatosFutbol,
  Partido,
  FilaTabla,
  LlaveEliminatoria,
  EstadisticasEquipo,
  Equipo,
  EstadoPartido,
} from '../modelos/tipos';

const CLIENTE = axios.create({
  baseURL: 'https://v3.football.api-sports.io',
  headers: { 'x-apisports-key': entorno.apiFootballKey },
  timeout: 10_000,
});

/** Traduce los códigos de estado corto de API-Football a nuestro enum interno. */
function mapearEstado(codigo: string): EstadoPartido {
  if (['1H', '2H', 'HT', 'ET', 'P', 'LIVE'].includes(codigo)) return 'en_juego';
  if (['FT', 'AET', 'PEN'].includes(codigo)) return 'finalizado';
  if (['PST'].includes(codigo)) return 'aplazado';
  if (['CANC', 'ABD', 'AWD', 'WO'].includes(codigo)) return 'cancelado';
  return 'programado';
}

function mapearEquipo(equipo: any): Equipo {
  return { id: equipo.id, nombre: equipo.name, escudoUrl: equipo.logo };
}

function mapearPartido(fixture: any, competicionId: string): Partido {
  return {
    id: fixture.fixture.id,
    competicionId,
    fechaHoraIso: fixture.fixture.date,
    estado: mapearEstado(fixture.fixture.status.short),
    local: mapearEquipo(fixture.teams.home),
    visitante: mapearEquipo(fixture.teams.away),
    golesLocal: fixture.goals.home,
    golesVisitante: fixture.goals.away,
    ronda: fixture.league?.round,
  };
}

async function obtenerPartidosProximos(idApiFootball: number, competicionId: string, dias: number): Promise<Partido[]> {
  const hoy = new Date();
  const desde = hoy.toISOString().slice(0, 10);
  const hasta = new Date(hoy.getTime() + dias * 86_400_000).toISOString().slice(0, 10);
  const temporada = hoy.getMonth() >= 6 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  const { data } = await CLIENTE.get('/fixtures', {
    params: { league: idApiFootball, season: temporada, from: desde, to: hasta },
  });
  return (data.response ?? []).map((f: any) => mapearPartido(f, competicionId));
}

async function obtenerTablaPosiciones(idApiFootball: number): Promise<FilaTabla[]> {
  const hoy = new Date();
  const temporada = hoy.getMonth() >= 6 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  const { data } = await CLIENTE.get('/standings', { params: { league: idApiFootball, season: temporada } });
  const tabla = data.response?.[0]?.league?.standings?.[0] ?? [];
  return tabla.map((fila: any): FilaTabla => ({
    posicion: fila.rank,
    equipo: mapearEquipo(fila.team),
    jugados: fila.all.played,
    ganados: fila.all.win,
    empatados: fila.all.draw,
    perdidos: fila.all.lose,
    golesFavor: fila.all.goals.for,
    golesContra: fila.all.goals.against,
    diferenciaGoles: fila.goalsDiff,
    puntos: fila.points,
    forma: fila.form,
  }));
}

async function obtenerCuadroEliminatoria(idApiFootball: number, competicionId: string): Promise<LlaveEliminatoria[]> {
  const hoy = new Date();
  const temporada = hoy.getMonth() >= 6 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  const { data } = await CLIENTE.get('/fixtures', { params: { league: idApiFootball, season: temporada } });
  const partidosPorRonda = new Map<string, Partido[]>();
  for (const fixture of data.response ?? []) {
    const ronda = fixture.league?.round ?? 'Sin ronda';
    if (!ronda.toLowerCase().includes('final') && !ronda.match(/round of|quarter|semi|group/i)) continue;
    const lista = partidosPorRonda.get(ronda) ?? [];
    lista.push(mapearPartido(fixture, competicionId));
    partidosPorRonda.set(ronda, lista);
  }
  return Array.from(partidosPorRonda.entries()).map(([ronda, partidos]) => ({ ronda, partidos }));
}

async function obtenerEstadisticasEquipo(idApiFootball: number, equipoId: number): Promise<EstadisticasEquipo | null> {
  const hoy = new Date();
  const temporada = hoy.getMonth() >= 6 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  const { data } = await CLIENTE.get('/teams/statistics', {
    params: { league: idApiFootball, season: temporada, team: equipoId },
  });
  const estadisticas = data.response;
  if (!estadisticas) return null;
  const forma: string = estadisticas.form ?? '';
  return {
    equipoId,
    partidosAnalizados: estadisticas.fixtures?.played?.total ?? 0,
    promedioGolesFavor: Number(estadisticas.goals?.for?.average?.total ?? 0),
    promedioGolesContra: Number(estadisticas.goals?.against?.average?.total ?? 0),
    promedioGolesFavorLocal: Number(estadisticas.goals?.for?.average?.home ?? 0),
    promedioGolesContraLocal: Number(estadisticas.goals?.against?.average?.home ?? 0),
    promedioGolesFavorVisitante: Number(estadisticas.goals?.for?.average?.away ?? 0),
    promedioGolesContraVisitante: Number(estadisticas.goals?.against?.average?.away ?? 0),
    ultimosResultados: forma
      .split('')
      .slice(-5)
      .map((c) => (c === 'W' ? 'G' : c === 'D' ? 'E' : 'P')),
  };
}

async function obtenerHistorialEnfrentamientos(equipoLocalId: number, equipoVisitanteId: number): Promise<Partido[]> {
  const { data } = await CLIENTE.get('/fixtures/headtohead', {
    params: { h2h: `${equipoLocalId}-${equipoVisitanteId}`, last: 10 },
  });
  return (data.response ?? []).map((f: any) => mapearPartido(f, 'h2h'));
}

async function buscarEquipos(consulta: string): Promise<Equipo[]> {
  const { data } = await CLIENTE.get('/teams', { params: { search: consulta } });
  return (data.response ?? []).map((r: any) => mapearEquipo(r.team));
}

export const proveedorApiFootball: ProveedorDatosFutbol = {
  nombre: 'API-Football',
  disponible: tieneApiFootball,
  obtenerPartidosProximos,
  obtenerTablaPosiciones: (idApiFootball) => obtenerTablaPosiciones(idApiFootball),
  obtenerCuadroEliminatoria,
  obtenerEstadisticasEquipo,
  obtenerHistorialEnfrentamientos,
  buscarEquipos,
};
