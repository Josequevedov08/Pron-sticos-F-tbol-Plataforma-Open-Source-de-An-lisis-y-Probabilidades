/** Modelos de datos internos, normalizados sin importar de qué proveedor vinieron. */

export interface Equipo {
  id: number;
  nombre: string;
  escudoUrl: string;
  pais?: string;
}

export type EstadoPartido = 'programado' | 'en_juego' | 'finalizado' | 'aplazado' | 'cancelado';

export interface Partido {
  id: number;
  competicionId: string;
  fechaHoraIso: string;
  estado: EstadoPartido;
  local: Equipo;
  visitante: Equipo;
  golesLocal: number | null;
  golesVisitante: number | null;
  ronda?: string;
}

export interface FilaTabla {
  posicion: number;
  equipo: Equipo;
  jugados: number;
  ganados: number;
  empatados: number;
  perdidos: number;
  golesFavor: number;
  golesContra: number;
  diferenciaGoles: number;
  puntos: number;
  forma?: string; // ej. "GGEPG"
}

export interface LlaveEliminatoria {
  ronda: string;
  partidos: Partido[];
}

export interface EstadisticasEquipo {
  equipoId: number;
  partidosAnalizados: number;
  promedioGolesFavor: number;
  promedioGolesContra: number;
  promedioGolesFavorLocal: number;
  promedioGolesContraLocal: number;
  promedioGolesFavorVisitante: number;
  promedioGolesContraVisitante: number;
  ultimosResultados: ('G' | 'E' | 'P')[]; // más reciente al final
}

/** Contrato común que debe cumplir cualquier adaptador de proveedor de datos. */
export interface ProveedorDatosFutbol {
  nombre: string;
  disponible(): boolean;
  obtenerPartidosProximos(idApiFootball: number, competicionId: string, dias: number): Promise<Partido[]>;
  obtenerTablaPosiciones(idApiFootball: number, competicionId: string): Promise<FilaTabla[]>;
  obtenerCuadroEliminatoria(idApiFootball: number, competicionId: string): Promise<LlaveEliminatoria[]>;
  obtenerEstadisticasEquipo(idApiFootball: number, equipoId: number): Promise<EstadisticasEquipo | null>;
  obtenerHistorialEnfrentamientos(equipoLocalId: number, equipoVisitanteId: number): Promise<Partido[]>;
  buscarEquipos(consulta: string): Promise<Equipo[]>;
}
