import { supabase } from '../db/supabaseClient';
import { entorno } from '../config/env';
import type { Equipo, Partido, EstadisticasEquipo, EquipoCatalogo } from '../modelos/tipos';

/**
 * Toda la lectura/escritura de la caché permanente y acumulativa en Supabase.
 * Cada función devuelve `null`/`[]` limpiamente si Supabase no está
 * configurado o si algo falla — nunca lanza, para que el flujo de la ruta
 * simplemente siga adelante y consulte la API como si no hubiera caché.
 */

function log(mensaje: string) {
  console.warn(`[supabase] ${mensaje}`);
}

function edadHoras(actualizadoEnIso: string): number {
  return (Date.now() - new Date(actualizadoEnIso).getTime()) / 3_600_000;
}

function filaAEquipo(fila: any): Equipo {
  return { id: fila.id, nombre: fila.nombre, escudoUrl: fila.escudo_url, pais: fila.pais ?? undefined };
}

function filaAPartido(fila: any, local: Equipo, visitante: Equipo): Partido {
  return {
    id: fila.id,
    competicionNombre: fila.competicion_nombre ?? 'Desconocida',
    ligaIdProveedor: fila.liga_id_proveedor,
    temporada: fila.temporada,
    etapa: fila.etapa ?? null,
    fechaHoraIso: fila.fecha_hora,
    estado: fila.estado,
    local,
    visitante,
    golesLocal: fila.goles_local,
    golesVisitante: fila.goles_visitante,
  };
}

function filaAEstadisticas(fila: any): EstadisticasEquipo {
  return {
    equipoId: fila.equipo_id,
    temporada: fila.temporada,
    partidosAnalizados: fila.partidos_analizados ?? 0,
    partidosComoLocal: fila.partidos_como_local ?? 0,
    partidosComoVisitante: fila.partidos_como_visitante ?? 0,
    promedioGolesFavor: Number(fila.promedio_goles_favor ?? 0),
    promedioGolesContra: Number(fila.promedio_goles_contra ?? 0),
    promedioGolesFavorLocal: Number(fila.promedio_goles_favor_local ?? 0),
    promedioGolesContraLocal: Number(fila.promedio_goles_contra_local ?? 0),
    promedioGolesFavorVisitante: Number(fila.promedio_goles_favor_visitante ?? 0),
    promedioGolesContraVisitante: Number(fila.promedio_goles_contra_visitante ?? 0),
    ultimosResultados: ((fila.ultimos_resultados ?? '').split('').filter(Boolean) as ('G' | 'E' | 'P')[]),
  };
}

export async function buscarEquiposEnBD(consulta: string): Promise<Equipo[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('equipos').select('*').ilike('nombre', `%${consulta}%`).limit(10);
  if (error) {
    log(`Falló búsqueda de equipos: ${error.message}`);
    return [];
  }
  return (data ?? []).map(filaAEquipo);
}

export async function guardarEquipos(equipos: Equipo[]): Promise<void> {
  if (!supabase || equipos.length === 0) return;
  const filas = equipos.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    escudo_url: e.escudoUrl,
    pais: e.pais ?? null,
    actualizado_en: new Date().toISOString(),
  }));
  const { error } = await supabase.from('equipos').upsert(filas, { onConflict: 'id' });
  if (error) log(`Falló guardar equipos: ${error.message}`);
}

export async function obtenerEquipoPorId(id: number): Promise<Equipo | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('equipos').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return filaAEquipo(data);
}

