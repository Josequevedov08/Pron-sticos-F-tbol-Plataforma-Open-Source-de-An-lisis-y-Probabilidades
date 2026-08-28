const CLAVE = 'pronosticos-futbol:tema';

export type Tema = 'claro' | 'oscuro';

export function obtenerTemaGuardado(): Tema {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    // localStorage no disponible (modo privado, etc.): se usa claro por defecto.
  }
  const prefiereOscuro = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return prefiereOscuro ? 'oscuro' : 'claro';
}

export function guardarTema(tema: Tema): void {
  try {
    localStorage.setItem(CLAVE, tema);
  } catch {
    // Silenciosamente ignorado si el navegador bloquea almacenamiento.
  }
}
