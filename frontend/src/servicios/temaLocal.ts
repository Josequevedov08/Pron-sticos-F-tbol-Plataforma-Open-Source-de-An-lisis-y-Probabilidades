const CLAVE = 'pronosticos-futbol:tema';

export type Tema = 'claro' | 'oscuro';

export function obtenerTemaGuardado(): Tema {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    // localStorage no disponible (modo privado, etc.): se usa oscuro por defecto.
  }
  // La marca es "dark mode puro": por defecto siempre oscuro, sin importar la preferencia del
  // sistema. El usuario puede cambiar a claro con el selector y esa elección sí se recuerda.
  return 'oscuro';
}

export function guardarTema(tema: Tema): void {
  try {
    localStorage.setItem(CLAVE, tema);
  } catch {
    // Silenciosamente ignorado si el navegador bloquea almacenamiento.
  }
}