/** Próximo partido cacheado de un equipo, o `null` si no hay uno vigente (vencido o ausente). */
export async function obtenerProximoPartidoCacheado(equipoId: number): Promise<Partido | null> {
  if (!supabase) return null;
  const ahoraIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('partidos')
    .select('*')
    .or(`equipo_local_id.eq.${equipoId},equipo_visitante_id.eq.${equipoId}`)
    .gte('fecha_hora', ahoraIso)
    .order('fecha_hora', { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  if (edadHoras(data.actualizado_en) > entorno.ttlProximoPartidoHoras) return null;

  const [local, visitante] = await Promise.all([
    obtenerEquipoPorId(data.equipo_local_id),
    obtenerEquipoPorId(data.equipo_visitante_id),
  ]);
  if (!local || !visitante) return null;
  return filaAPartido(data, local, visitante);
}

export async function guardarPartido(partido: Partido): Promise<void> {
  if (!supabase) return;
  await guardarEquipos([partido.local, partido.visitante]);
  const fila = {
    id: partido.id,
    equipo_local_id: partido.local.id,
    equipo_visitante_id: partido.visitante.id,
    competicion_nombre: partido.competicionNombre,
    liga_id_proveedor: partido.ligaIdProveedor,
    temporada: partido.temporada,
    etapa: partido.etapa,
    fecha_hora: partido.fechaHoraIso,
    estado: partido.estado,
    goles_local: partido.golesLocal,
    goles_visitante: partido.golesVisitante,
    actualizado_en: new Date().toISOString(),
  };
  const { error } = await supabase.from('partidos').upsert(fila, { onConflict: 'id' });
  if (error) log(`Falló guardar partido ${partido.id}: ${error.message}`);
}

export async function guardarPartidos(partidos: Partido[]): Promise<void> {
  for (const partido of partidos) {
    await guardarPartido(partido);
  }
}

/**
 * Historial acumulado de enfrentamientos directos entre dos equipos, tal como
 * se haya ido guardando en `partidos` hasta ahora (nunca vacío solo porque
 * "no se pidió hoy": crece cada vez que alguien consulta este cruce y la API
 * trae partidos nuevos).
 */
export async function obtenerHistorialH2HCacheado(equipoAId: number, equipoBId: number): Promise<Partido[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('partidos')
    .select('*')
    .or(
      `and(equipo_local_id.eq.${equipoAId},equipo_visitante_id.eq.${equipoBId}),and(equipo_local_id.eq.${equipoBId},equipo_visitante_id.eq.${equipoAId})`,
    )
    // Solo partidos ya jugados: el "próximo partido" entre estos mismos dos equipos también vive en esta
    // tabla y calzaría con el filtro de arriba, pero no es historial — es el partido que se está analizando.
    .eq('estado', 'finalizado')
    .order('fecha_hora', { ascending: false })
    .limit(10);
  if (error || !data || data.length === 0) return [];

  const equiposCache = new Map<number, Equipo>();
  const partidos: Partido[] = [];
  for (const fila of data) {
    let local = equiposCache.get(fila.equipo_local_id) ?? (await obtenerEquipoPorId(fila.equipo_local_id));
    let visitante = equiposCache.get(fila.equipo_visitante_id) ?? (await obtenerEquipoPorId(fila.equipo_visitante_id));
    if (!local || !visitante) continue;
    equiposCache.set(local.id, local);
    equiposCache.set(visitante.id, visitante);
    partidos.push(filaAPartido(fila, local, visitante));
  }
  return partidos;
}

export async function obtenerEstadisticasCacheadas(equipoId: number, temporada: number): Promise<EstadisticasEquipo | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('estadisticas_equipo')
    .select('*')
    .eq('equipo_id', equipoId)
    .eq('temporada', temporada)
    .maybeSingle();
  if (error || !data) return null;
  if (edadHoras(data.actualizado_en) > entorno.ttlEstadisticasHoras) return null;
  return filaAEstadisticas(data);
}

export async function guardarEstadisticas(estadisticas: EstadisticasEquipo): Promise<void> {
  if (!supabase) return;
  const fila = {
    equipo_id: estadisticas.equipoId,
    temporada: estadisticas.temporada,
    partidos_analizados: estadisticas.partidosAnalizados,
    partidos_como_local: estadisticas.partidosComoLocal,
    partidos_como_visitante: estadisticas.partidosComoVisitante,
    promedio_goles_favor: estadisticas.promedioGolesFavor,
    promedio_goles_contra: estadisticas.promedioGolesContra,
    promedio_goles_favor_local: estadisticas.promedioGolesFavorLocal,
    promedio_goles_contra_local: estadisticas.promedioGolesContraLocal,
    promedio_goles_favor_visitante: estadisticas.promedioGolesFavorVisitante,
    promedio_goles_contra_visitante: estadisticas.promedioGolesContraVisitante,
    ultimos_resultados: estadisticas.ultimosResultados.join(''),
    actualizado_en: new Date().toISOString(),
  };
  const { error } = await supabase.from('estadisticas_equipo').upsert(fila, { onConflict: 'equipo_id,temporada' });
  if (error) log(`Falló guardar estadísticas de equipo ${estadisticas.equipoId}: ${error.message}`);
}

// ── Catálogo de búsqueda (equipos de las competiciones libres de football-data.org) ──────────────

/** ¿Ya se sincronizó el catálogo alguna vez? Evita repetir la sincronización costosa en cada búsqueda. */
/** ¿Ya hay algún equipo de football-data.org (cualquier competición menos VE1/FUTVE) en el catálogo? */
export async function catalogoTieneEquiposFootballData(): Promise<boolean> {
  if (!supabase) return false;
  const { count, error } = await supabase
    .from('catalogo_equipos')
    .select('*', { count: 'exact', head: true })
    .neq('competencia_codigo', 'VE1');
  if (error) {
    log(`Falló comprobar el catálogo (football-data): ${error.message}`);
    return false;
  }
  return (count ?? 0) > 0;
}

/** ¿Ya se sincronizó el catálogo de la Liga FUTVE (TheSportsDB)? */
export async function catalogoTieneEquiposFutve(): Promise<boolean> {
  if (!supabase) return false;
  const { count, error } = await supabase
    .from('catalogo_equipos')
    .select('*', { count: 'exact', head: true })
    .eq('competencia_codigo', 'VE1');
  if (error) {
    log(`Falló comprobar el catálogo (FUTVE): ${error.message}`);
    return false;
  }
  return (count ?? 0) > 0;
}

export async function guardarCatalogo(equipos: EquipoCatalogo[]): Promise<void> {
  if (!supabase || equipos.length === 0) return;
  // Deduplicado defensivo: un `upsert` en un solo lote falla si hay dos filas con el mismo ID
  // (ej. un club que juega tanto su liga local como una copa internacional cubierta).
  const unicos = Array.from(new Map(equipos.map((e) => [e.id, e])).values());
  const filas = unicos.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    escudo_url: e.escudoUrl,
    competencia_codigo: e.competenciaCodigo,
    actualizado_en: new Date().toISOString(),
  }));
  const { error } = await supabase.from('catalogo_equipos').upsert(filas, { onConflict: 'id' });
  if (error) log(`Falló guardar catálogo: ${error.message}`);
}

export async function buscarEnCatalogo(consulta: string): Promise<Equipo[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('catalogo_equipos').select('*').ilike('nombre', `%${consulta}%`).limit(10);
  if (error) {
    log(`Falló búsqueda en catálogo: ${error.message}`);
    return [];
  }
  return (data ?? []).map((f) => ({ id: f.id, nombre: f.nombre, escudoUrl: f.escudo_url }));
}
