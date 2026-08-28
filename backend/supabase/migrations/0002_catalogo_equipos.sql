-- Catálogo de equipos: el índice de búsqueda. Se sincroniza una sola vez (y luego rara vez) con los
-- equipos de las competiciones que football-data.org cubre en su plan gratuito (TIER_ONE), para que
-- /api/equipos/buscar sea una simple consulta a Supabase, sin costo de API por cada búsqueda.
create table catalogo_equipos (
  id bigint primary key,              -- ID de equipo en football-data.org
  nombre text not null,
  escudo_url text,
  competencia_codigo text,
  actualizado_en timestamptz not null default now()
);
alter table catalogo_equipos enable row level security;
-- Sin política para "anon": solo la service role key (backend) puede leer/escribir.
