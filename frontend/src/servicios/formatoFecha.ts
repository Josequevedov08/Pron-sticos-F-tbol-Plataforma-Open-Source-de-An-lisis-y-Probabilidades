/**
 * Formatea fechas siempre en UTC-4 fijo, sin importar la zona horaria del navegador del usuario
 * ni el horario de verano. 'Etc/GMT+4' es la zona IANA de offset fijo equivalente a UTC-4 todo el
 * año (nota: la convención de signos de "Etc/GMT" está invertida respecto a lo intuitivo).
 */
const ZONA_UTC_MENOS_4 = 'Etc/GMT+4';

export function formatearFechaHoraUtc4(fechaIso: string): string {
  const fecha = new Date(fechaIso);
  const formateado = new Intl.DateTimeFormat('es-ES', {
    timeZone: ZONA_UTC_MENOS_4,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(fecha);
  return `${formateado} (UTC-4)`;
}

export function formatearFechaUtc4(fechaIso: string): string {
  const fecha = new Date(fechaIso);
  return new Intl.DateTimeFormat('es-ES', {
    timeZone: ZONA_UTC_MENOS_4,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(fecha);
}
