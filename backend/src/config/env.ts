import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuración centralizada leída de variables de entorno.
 *
 * Nota histórica: se evaluó usar API-Football como proveedor, pero su plan
 * gratuito bloquea justo lo que esta app necesita (próximo partido, H2H
 * reciente, estadísticas de la temporada en curso — ver README). Por eso el
 * único proveedor de datos en vivo es football-data.org, cuyo plan gratuito
 * sí cubre la temporada actual (para las ~12 competiciones de su tier
 * gratuito).
 */

function limpiarClave(valor: string | undefined): string {
  return (valor ?? '').trim();
}

export const entorno = {
  puerto: Number(process.env.PUERTO ?? 4000),
  origenFrontend: process.env.ORIGEN_FRONTEND ?? 'http://localhost:5173',

  footballDataKey: limpiarClave(process.env.FOOTBALL_DATA_KEY),

  // Supabase: SUPABASE_KEY debe ser la clave "service role" (secreta, Project Settings → API), NUNCA la
  // clave "anon"/pública, y nunca debe llegar al frontend.
  supabaseUrl: limpiarClave(process.env.SUPABASE_URL),
  supabaseKey: limpiarClave(process.env.SUPABASE_KEY),

  // Cuánto tiempo se reutiliza lo ya guardado en Supabase antes de volver a preguntarle a la API.
  ttlProximoPartidoHoras: Number(process.env.TTL_PROXIMO_PARTIDO_HORAS ?? 3),
  ttlEstadisticasHoras: Number(process.env.TTL_ESTADISTICAS_HORAS ?? 24),
};

export const tieneFootballData = () => entorno.footballDataKey.length > 0;
export const tieneSupabase = () => entorno.supabaseUrl.length > 0 && entorno.supabaseKey.length > 0;
