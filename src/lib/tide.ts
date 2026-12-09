import type { SpotConfig } from '../config';
import type { TideEvent, TideSample, TideType } from '../types';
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
    out.push({ t: parseUTC(minutely.time[i]) + shift, h: spot.datum + spot.tideScale * v });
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

/**
 * High/low water between two instants, refined with a 3-point parabola.
 *
 * `prominence` (metres) discards micro-extrema: on the Mediterranean coast the
 * tide is only a few tens of centimetres, and the 3-hourly model grid produces
 * noise that would otherwise show up as a dozen "high waters" a day.
 */
export function tideEvents(
  series: TideSample[],
  from: number,
  to: number,
  prominence = 0.04,
): TideEvent[] {
  const raw: TideEvent[] = [];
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
    raw.push({ type, t, h });
  }

  // Keep only alternating extrema that are separated by a real rise/fall.
  const deduped: TideEvent[] = [];
  for (const e of raw) {
    const last = deduped[deduped.length - 1];
    if (last && last.type === e.type) {
      if ((e.type === 'high' && e.h > last.h) || (e.type === 'low' && e.h < last.h)) {
        deduped[deduped.length - 1] = e;
      }
      continue;
    }
    if (last && Math.abs(e.h - last.h) < prominence) continue;
    deduped.push(e);
  }

  return deduped.filter((e) => e.t >= from && e.t < to);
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

/** The high/low event nearest to an instant, with its neighbouring events. */
export interface TideEventContext {
  event: TideEvent;
  prev: TideEvent;
  next: TideEvent;
  /** half the interval between the surrounding events, ms */
  half: number;
}

const FALLBACK_HALF = 3.1 * 3_600_000;

export function tideContext(events: TideEvent[], t: number): TideEventContext | null {
  if (events.length === 0) return null;
  let nearest = 0;
  for (let i = 1; i < events.length; i++) {
    if (Math.abs(events[i].t - t) < Math.abs(events[nearest].t - t)) nearest = i;
  }
  const event = events[nearest];
  const prev = events[nearest - 1] ?? event;
  const next = events[nearest + 1] ?? event;
  const half = Math.max(30 * MINUTE_MS, (next.t - prev.t) / 2 || FALLBACK_HALF);
  return { event, prev, next, half };
}

/**
 * Slack-centred tide phase: 1 at high/low water, falling to 0.40 at the middle
 * of the flood/ebb. Based on the actual adjacent events, not a fixed half-cycle.
 */
export function tidePhase(t: number, events: TideEvent[]): number {
  const ctx = tideContext(events, t);
  if (!ctx) return 0.5;
  const u = Math.min(1, Math.abs(t - ctx.event.t) / ctx.half);
  return 1 - 0.6 * Math.pow(u, 1.5);
}

/** Tide flow at an instant, m/h (central difference over one hour). */
export function tideFlowAt(tide: TideSample[], t: number): number | null {
  const before = tideAt(tide, t - 30 * MINUTE_MS);
  const after = tideAt(tide, t + 30 * MINUTE_MS);
  if (before == null || after == null) return null;
  return Math.abs(after - before);
}

export type TideDirection = 'flood' | 'ebb' | 'slack';

/** Rising or falling tide at an instant (0.01 m/h dead band → slack). */
export function tideDirection(tide: TideSample[], t: number): TideDirection {
  const before = tideAt(tide, t - 30 * MINUTE_MS);
  const after = tideAt(tide, t + 30 * MINUTE_MS);
  if (before == null || after == null) return 'slack';
  const delta = after - before;
  if (delta > 0.01) return 'flood';
  if (delta < -0.01) return 'ebb';
  return 'slack';
}

/** Highest flow over a day, m/h (sampled every 5 minutes). */
export function dailyMaxFlow(tide: TideSample[], from: number, to: number): number {
  let max = 0;
  for (let t = from; t <= to; t += 5 * MINUTE_MS) {
    const flow = tideFlowAt(tide, t);
    if (flow != null && flow > max) max = flow;
  }
  return max;
}

/**
 * Measured slack duration around an event: the contiguous run where the flow is
 * below 25 % of the day's maximum. Springs give short runs, neaps long ones.
 */
export function slackMinutes(tide: TideSample[], event: TideEvent, maxFlow: number): number {
  if (!(maxFlow > 0)) return 0;
  const threshold = 0.25 * maxFlow;
  const step = 5 * MINUTE_MS;
  const limit = 3 * 3_600_000;
  let start = event.t;
  let end = event.t;
  while (event.t - start < limit) {
    const flow = tideFlowAt(tide, start - step);
    if (flow == null || flow >= threshold) break;
    start -= step;
  }
  while (end - event.t < limit) {
    const flow = tideFlowAt(tide, end + step);
    if (flow == null || flow >= threshold) break;
    end += step;
  }
  return Math.round((end - start) / MINUTE_MS);
}


/** French coefficient classes: ≥70 spring, 45–70 mid, <45 neap. */
export function tideType(coefficientValue: number | null): TideType | null {
  if (coefficientValue == null || !Number.isFinite(coefficientValue)) return null;
  if (coefficientValue >= 70) return 'spring';
  if (coefficientValue < 45) return 'neap';
  return 'mid';
}
