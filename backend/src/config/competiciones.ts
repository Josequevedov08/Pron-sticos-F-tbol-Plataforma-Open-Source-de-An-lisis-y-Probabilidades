/**
 * Listado oficial de competiciones soportadas por la plataforma.
 *
 * IMPORTANTE sobre `idApiFootball`:
 * - API-Football (proveedor principal) identifica cada competición con un ID numérico.
 * - Los IDs marcados abajo son los públicamente documentados y estables de las
 *   ligas/copas más consultadas. Para las competiciones con `idApiFootball: null`,
 *   el ID debe completarse una vez el usuario tenga su propia clave gratuita,
 *   usando el script de utilidad `backend/src/utilidades/buscarLigaId.ts`
 *   (ver README para instrucciones). Mientras el ID sea `null`, esa competición
 *   se omite limpiamente del refresco de caché, sin romper el resto del sistema.
 * - `idFootballDataOrg` (opcional) permite usar football-data.org como respaldo
 *   en las ligas top europeas que ese plan gratuito cubre.
 */

export type TipoCompeticion = 'liga' | 'copa_nacional' | 'supercopa' | 'internacional_clubes' | 'selecciones';

export interface Competicion {
  /** Identificador interno usado en rutas y caché, ej. "es-laliga" */
  id: string;
  nombre: string;
  pais: string;
  confederacion?: 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'FIFA' | 'AFC' | 'CAF';
  tipo: TipoCompeticion;
  formato: 'liga' | 'eliminatoria' | 'mixto';
  idApiFootball: number | null;
  idFootballDataOrg?: number | string | null;
}

