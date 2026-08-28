import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { entorno, tieneSupabase } from '../config/env';

/**
 * Cliente único de Supabase para todo el backend. Se usa la service role key
 * (nunca la anon/pública) porque este cliente corre exclusivamente en el
 * servidor y necesita poder leer/escribir sin toparse con las políticas de
 * RLS (que deliberadamente no dan acceso a ningún otro rol).
 *
 * Si faltan las variables de entorno, `supabase` queda en `null` y todo el
 * código que lo usa debe tratar eso como "sin caché disponible" y seguir
 * funcionando yendo directo a la API (ver `repositorios/equiposRepo.ts`).
 */
export const supabase: SupabaseClient | null = tieneSupabase()
  ? createClient(entorno.supabaseUrl, entorno.supabaseKey, {
      auth: { persistSession: false },
    })
  : null;

if (!tieneSupabase()) {
  console.warn(
    '[supabase] Faltan SUPABASE_URL/SUPABASE_KEY en .env. El sistema funcionará sin caché permanente: cada consulta irá directo a la API.',
  );
}
