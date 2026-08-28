/** Cliente ligero para hablar con el backend. Todas las rutas quedan bajo /api (proxied por Vite en dev). */

const BASE = '/api';

async function obtenerJson<T>(ruta: string): Promise<T> {
  const respuesta = await fetch(`${BASE}${ruta}`);
  if (!respuesta.ok) {
    throw new Error(`Error al consultar ${ruta}: ${respuesta.status}`);
  }
  return respuesta.json() as Promise<T>;
}

export interface CompeticionResumen {
  id: string;
  nombre: string;
  pais: string;
  confederacion: string | null;
  tipo: string;
  formato: 'liga' | 'eliminatoria' | 'mixto';
  disponible: boolean;
}

export interface Equipo {
  id: number;
  nombre: string;
  escudoUrl: string;
  pais?: string;
}

export interface Partido {
  id: number;
  competicionId: string;
  fechaHoraIso: string;
  estado: string;
  local: Equipo;
  visitante: Equipo;
  golesLocal: number | null;
  golesVisitante: number | null;
  ronda?: string;
}

export interface ResultadoProbabilidad {
  probabilidadLocal: number;
  probabilidadEmpate: number;
  probabilidadVisitante: number;
  probabilidadAmbosAnotan: number;
  probabilidadMasDe2_5: number;
  justificacion: string;
  golesEsperadosLocal: number;
  golesEsperadosVisitante: number;
}

export interface PartidoDestacado {
  partido: Partido;
  competicionNombre: string;
  probabilidad: ResultadoProbabilidad;
}

export const api = {
  salud: () => obtenerJson<{ estado: string; proveedores: Record<string, boolean> }>('/salud'),
  ligas: () => obtenerJson<{ competiciones: CompeticionResumen[] }>('/ligas'),
  tablaDeLiga: (id: string) => obtenerJson<{ tabla: any[] }>(`/ligas/${id}/tabla`),
  cuadroDeLiga: (id: string) => obtenerJson<{ cuadro: any[] }>(`/ligas/${id}/cuadro`),
  partidosDeLiga: (id: string, pagina: number) =>
    obtenerJson<{ total: number; pagina: number; porPagina: number; partidos: Partido[] }>(
      `/ligas/${id}/partidos?pagina=${pagina}`,
    ),
  destacados: () => obtenerJson<{ destacados: PartidoDestacado[] }>('/partidos/destacados'),
  combinadaAlta: () =>
    obtenerJson<{ selecciones: any[]; cuotaEstimada: number; probabilidadConjunta: number }>('/partidos/combinada-alta'),
  buscarEquipos: (consulta: string) => obtenerJson<{ equipos: Equipo[] }>(`/equipos/buscar?q=${encodeURIComponent(consulta)}`),
  perfilEquipo: (id: number) => obtenerJson<any>(`/equipos/${id}`),
};
