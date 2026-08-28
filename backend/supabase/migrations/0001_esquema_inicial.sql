-- Esquema inicial: caché permanente y acumulativa de equipos, partidos y estadísticas.
-- Aplicado ya en el proyecto de Supabase del usuario; este archivo queda como registro versionado
-- y para que cualquiera pueda recrear el esquema en un proyecto propio.

create table equipos (
  id bigint primary key,              -- mismo ID que usa API-Football (evita duplicados naturalmente)
  nombre text not null,
  escudo_url text,
  pais text,
  actualizado_en timestamptz not null default now()
);

create table partidos (
  id bigint primary key,              -- fixture id de API-Football
  equipo_local_id bigint not null references equipos(id),
  equipo_visitante_id bigint not null references equipos(id),
  competicion_nombre text,
  liga_id_proveedor int,              -- league.id de API-Football (necesario para pedir estadísticas después)
  temporada int,                      -- season de API-Football
  fecha_hora timestamptz not null,
  estado text not null,
  goles_local int,
  goles_visitante int,
  actualizado_en timestamptz not null default now()
);
create index idx_partidos_equipo_local on partidos(equipo_local_id);
create index idx_partidos_equipo_visitante on partidos(equipo_visitante_id);

create table estadisticas_equipo (
  equipo_id bigint not null references equipos(id),
  temporada int not null,
  partidos_analizados int,
  promedio_goles_favor numeric,
  promedio_goles_contra numeric,
  promedio_goles_favor_local numeric,
  promedio_goles_contra_local numeric,
  promedio_goles_favor_visitante numeric,
  promedio_goles_contra_visitante numeric,
  ultimos_resultados text,            -- ej. "GEGPG"
  actualizado_en timestamptz not null default now(),
  primary key (equipo_id, temporada)
);

alter table equipos enable row level security;
alter table partidos enable row level security;
alter table estadisticas_equipo enable row level security;
-- Sin políticas para "anon"/"authenticated": solo la service role key (usada por el backend) puede leer/escribir,
-- ya que esa clave ignora RLS por diseño de Supabase.
