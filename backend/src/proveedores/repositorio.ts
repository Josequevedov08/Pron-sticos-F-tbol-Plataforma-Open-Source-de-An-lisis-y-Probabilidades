import type { Competicion } from '../config/competiciones';
import { proveedorApiFootball } from './apiFootball';
import { proveedorFootballData } from './footballData';
import type { Partido, FilaTabla, LlaveEliminatoria, EstadisticasEquipo, Equipo } from '../modelos/tipos';

/**
 * Orquesta los proveedores: intenta primero API-Football (principal, mayor
 * cobertura) y si falla o no tiene clave configurada, cae a football-data.org
 * cuando la competición tiene un código equivalente. Cualquier error de un
 * proveedor se atrapa y se registra, nunca se propaga: una competición o
 * equipo no disponible simplemente se omite del resultado.
 */

function log(mensaje: string) {
  console.warn(`[repositorio-datos] ${mensaje}`);
}

export async function partidosProximosDeCompeticion(competicion: Competicion, dias: number): Promise<Partido[]> {
  if (competicion.idApiFootball && proveedorApiFootball.disponible()) {
    try {
      return await proveedorApiFootball.obtenerPartidosProximos(competicion.idApiFootball, competicion.id, dias);
    } catch (error) {
      log(`API-Football falló para ${competicion.id}: ${(error as Error).message}`);
    }
  }
  if (competicion.idFootballDataOrg && proveedorFootballData.disponible()) {
    try {
      return await proveedorFootballData.obtenerPartidosProximos(
        typeof competicion.idFootballDataOrg === 'string' ? (competicion.idFootballDataOrg as any) : competicion.idFootballDataOrg,
        competicion.id,
        dias,
      );
    } catch (error) {
      log(`football-data.org falló para ${competicion.id}: ${(error as Error).message}`);
    }
  }
  log(`Sin fuente disponible para partidos de ${competicion.id}; se omite.`);
  return [];
}

export async function tablaDeCompeticion(competicion: Competicion): Promise<FilaTabla[]> {
  if (competicion.idApiFootball && proveedorApiFootball.disponible()) {
    try {
      return await proveedorApiFootball.obtenerTablaPosiciones(competicion.idApiFootball, competicion.id);
    } catch (error) {
      log(`API-Football (tabla) falló para ${competicion.id}: ${(error as Error).message}`);
    }
  }
  if (competicion.idFootballDataOrg && proveedorFootballData.disponible()) {
    try {
      return await proveedorFootballData.obtenerTablaPosiciones(competicion.idFootballDataOrg as any, competicion.id);
    } catch (error) {
      log(`football-data.org (tabla) falló para ${competicion.id}: ${(error as Error).message}`);
    }
  }
  return [];
}

export async function cuadroDeCompeticion(competicion: Competicion): Promise<LlaveEliminatoria[]> {
  if (competicion.idApiFootball && proveedorApiFootball.disponible()) {
    try {
      return await proveedorApiFootball.obtenerCuadroEliminatoria(competicion.idApiFootball, competicion.id);
    } catch (error) {
      log(`API-Football (cuadro) falló para ${competicion.id}: ${(error as Error).message}`);
    }
  }
  return [];
}

export async function estadisticasDeEquipo(competicion: Competicion, equipoId: number): Promise<EstadisticasEquipo | null> {
  if (competicion.idApiFootball && proveedorApiFootball.disponible()) {
    try {
      return await proveedorApiFootball.obtenerEstadisticasEquipo(competicion.idApiFootball, equipoId);
    } catch (error) {
      log(`API-Football (estadísticas) falló para equipo ${equipoId}: ${(error as Error).message}`);
    }
  }
  return null;
}

export async function historialEnfrentamientos(equipoLocalId: number, equipoVisitanteId: number): Promise<Partido[]> {
  if (proveedorApiFootball.disponible()) {
    try {
      return await proveedorApiFootball.obtenerHistorialEnfrentamientos(equipoLocalId, equipoVisitanteId);
    } catch (error) {
      log(`API-Football (h2h) falló: ${(error as Error).message}`);
    }
  }
  return [];
}

export async function buscarEquiposPorNombre(consulta: string): Promise<Equipo[]> {
  const resultados: Equipo[] = [];
  if (proveedorApiFootball.disponible()) {
    try {
      resultados.push(...(await proveedorApiFootball.buscarEquipos(consulta)));
    } catch (error) {
      log(`API-Football (búsqueda equipo) falló: ${(error as Error).message}`);
    }
  }
  if (resultados.length === 0 && proveedorFootballData.disponible()) {
    try {
      resultados.push(...(await proveedorFootballData.buscarEquipos(consulta)));
    } catch (error) {
      log(`football-data.org (búsqueda equipo) falló: ${(error as Error).message}`);
    }
  }
  return resultados;
}
