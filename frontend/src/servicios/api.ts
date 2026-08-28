/** Cliente ligero para hablar con el backend. Todas las rutas quedan bajo /api (proxied por Vite en dev). */

const BASE = '/api';

async function obtenerJson<T>(ruta: string): Promise<T> {
  const respuesta = await fetch(`${BASE}${ruta}`);
  if (!respuesta.ok) {
    throw new Error(`Error al consultar ${ruta}: ${respuesta.status}`);
  }
  return respuesta.json() as Promise<T>;
}

export interface Equipo {
  id: number;
  nombre: string;
  escudoUrl: string;
  pais?: string;
}

export const api = {
  salud: () => obtenerJson<{ estado: string; footballData: boolean; supabase: boolean }>('/salud'),
  buscarEquipos: (consulta: string) =>
    obtenerJson<{ equipos: Equipo[]; fuente: 'cache' | 'api' }>(`/equipos/buscar?q=${encodeURIComponent(consulta)}`),
  perfilEquipo: (id: number) => obtenerJson<any>(`/equipos/${id}`),
};
