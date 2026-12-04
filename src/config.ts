/**
 * Spot configuration.
 *
 * datum          metres of chart datum below the model's mean sea level. The
 *                tide model reports heights above MSL; the page shows heights
 *                above chart datum, so we add this constant.
 * tideShiftMin   the model runs this many minutes ahead of the reference tide
 *                table (measured against 27 SHOM events, Dec 2026).
 * coefficientUnit  metres: local unit of height used by the French-style
 *                coefficient, calibrated so that 100 * range / unit matches the
 *                reference within ~3 points.
 * displayOffsetMin  clock offset added to UTC for display. 0 reproduces the
 *                reference page (which renders UTC+0 labels).
 */
export interface SpotConfig {
  slug: string;
  name: string;
  coast: string;
  lat: number;
  lon: number;
  datum: number;
  tideShiftMin: number;
  coefficientUnit: number;
  displayOffsetMin: number;
}

export const SPOTS: Record<string, SpotConfig> = {
  casablanca: {
    slug: 'casablanca',
    name: 'Casablanca',
    coast: 'North Atlantic',
    lat: 33.6,
    lon: -7.7,
    datum: 2.54,
    tideShiftMin: 30,
    coefficientUnit: 2.79,
    displayOffsetMin: 0,
  },
};

export const DEFAULT_SPOT = 'casablanca';

export function resolveSpot(fromUrl: string | null): SpotConfig {
  const key = (fromUrl || '').toLowerCase();
  return SPOTS[key] ?? SPOTS[DEFAULT_SPOT];
}
