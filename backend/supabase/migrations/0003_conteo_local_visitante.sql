-- Necesario para poder "suavizar" (shrinkage) promedios calculados sobre muestras pequeñas
-- de inicio de temporada: hace falta saber cuántos de los partidos analizados fueron de local
-- y cuántos de visitante, no solo el total.
alter table estadisticas_equipo
  add column if not exists partidos_como_local int not null default 0,
  add column if not exists partidos_como_visitante int not null default 0;
