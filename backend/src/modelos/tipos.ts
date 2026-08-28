/** Modelos de datos internos, normalizados a partir de football-data.org (único proveedor). */

export interface Equipo {
  id: number;
  nombre: string;
  escudoUrl: string;
  pais?: string;
}

export type EstadoPartido = 'programado' | 'en_juego' | 'finalizado' | 'aplazado' | 'cancelado';

export interface Partido {
  id: number;
  competicionNombre: string;
  ligaIdProveedor: number | null;
  temporada: number | null;
  /** Fase del partido tal como la entrega el proveedor (ej. "REGULAR_SEASON", "LAST_16", "QUARTER_FINALS"). */
  etapa: string | null;
  fechaHoraIso: string;
  estado: EstadoPartido;
  local: Equipo;
  visitante: Equipo;
  golesLocal: number | null;
  golesVisitante: number | null;
}

export interface EstadisticasEquipo {
  equipoId: number;
  temporada: number;
  partidosAnalizados: number;
  partidosComoLocal: number;
  partidosComoVisitante: number;
  promedioGolesFavor: number;
  promedioGolesContra: number;
  promedioGolesFavorLocal: number;
  promedioGolesContraLocal: number;
  promedioGolesFavorVisitante: number;
  promedioGolesContraVisitante: number;
  ultimosResultados: ('G' | 'E' | 'P')[]; // más reciente al final
}

/** Un equipo del catálogo de búsqueda (equipos de las ligas cubiertas por el plan gratuito). */
export interface EquipoCatalogo extends Equipo {
  competenciaCodigo: string;
}

/** Posición de un equipo en la tabla de su competición (solo aplica a formato de liga regular). */
export interface PosicionTabla {
  equipoId: number;
  posicion: number;
  totalEquipos: number;
}
