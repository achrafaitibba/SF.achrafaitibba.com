import type { FishDay, HourPoint, TideEvent, TideSample } from '../types';
import type { SpotConfig } from '../config';
import { MINUTE_MS } from './consts';
import { solarAltitude } from './astro';
import { tidePhase } from './tide';

/**
 * Fish activity, 1 (nothing moving) to 5 (peak feeding), for visual daytime
 * spearfishing.
 *
 * The model is deliberately small and auditable:
 *
 *  - light     (45 %)  Dawn/dusk is when most of these species feed; activity
 *                      falls through the day and is low at night. Based on
 *                      solar altitude, normalised so the twilight peak is 1.0.
 *  - tide phase(35 %)  Slack water and the first ~2 h of the new tide are the
 *                      productive window; peak flow is the hardest part of the
 *                      cycle. This replaces the old |dh/dt| term, which peaked
 *                      at exactly the wrong time for spearfishing.
 *  - water temp(20 %)  Appetite rises to an optimum and falls in cold or very
 *                      warm water. One broad coastal curve is used: this is a
 *                      generic index, not a species-specific model.
 *
 * Solunar timing is deliberately absent: the evidence is weak (≈5 % lunar
 * phase effect in a 342k-fish dataset, none for solunar tables against trout
 * CPUE), and it added complexity without predictive value.
 *
 * Night is not zeroed — several species in the guide are nocturnal — but a
 * daylight gate keeps the hourly value at 1–2 outside legal daylight. The UI
 * also labels those rows as outside the legal window.
 *
 * It is a relative index, not a fish count.
 */
export const FISH_WEIGHTS = { light: 0.45, tide: 0.35, temp: 0.2 } as const;

/** In the Mediterranean the tide is negligible: drop it and renormalise. */
export const MED_WEIGHTS = { light: 0.69, temp: 0.31 } as const;

/** Raw score needed for each level: 2, 3, 4 and 5. */
const LEVEL_CUTS = [0.63, 0.75, 0.8, 0.83] as const;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/**
 * Sun-height factor. 1.00 in the dawn/dusk band (solar altitude ≈ −2°),
 * ≈0.60–0.66 in full day, ≈0.17 at night. The raw weights are normalised by
 * 0.82 so the twilight peak is exactly 1.
 */
export function lightFactor(sunAltitudeDeg: number): number {
  const day = smoothstep(sunAltitudeDeg / 10);
  const twilight = Math.exp(-0.5 * ((sunAltitudeDeg + 2) / 4.5) ** 2);
  return clamp01((0.14 + 0.35 * day + 0.68 * twilight) / 0.82);
}

/**
 * Water-temperature factor for the broad Moroccan coastal assemblage: full
 * appetite between 18 and 26 °C, ramping in from 10 °C, easing after 26 °C and
 * bottoming at 0.40 in very warm water (not zero — warm-water pelagics remain).
 * This is a generic curve; cold bottom species (hake, turbot, sole) are noted on
 * their species sheets rather than forced into this one.
 */
export function waterFactor(sst: number): number {
  if (!Number.isFinite(sst) || sst <= 0) return 0.5;
  if (sst <= 10) return 0;
  if (sst < 18) return (sst - 10) / 8;
  if (sst <= 26) return 1;
  if (sst < 30) return 1 - 0.6 * ((sst - 26) / 4);
  return 0.4;
}

/**
 * Daylight gate: 1 from civil twilight onwards, falling to 0.25 in deep night.
 * It keeps the tide and temperature terms from carrying a midnight hour to 3–4
 * while preserving the full dawn/dusk peak.
 */
export function nightGate(sunAltitudeDeg: number): number {
  return 0.25 + 0.75 * smoothstep((sunAltitudeDeg + 18) / 12);
}

/** Raw 0..1 score to the 1..5 scale. */
export function activityLevel(raw: number): number {
  if (raw >= LEVEL_CUTS[3]) return 5;
  if (raw >= LEVEL_CUTS[2]) return 4;
  if (raw >= LEVEL_CUTS[1]) return 3;
  if (raw >= LEVEL_CUTS[0]) return 2;
  return 1;
}

export interface FishContext {
  spot: SpotConfig;
  tide: TideSample[];
  /** high/low events over the day ± 1 day, sorted */
  events: TideEvent[];
}

/** Per-hour activity for one display day, plus the day's mean. */
export function computeFishDay(hours: HourPoint[], ctx: FishContext): FishDay {
  const offsetMs = ctx.spot.displayOffsetMin * MINUTE_MS;
  const mediterranean =
    ctx.spot.tideRegime === 'med' ||
    (ctx.spot.tideRegime == null && ctx.spot.coast === 'Mediterranean');
  const byHour: Record<number, number> = {};
  let sum = 0;
  let n = 0;

  for (const hour of hours) {
    const utc = hour.t - offsetMs;
    const altitude = solarAltitude(utc, ctx.spot.lat, ctx.spot.lon);
    const light = lightFactor(altitude);
    const temp = waterFactor(hour.sst);
    const tide = mediterranean ? 0 : tidePhase(hour.t, ctx.events);
    const raw = mediterranean
      ? MED_WEIGHTS.light * light + MED_WEIGHTS.temp * temp
      : FISH_WEIGHTS.light * light + FISH_WEIGHTS.tide * tide + FISH_WEIGHTS.temp * temp;
    const level = activityLevel(raw * nightGate(altitude));
    byHour[hour.hour] = level;
    sum += level;
    n++;
  }

  return { byHour, average: n ? Math.round((sum / n) * 10) / 10 : 0 };
}
