import fs from 'fs';
import path from 'path';

/**
 * Caché simple basada en archivos JSON en disco.
 *
 * Se eligió disco en vez de memoria pura para que la caché sobreviva a reinicios
 * del servidor (importante dado el límite diario de requests del plan gratuito:
 * no queremos perder los datos ya obtenidos solo porque el proceso se reinició).
 */

const DIRECTORIO_ALMACEN = path.join(__dirname, 'almacen');

interface EntradaCache<T> {
  guardadoEnIso: string;
  datos: T;
}

function asegurarDirectorio() {
  if (!fs.existsSync(DIRECTORIO_ALMACEN)) {
    fs.mkdirSync(DIRECTORIO_ALMACEN, { recursive: true });
  }
}

function rutaArchivo(clave: string): string {
  const claveSegura = clave.replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(DIRECTORIO_ALMACEN, `${claveSegura}.json`);
}

export function guardarEnCache<T>(clave: string, datos: T): void {
  asegurarDirectorio();
  const entrada: EntradaCache<T> = { guardadoEnIso: new Date().toISOString(), datos };
  fs.writeFileSync(rutaArchivo(clave), JSON.stringify(entrada), 'utf-8');
}

export function leerDeCache<T>(clave: string, ttlHoras?: number): T | null {
  try {
    const ruta = rutaArchivo(clave);
    if (!fs.existsSync(ruta)) return null;
    const contenido = fs.readFileSync(ruta, 'utf-8');
    const entrada: EntradaCache<T> = JSON.parse(contenido);
    if (ttlHoras !== undefined) {
      const edadHoras = (Date.now() - new Date(entrada.guardadoEnIso).getTime()) / 3_600_000;
      if (edadHoras > ttlHoras) return null;
    }
    return entrada.datos;
  } catch {
    return null;
  }
}

export function edadCacheHoras(clave: string): number | null {
  try {
    const ruta = rutaArchivo(clave);
    if (!fs.existsSync(ruta)) return null;
    const contenido = fs.readFileSync(ruta, 'utf-8');
    const entrada: EntradaCache<unknown> = JSON.parse(contenido);
    return (Date.now() - new Date(entrada.guardadoEnIso).getTime()) / 3_600_000;
  } catch {
    return null;
  }
}
