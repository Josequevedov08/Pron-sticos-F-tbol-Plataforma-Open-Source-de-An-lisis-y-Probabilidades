import axios from 'axios';
import { entorno, tieneFootballData } from '../config/env';
import type {
  ProveedorDatosFutbol,
  Partido,
  FilaTabla,
  LlaveEliminatoria,
  EstadisticasEquipo,
  Equipo,
  EstadoPartido,
} from '../modelos/tipos';

/**
 * Adaptador de respaldo para football-data.org.
 *
 * El plan gratuito de football-data.org solo cubre un subgrupo de ligas top
 * europeas (ver `idFootballDataOrg` en `config/competiciones.ts`) y no expone
 * estadísticas de equipo detalladas ni head-to-head en su nivel gratuito, por
 * lo que esas funciones devuelven vacío/null: el motor de probabilidad debe
 * tolerar esto y apoyarse en API-Football cuando esté disponible.
 */

const CLIENTE = axios.create({
  baseURL: 'https://api.football-data.org/v4',
  headers: { 'X-Auth-Token': entorno.footballDataKey },
  timeout: 10_000,
});

function mapearEstado(estado: string): EstadoPartido {
  if (['IN_PLAY', 'PAUSED'].includes(estado)) return 'en_juego';
  if (estado === 'FINISHED') return 'finalizado';
  if (estado === 'POSTPONED') return 'aplazado';
  if (['CANCELLED', 'SUSPENDED'].includes(estado)) return 'cancelado';
  return 'programado';
}

function mapearEquipo(equipo: any): Equipo {
  return { id: equipo.id, nombre: equipo.name, escudoUrl: equipo.crest };
}

function mapearPartido(partido: any, competicionId: string): Partido {
  return {
    id: partido.id,
    competicionId,
    fechaHoraIso: partido.utcDate,
    estado: mapearEstado(partido.status),
    local: mapearEquipo(partido.homeTeam),
    visitante: mapearEquipo(partido.awayTeam),
    golesLocal: partido.score?.fullTime?.home ?? null,
    golesVisitante: partido.score?.fullTime?.away ?? null,
    ronda: partido.stage,
  };
}

async function obtenerPartidosProximos(idCompeticion: number, competicionId: string, dias: number): Promise<Partido[]> {
  const hoy = new Date();
  const desde = hoy.toISOString().slice(0, 10);
  const hasta = new Date(hoy.getTime() + dias * 86_400_000).toISOString().slice(0, 10);
  const { data } = await CLIENTE.get(`/competitions/${idCompeticion}/matches`, {
    params: { dateFrom: desde, dateTo: hasta },
  });
  return (data.matches ?? []).map((m: any) => mapearPartido(m, competicionId));
}

async function obtenerTablaPosiciones(idCompeticion: number): Promise<FilaTabla[]> {
  const { data } = await CLIENTE.get(`/competitions/${idCompeticion}/standings`);
  const tabla = data.standings?.find((s: any) => s.type === 'TOTAL')?.table ?? [];
  return tabla.map((fila: any): FilaTabla => ({
    posicion: fila.position,
    equipo: mapearEquipo(fila.team),
    jugados: fila.playedGames,
    ganados: fila.won,
    empatados: fila.draw,
    perdidos: fila.lost,
    golesFavor: fila.goalsFor,
    golesContra: fila.goalsAgainst,
    diferenciaGoles: fila.goalDifference,
    puntos: fila.points,
    forma: fila.form ?? undefined,
  }));
}

// No disponible en el plan gratuito: se delega en API-Football cuando exista clave.
async function obtenerCuadroEliminatoria(): Promise<LlaveEliminatoria[]> {
  return [];
}

async function obtenerEstadisticasEquipo(): Promise<EstadisticasEquipo | null> {
  return null;
}

async function obtenerHistorialEnfrentamientos(): Promise<Partido[]> {
  return [];
}

async function buscarEquipos(consulta: string): Promise<Equipo[]> {
  const { data } = await CLIENTE.get('/teams', { params: { name: consulta } });
  return (data.teams ?? []).map(mapearEquipo);
}

export const proveedorFootballData: ProveedorDatosFutbol = {
  nombre: 'football-data.org',
  disponible: tieneFootballData,
  obtenerPartidosProximos,
  obtenerTablaPosiciones: (idCompeticion) => obtenerTablaPosiciones(idCompeticion),
  obtenerCuadroEliminatoria,
  obtenerEstadisticasEquipo,
  obtenerHistorialEnfrentamientos,
  buscarEquipos,
};
