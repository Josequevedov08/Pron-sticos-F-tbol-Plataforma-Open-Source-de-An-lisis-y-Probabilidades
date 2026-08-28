/** Traduce la fase cruda del proveedor a una etiqueta corta en español para la insignia del escudo. */
const ETIQUETAS_FASE: Record<string, string> = {
  REGULAR_SEASON: 'Liga',
  GROUP_STAGE: 'Grupos',
  LAST_16: 'Octavos',
  ROUND_16: 'Octavos',
  QUARTER_FINALS: 'Cuartos',
  SEMI_FINALS: 'Semifinal',
  FINAL: 'Final',
  PLAYOFFS: 'Playoffs',
};

export function etiquetaFase(etapa: string | null | undefined): string | null {
  if (!etapa) return null;
  return ETIQUETAS_FASE[etapa] ?? etapa.replace(/_/g, ' ').toLowerCase();
}

export function etiquetaPosicion(posicion: number | null | undefined): string | null {
  if (!posicion) return null;
  return `${posicion}.º`;
}
