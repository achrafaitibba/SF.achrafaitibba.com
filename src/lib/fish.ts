import type { FishDay, HourPoint, TideSample } from '../types';
import type { SpotConfig } from '../config';
import { HOUR_MS, MINUTE_MS } from './consts';
import { solarAltitude } from './astro';
import { moonHourAngle } from './moon';
import { tideAt } from './tide';

/**
 * Fish activity, 1 (nothing moving) to 5 (peak feeding).
 *
 * No public forecast of fish activity exists, so this is a transparent model of
 * the four drivers that the literature actually reports:
 *
 *  - light     (44 %)  Crepuscular feeding peaks at dawn and dusk. Telemetry of
 *                      Mediterranean sparids (Sarpa salpa) and groupers shows
 *                      mobility/feeding maxima at the twilight transitions.
 *  - tide flow (28 %)  Moving water carries plankton and dislodges prey; reef-fish
 *                      aggregations and snapper feeding track flood tides.
 *  - water temp(18 %)  Metabolism and appetite rise with temperature up to the
 *                      species' optimum, then fall off. Broad coastal band used.
 *  - solunar   (10 %)  Moon transit/anti-transit and moonrise/moonset periods.
 *                      Traditional (Knight) and weak: solunar tables failed to
 *                      predict trout CPUE (Quigley et al. 2023, SN Appl. Sci.),
 *                      while a 342k-fish muskie dataset found a ~5 % lunar-phase
 *                      effect (Vinson & Angradi 2014, PLOS ONE). Kept small.
 *
 * The raw score is mapped to 1..5 with fixed thresholds, so the number means the
 * same thing every hour and in every spot. It is a model, not a measurement.
 */
export const FISH_WEIGHTS = {
  light: 0.44,
  flow: 0.28,
  temp: 0.18,
  solunar: 0.1,
} as const;

/** Raw score needed for each level: 2, 3, 4 and 5. */
const LEVEL_CUTS = [0.26, 0.44, 0.62, 0.8] as const;

/** Peak rate of a sinusoidal tide, m/h per metre of range: π / 12.42 h. */
const FLOW_PER_RANGE = Math.PI / 12.42;

/** Moon hour angle advances ~14.5°/h (sidereal rate minus the Moon's own motion). */
const HA_RATE_DEG_PER_H = 14.5;

export interface FishSetup {
  spot: SpotConfig;
  tide: TideSample[];
  /** peak tide flow of a spring day for this port, m/h */
  flowRef: number;
  /** moonrise + moonset instants (UTC epoch ms) around the week */
  moonEvents: number[];
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Sun-height factor: 1 in the dawn/dusk band, ~0.77 in full day, ~0.25 at night.
 * Based on the geometric solar altitude, so it follows the season and latitude.
 */
export function lightFactor(sunAltitudeDeg: number): number {
  const day = clamp01((sunAltitudeDeg + 2) / 12);
  const twilight = Math.exp(-0.5 * ((sunAltitudeDeg + 1.5) / 5) ** 2);
  return clamp01((0.15 + 0.35 * day + 0.5 * twilight) / 0.65);
}

/**
 * Water-temperature factor for the target coastal species (sea bass, bream,
 * dentex, amberjack, grouper): full appetite between 18 and 26 °C, ramping in
 * from 12 °C and easing off above 26 °C.
 */
export function waterFactor(sst: number): number {
  if (!Number.isFinite(sst) || sst <= 0) return 0.5;
  if (sst <= 12) return 0;
  if (sst < 18) return (sst - 12) / 6;
  if (sst <= 26) return 1;
  if (sst < 31) return 1 - (sst - 26) / 10;
  return 0.5;
}

/** Central-difference tide flow at an instant, in metres per hour. */
export function tideFlow(tide: TideSample[], t: number): number | null {
  const before = tideAt(tide, t - 30 * MINUTE_MS);
  const after = tideAt(tide, t + 30 * MINUTE_MS);
  if (before == null || after == null) return null;
  return Math.abs(after - before);
}

export function flowFactor(flow: number | null, flowRef: number): number {
  if (flow == null || !(flowRef > 0)) return 0.5;
  return clamp01(flow / flowRef);
}

/**
 * Solunar factor: 1 on the Moon's transit or anti-transit, 0.75 on moonrise or
 * moonset. Gaussian windows ~±1 h (major) and ~±0.5 h (minor), the usual
 * definition of solunar periods.
 */
export function solunarFactor(t: number, lon: number, moonEvents: number[]): number {
  const ha = moonHourAngle(t, lon);
  const toMajor = Math.min(Math.abs(ha), 180 - Math.abs(ha)) / HA_RATE_DEG_PER_H;
  const major = Math.exp(-0.5 * (toMajor / 0.8) ** 2);

  let minor = 0;
  for (const e of moonEvents) {
    const hours = Math.abs(t - e) / HOUR_MS;
    if (hours > 2.5) continue;
    minor = Math.max(minor, 0.75 * Math.exp(-0.5 * (hours / 0.55) ** 2));
  }
  return Math.max(major, minor);
}

/** Raw 0..1 score to the 1..5 scale. */
export function activityLevel(raw: number): number {
  if (raw >= LEVEL_CUTS[3]) return 5;
  if (raw >= LEVEL_CUTS[2]) return 4;
  if (raw >= LEVEL_CUTS[1]) return 3;
  if (raw >= LEVEL_CUTS[0]) return 2;
  return 1;
}

/** Peak spring-tide flow for the port (m/h), used to normalise tide flow. */
export function flowReference(dailyRanges: number[], coefficientUnit: number | null): number {
  const valid = dailyRanges.filter((r) => Number.isFinite(r) && r > 0).sort((a, b) => a - b);
  const base = coefficientUnit ?? valid[Math.floor(valid.length / 2)] ?? 0.6;
  return Math.max(0.06, FLOW_PER_RANGE * base);
}

/** Per-hour activity for one display day, plus the day's mean. */
export function computeFishDay(hours: HourPoint[], setup: FishSetup): FishDay {
  const offsetMs = setup.spot.displayOffsetMin * MINUTE_MS;
  const byHour: Record<number, number> = {};
  let sum = 0;
  let n = 0;
  for (const hour of hours) {
    const utc = hour.t - offsetMs;
    const sun = lightFactor(solarAltitude(utc, setup.spot.lat, setup.spot.lon));
    const flow = flowFactor(tideFlow(setup.tide, hour.t), setup.flowRef);
    const water = waterFactor(hour.sst);
    const solunar = solunarFactor(utc, setup.spot.lon, setup.moonEvents);
    const raw =
      FISH_WEIGHTS.light * sun +
      FISH_WEIGHTS.flow * flow +
      FISH_WEIGHTS.temp * water +
      FISH_WEIGHTS.solunar * solunar;
    const level = activityLevel(raw);
    byHour[hour.hour] = level;
    sum += level;
    n++;
  }
  return { byHour, average: n ? Math.round((sum / n) * 10) / 10 : 0 };
}
