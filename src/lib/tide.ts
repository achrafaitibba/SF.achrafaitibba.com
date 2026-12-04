import type { SpotConfig } from '../config';
import type { TideEvent, TideSample } from '../types';
import { MINUTE_MS, parseUTC } from './time';
import type { MarineResponse } from '../api';

/**
 * The tide model (Météo-France SMOC through Open-Meteo) reports sea level above
 * mean sea level, 30 minutes ahead of the reference tide table. This builds a
 * series already converted to "display time" (UTC + spot offset) and to chart
 * datum, so everything downstream is plain arithmetic.
 */
export function buildTideSeries(
  minutely: NonNullable<MarineResponse['minutely_15']>,
  spot: SpotConfig,
): TideSample[] {
  const out: TideSample[] = [];
  const shift = (spot.tideShiftMin + spot.displayOffsetMin) * MINUTE_MS;
  for (let i = 0; i < minutely.time.length; i++) {
    const v = minutely.sea_level_height_msl[i];
    if (v == null || !Number.isFinite(v)) continue;
    out.push({ t: parseUTC(minutely.time[i]) + shift, h: v + spot.datum });
  }
  out.sort((a, b) => a.t - b.t);
  return out;
}

/** Linear interpolation of the tide height at an arbitrary instant. */
export function tideAt(series: TideSample[], t: number): number | null {
  if (series.length === 0) return null;
  if (t <= series[0].t) return series[0].h;
  const last = series[series.length - 1];
  if (t >= last.t) return last.h;
  let lo = 0;
  let hi = series.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (series[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const a = series[lo];
  const b = series[hi];
  const f = (t - a.t) / (b.t - a.t);
  return a.h + (b.h - a.h) * f;
}

/** High/low water between two instants, refined with a 3-point parabola. */
export function tideEvents(series: TideSample[], from: number, to: number): TideEvent[] {
  const out: TideEvent[] = [];
  for (let i = 1; i < series.length - 1; i++) {
    const a = series[i - 1].h;
    const b = series[i].h;
    const c = series[i + 1].h;
    let type: 'high' | 'low' | null = null;
    if (b > a && b >= c) type = 'high';
    else if (b < a && b <= c) type = 'low';
    if (!type) continue;

    const den = a - 2 * b + c;
    const off = den === 0 ? 0 : (0.5 * (a - c)) / den; // in samples
    const step = series[i + 1].t - series[i].t;
    const t = series[i].t + off * step;
    const h = b - 0.25 * (a - c) * off;
    if (t < from || t >= to) continue;
    out.push({ type, t, h });
  }
  return out;
}

/** Highest minus lowest water over a window (sampled every 5 minutes). */
export function tideRange(series: TideSample[], from: number, to: number): number {
  let min = Infinity;
  let max = -Infinity;
  for (let t = from; t < to; t += 5 * MINUTE_MS) {
    const h = tideAt(series, t);
    if (h == null) continue;
    if (h < min) min = h;
    if (h > max) max = h;
  }
  return Number.isFinite(min) && Number.isFinite(max) ? max - min : 0;
}

/** French-style tidal coefficient (20-120), calibrated on the local unit of height. */
export function coefficient(range: number, unit: number): number {
  return Math.round((100 * range) / unit);
}
