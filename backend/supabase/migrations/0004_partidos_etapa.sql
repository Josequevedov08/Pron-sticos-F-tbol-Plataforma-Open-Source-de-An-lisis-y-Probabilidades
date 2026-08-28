-- Fase del partido (ej. "REGULAR_SEASON", "LAST_16", "QUARTER_FINALS"), usada para la insignia
-- de tabla/fase eliminatoria cuando la competición no tiene tabla de posiciones tradicional.
alter table partidos add column if not exists etapa text;
