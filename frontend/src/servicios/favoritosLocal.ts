const CLAVE = 'pronosticos-futbol:favoritos';

export interface EquipoFavorito {
  id: number;
  nombre: string;
  escudoUrl: string;
}

function leerTodos(): EquipoFavorito[] {
  try {
    const contenido = localStorage.getItem(CLAVE);
    return contenido ? JSON.parse(contenido) : [];
  } catch {
    return [];
  }
}

function guardarTodos(favoritos: EquipoFavorito[]): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(favoritos));
  } catch {
    // Ignorado si el almacenamiento está bloqueado.
  }
}

export function obtenerFavoritos(): EquipoFavorito[] {
  return leerTodos();
}

export function esFavorito(equipoId: number): boolean {
  return leerTodos().some((f) => f.id === equipoId);
}

export function alternarFavorito(equipo: EquipoFavorito): boolean {
  const actuales = leerTodos();
  const yaExiste = actuales.some((f) => f.id === equipo.id);
  const actualizados = yaExiste ? actuales.filter((f) => f.id !== equipo.id) : [...actuales, equipo];
  guardarTodos(actualizados);
  return !yaExiste;
}