export const competiciones: Competicion[] = [
  // ── Italia ──────────────────────────────────────────────
  { id: 'it-serie-a', nombre: 'Serie A', pais: 'Italia', tipo: 'liga', formato: 'liga', idApiFootball: 135, idFootballDataOrg: 'SA' },
  { id: 'it-serie-b', nombre: 'Serie B', pais: 'Italia', tipo: 'liga', formato: 'liga', idApiFootball: 136 },
  { id: 'it-coppa-italia', nombre: 'Coppa Italia', pais: 'Italia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 137 },

  // ── Inglaterra ──────────────────────────────────────────
  { id: 'en-premier-league', nombre: 'Premier League', pais: 'Inglaterra', tipo: 'liga', formato: 'liga', idApiFootball: 39, idFootballDataOrg: 'PL' },
  { id: 'en-championship', nombre: 'Championship', pais: 'Inglaterra', tipo: 'liga', formato: 'liga', idApiFootball: 40, idFootballDataOrg: 'ELC' },
  { id: 'en-fa-cup', nombre: 'FA Cup', pais: 'Inglaterra', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 45 },

  // ── España ──────────────────────────────────────────────
  { id: 'es-laliga', nombre: 'LaLiga', pais: 'España', tipo: 'liga', formato: 'liga', idApiFootball: 140, idFootballDataOrg: 'PD' },
  { id: 'es-laliga-hypermotion', nombre: 'LaLiga Hypermotion', pais: 'España', tipo: 'liga', formato: 'liga', idApiFootball: 141 },
  { id: 'es-copa-del-rey', nombre: 'Copa del Rey', pais: 'España', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 143 },
  { id: 'es-supercopa', nombre: 'Supercopa de España', pais: 'España', tipo: 'supercopa', formato: 'eliminatoria', idApiFootball: 556 },

  // ── Brasil ──────────────────────────────────────────────
  { id: 'br-brasileirao', nombre: 'Brasileirão Série A', pais: 'Brasil', tipo: 'liga', formato: 'liga', idApiFootball: 71, idFootballDataOrg: 'BSA' },
  { id: 'br-copa-do-brasil', nombre: 'Copa do Brasil', pais: 'Brasil', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 73 },

  // ── Alemania ────────────────────────────────────────────
  { id: 'de-bundesliga', nombre: 'Bundesliga', pais: 'Alemania', tipo: 'liga', formato: 'liga', idApiFootball: 78, idFootballDataOrg: 'BL1' },
  { id: 'de-bundesliga-2', nombre: 'Bundesliga 2', pais: 'Alemania', tipo: 'liga', formato: 'liga', idApiFootball: 79, idFootballDataOrg: 'BL2' },
  { id: 'de-dfb-pokal', nombre: 'DFB Pokal', pais: 'Alemania', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 81 },

  // ── Francia ─────────────────────────────────────────────
  { id: 'fr-ligue-1', nombre: 'Ligue 1', pais: 'Francia', tipo: 'liga', formato: 'liga', idApiFootball: 61, idFootballDataOrg: 'FL1' },
  { id: 'fr-ligue-2', nombre: 'Ligue 2', pais: 'Francia', tipo: 'liga', formato: 'liga', idApiFootball: 62 },
  { id: 'fr-coupe-de-france', nombre: 'Coupe de France', pais: 'Francia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 66 },

  // ── Portugal ────────────────────────────────────────────
  { id: 'pt-primeira-liga', nombre: 'Primeira Liga', pais: 'Portugal', tipo: 'liga', formato: 'liga', idApiFootball: 94, idFootballDataOrg: 'PPL' },
  { id: 'pt-taca-de-portugal', nombre: 'Taça de Portugal', pais: 'Portugal', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 96 },

  // ── Países Bajos ────────────────────────────────────────
  { id: 'nl-eredivisie', nombre: 'Eredivisie', pais: 'Países Bajos', tipo: 'liga', formato: 'liga', idApiFootball: 88, idFootballDataOrg: 'DED' },
  { id: 'nl-knvb-beker', nombre: 'KNVB Beker', pais: 'Países Bajos', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 90 },

  // ── Bélgica ─────────────────────────────────────────────
  { id: 'be-jupiler-pro-league', nombre: 'Jupiler Pro League', pais: 'Bélgica', tipo: 'liga', formato: 'liga', idApiFootball: 144 },
  { id: 'be-copa-nacional', nombre: 'Copa de Bélgica', pais: 'Bélgica', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Argentina ───────────────────────────────────────────
  { id: 'ar-liga-profesional', nombre: 'Liga Profesional', pais: 'Argentina', tipo: 'liga', formato: 'liga', idApiFootball: 128 },
  { id: 'ar-copa-argentina', nombre: 'Copa Argentina', pais: 'Argentina', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: 130 },

  // ── Colombia ────────────────────────────────────────────
  { id: 'co-primera-a', nombre: 'Primera A', pais: 'Colombia', tipo: 'liga', formato: 'liga', idApiFootball: 239 },
  { id: 'co-copa-colombia', nombre: 'Copa Colombia', pais: 'Colombia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Turquía ─────────────────────────────────────────────
  { id: 'tr-super-lig', nombre: 'Süper Lig', pais: 'Turquía', tipo: 'liga', formato: 'liga', idApiFootball: 203 },
  { id: 'tr-copa-nacional', nombre: 'Copa de Turquía', pais: 'Turquía', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Serbia ──────────────────────────────────────────────
  { id: 'rs-superliga', nombre: 'Superliga de Serbia', pais: 'Serbia', tipo: 'liga', formato: 'liga', idApiFootball: null },
  { id: 'rs-copa-nacional', nombre: 'Copa de Serbia', pais: 'Serbia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── República Checa ─────────────────────────────────────
  { id: 'cz-fortuna-liga', nombre: 'Fortuna Liga', pais: 'República Checa', tipo: 'liga', formato: 'liga', idApiFootball: null },
  { id: 'cz-copa-nacional', nombre: 'Copa de República Checa', pais: 'República Checa', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Grecia ──────────────────────────────────────────────
  { id: 'gr-superliga', nombre: 'Superliga de Grecia', pais: 'Grecia', tipo: 'liga', formato: 'liga', idApiFootball: 197 },
  { id: 'gr-copa-nacional', nombre: 'Copa de Grecia', pais: 'Grecia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Escocia ─────────────────────────────────────────────
  { id: 'sc-premiership', nombre: 'Scottish Premiership', pais: 'Escocia', tipo: 'liga', formato: 'liga', idApiFootball: 179 },
  { id: 'sc-scottish-cup', nombre: 'Scottish Cup', pais: 'Escocia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Ecuador ─────────────────────────────────────────────
  { id: 'ec-serie-a', nombre: 'Serie A de Ecuador', pais: 'Ecuador', tipo: 'liga', formato: 'liga', idApiFootball: 242 },
  { id: 'ec-copa-nacional', nombre: 'Copa Ecuador', pais: 'Ecuador', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Rumania ─────────────────────────────────────────────
  { id: 'ro-liga-i', nombre: 'Liga I', pais: 'Rumania', tipo: 'liga', formato: 'liga', idApiFootball: null },
  { id: 'ro-copa-nacional', nombre: 'Copa de Rumania', pais: 'Rumania', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Dinamarca ───────────────────────────────────────────
  { id: 'dk-superliga', nombre: 'Superliga de Dinamarca', pais: 'Dinamarca', tipo: 'liga', formato: 'liga', idApiFootball: 119, idFootballDataOrg: 'DSU' },
  { id: 'dk-copa-nacional', nombre: 'Copa de Dinamarca', pais: 'Dinamarca', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Egipto ──────────────────────────────────────────────
  { id: 'eg-premier-league', nombre: 'Premier League de Egipto', pais: 'Egipto', tipo: 'liga', formato: 'liga', idApiFootball: null },
  { id: 'eg-copa-nacional', nombre: 'Copa de Egipto', pais: 'Egipto', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Croacia ─────────────────────────────────────────────
  { id: 'hr-prva-hnl', nombre: 'Prva HNL', pais: 'Croacia', tipo: 'liga', formato: 'liga', idApiFootball: 210 },
  { id: 'hr-copa-nacional', nombre: 'Copa de Croacia', pais: 'Croacia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Austria ─────────────────────────────────────────────
  { id: 'at-bundesliga', nombre: 'Bundesliga de Austria', pais: 'Austria', tipo: 'liga', formato: 'liga', idApiFootball: 218 },
  { id: 'at-copa-nacional', nombre: 'Copa de Austria', pais: 'Austria', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Ucrania ─────────────────────────────────────────────
  { id: 'ua-premier-league', nombre: 'Premier League de Ucrania', pais: 'Ucrania', tipo: 'liga', formato: 'liga', idApiFootball: null },
  { id: 'ua-copa-nacional', nombre: 'Copa de Ucrania', pais: 'Ucrania', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Polonia ─────────────────────────────────────────────
  { id: 'pl-ekstraklasa', nombre: 'Ekstraklasa', pais: 'Polonia', tipo: 'liga', formato: 'liga', idApiFootball: 106 },
  { id: 'pl-copa-nacional', nombre: 'Copa de Polonia', pais: 'Polonia', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Uruguay ─────────────────────────────────────────────
  { id: 'uy-primera-division', nombre: 'Primera División de Uruguay', pais: 'Uruguay', tipo: 'liga', formato: 'liga', idApiFootball: 268 },
  { id: 'uy-copa-nacional', nombre: 'Copa Uruguay', pais: 'Uruguay', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Marruecos ───────────────────────────────────────────
  { id: 'ma-botola-pro', nombre: 'Botola Pro', pais: 'Marruecos', tipo: 'liga', formato: 'liga', idApiFootball: 200 },
  { id: 'ma-copa-nacional', nombre: 'Copa del Trono', pais: 'Marruecos', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Suiza ───────────────────────────────────────────────
  { id: 'ch-super-league', nombre: 'Super League de Suiza', pais: 'Suiza', tipo: 'liga', formato: 'liga', idApiFootball: 207 },
  { id: 'ch-copa-nacional', nombre: 'Copa de Suiza', pais: 'Suiza', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Irlanda ─────────────────────────────────────────────
  { id: 'ie-premier-division', nombre: 'Premier Division de Irlanda', pais: 'Irlanda', tipo: 'liga', formato: 'liga', idApiFootball: null },
  { id: 'ie-copa-nacional', nombre: 'Copa de Irlanda', pais: 'Irlanda', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Noruega ─────────────────────────────────────────────
  { id: 'no-eliteserien', nombre: 'Eliteserien', pais: 'Noruega', tipo: 'liga', formato: 'liga', idApiFootball: 103 },
  { id: 'no-copa-nacional', nombre: 'Copa de Noruega', pais: 'Noruega', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Chile ───────────────────────────────────────────────
  { id: 'cl-primera-division', nombre: 'Primera División de Chile', pais: 'Chile', tipo: 'liga', formato: 'liga', idApiFootball: 265 },
  { id: 'cl-copa-nacional', nombre: 'Copa Chile', pais: 'Chile', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Costa Rica ──────────────────────────────────────────
  { id: 'cr-primera-division', nombre: 'Primera División de Costa Rica', pais: 'Costa Rica', tipo: 'liga', formato: 'liga', idApiFootball: 168 },
  { id: 'cr-copa-nacional', nombre: 'Copa de Costa Rica', pais: 'Costa Rica', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Estados Unidos ──────────────────────────────────────
  { id: 'us-mls', nombre: 'MLS', pais: 'Estados Unidos', tipo: 'liga', formato: 'liga', idApiFootball: 253 },
  { id: 'us-copa-nacional', nombre: 'US Open Cup', pais: 'Estados Unidos', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── México ──────────────────────────────────────────────
  { id: 'mx-liga-mx', nombre: 'Liga MX', pais: 'México', tipo: 'liga', formato: 'liga', idApiFootball: 262 },
  { id: 'mx-copa-nacional', nombre: 'Copa MX', pais: 'México', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Paraguay ────────────────────────────────────────────
  { id: 'py-primera-division', nombre: 'Primera División de Paraguay', pais: 'Paraguay', tipo: 'liga', formato: 'liga', idApiFootball: 250 },
  { id: 'py-copa-nacional', nombre: 'Copa Paraguay', pais: 'Paraguay', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Venezuela ───────────────────────────────────────────
  { id: 've-futve', nombre: 'FutVe Primera División', pais: 'Venezuela', tipo: 'liga', formato: 'liga', idApiFootball: 299 },
  { id: 've-copa-nacional', nombre: 'Copa Venezuela', pais: 'Venezuela', tipo: 'copa_nacional', formato: 'eliminatoria', idApiFootball: null },

  // ── Competiciones internacionales de clubes ─────────────
  { id: 'uefa-champions-league', nombre: 'UEFA Champions League', pais: 'Europa', confederacion: 'UEFA', tipo: 'internacional_clubes', formato: 'mixto', idApiFootball: 2, idFootballDataOrg: 'CL' },
  { id: 'uefa-europa-league', nombre: 'UEFA Europa League', pais: 'Europa', confederacion: 'UEFA', tipo: 'internacional_clubes', formato: 'mixto', idApiFootball: 3 },
  { id: 'uefa-conference-league', nombre: 'UEFA Conference League', pais: 'Europa', confederacion: 'UEFA', tipo: 'internacional_clubes', formato: 'mixto', idApiFootball: 848 },
  { id: 'uefa-super-cup', nombre: 'UEFA Super Cup', pais: 'Europa', confederacion: 'UEFA', tipo: 'internacional_clubes', formato: 'eliminatoria', idApiFootball: 531 },
  { id: 'conmebol-libertadores', nombre: 'Copa Libertadores', pais: 'Sudamérica', confederacion: 'CONMEBOL', tipo: 'internacional_clubes', formato: 'mixto', idApiFootball: 13 },
  { id: 'conmebol-sudamericana', nombre: 'Copa Sudamericana', pais: 'Sudamérica', confederacion: 'CONMEBOL', tipo: 'internacional_clubes', formato: 'mixto', idApiFootball: 11 },
  { id: 'conmebol-recopa', nombre: 'Recopa Sudamericana', pais: 'Sudamérica', confederacion: 'CONMEBOL', tipo: 'internacional_clubes', formato: 'eliminatoria', idApiFootball: null },
  { id: 'concacaf-champions-cup', nombre: 'CONCACAF Champions Cup', pais: 'Norteamérica', confederacion: 'CONCACAF', tipo: 'internacional_clubes', formato: 'eliminatoria', idApiFootball: 16 },
  { id: 'concacaf-leagues-cup', nombre: 'Leagues Cup', pais: 'Norteamérica', confederacion: 'CONCACAF', tipo: 'internacional_clubes', formato: 'mixto', idApiFootball: null },
  { id: 'fifa-mundial-clubes', nombre: 'Mundial de Clubes de la FIFA', pais: 'Mundial', confederacion: 'FIFA', tipo: 'internacional_clubes', formato: 'eliminatoria', idApiFootball: 15 },
  { id: 'fifa-copa-intercontinental', nombre: 'Copa Intercontinental de la FIFA', pais: 'Mundial', confederacion: 'FIFA', tipo: 'internacional_clubes', formato: 'eliminatoria', idApiFootball: null },

  // ── Selecciones nacionales ───────────────────────────────
  // Cubre eliminatorias, torneos continentales y amistosos internacionales.
  { id: 'selecciones-mundial', nombre: 'Copa Mundial de la FIFA', pais: 'Mundial', confederacion: 'FIFA', tipo: 'selecciones', formato: 'mixto', idApiFootball: 1 },
  { id: 'selecciones-eliminatorias-mundial', nombre: 'Eliminatorias Mundialistas', pais: 'Mundial', confederacion: 'FIFA', tipo: 'selecciones', formato: 'liga', idApiFootball: null },
  { id: 'selecciones-eurocopa', nombre: 'Eurocopa (UEFA)', pais: 'Europa', confederacion: 'UEFA', tipo: 'selecciones', formato: 'mixto', idApiFootball: 4 },
  { id: 'selecciones-copa-america', nombre: 'Copa América', pais: 'América', confederacion: 'CONMEBOL', tipo: 'selecciones', formato: 'mixto', idApiFootball: 9 },
  { id: 'selecciones-amistosos', nombre: 'Amistosos Internacionales', pais: 'Mundial', tipo: 'selecciones', formato: 'mixto', idApiFootball: 10 },
];

/** Devuelve solo las competiciones con ID de proveedor ya resuelto (listas para refrescar). */
export const competicionesActivas = () => competiciones.filter((c) => c.idApiFootball !== null);

export const obtenerCompeticionPorId = (id: string) => competiciones.find((c) => c.id === id);
