const CLAVE = 'pronosticos-futbol:historial';

export type EstadoApuesta = 'pendiente' | 'ganada' | 'perdida' | 'anulada';

export interface ApuestaGuardada {
  id: string;
  fechaCreacionIso: string;
  descripcion: string;
  competicionNombre: string;
  probabilidadEstimada: number;
  estado: EstadoApuesta;
}

function leerTodas(): ApuestaGuardada[] {
  try {
    const contenido = localStorage.getItem(CLAVE);
    return contenido ? JSON.parse(contenido) : [];
  } catch {
    return [];
  }
}

function guardarTodas(apuestas: ApuestaGuardada[]): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(apuestas));
  } catch {
    // Si el navegador bloquea el almacenamiento, la apuesta simplemente no persiste.
  }
}

export function obtenerHistorial(): ApuestaGuardada[] {
  return leerTodas().sort((a, b) => b.fechaCreacionIso.localeCompare(a.fechaCreacionIso));
}

export function agregarApuesta(datos: Omit<ApuestaGuardada, 'id' | 'fechaCreacionIso' | 'estado'>): void {
  const nueva: ApuestaGuardada = {
    ...datos,
    id: crypto.randomUUID(),
    fechaCreacionIso: new Date().toISOString(),
    estado: 'pendiente',
  };
  guardarTodas([...leerTodas(), nueva]);
}

export function actualizarEstadoApuesta(id: string, estado: EstadoApuesta): void {
  const actualizadas = leerTodas().map((a) => (a.id === id ? { ...a, estado } : a));
  guardarTodas(actualizadas);
}

export function eliminarApuesta(id: string): void {
  guardarTodas(leerTodas().filter((a) => a.id !== id));
}
