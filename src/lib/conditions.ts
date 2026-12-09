import type { RawConditions } from '../api';
import type { SpotConfig } from '../config';
import type { Block, Conditions, DaySummary, DayView, FishDay, HourPoint, Rank } from '../types';
import { computeAstro } from './astro';
import { DAY_MS, MINUTE_MS } from './consts';
import { scoreConditions } from './score';
import { buildTideSeries, coefficient, tideAt, tideEvents, tideRange } from './tide';
import { computeFishDay, flowReference, type FishSetup } from './fish';
import { moonRiseSet } from './moon';
import type { TideSample } from '../types';
import { fmtDate, parseUTC } from './time';

function num(v: number | null | undefined): number {
  return v == null || !Number.isFinite(v) ? 0 : v;
}

function buildHours(raw: RawConditions, spot: SpotConfig, tide: TideSample[]): HourPoint[] {
  const offsetMs = spot.displayOffsetMin * MINUTE_MS;
  const m = raw.marine.hourly;
  const w = raw.weather.hourly;
  const wIndex = new Map<string, number>();
  w.time.forEach((key, i) => wIndex.set(key, i));

  const out: HourPoint[] = [];
  for (let i = 0; i < m.time.length; i++) {
    const key = m.time[i];
    const j = wIndex.get(key);
    if (j === undefined) continue;
    const t = parseUTC(key) + offsetMs;
    out.push({
      t,
      date: fmtDate(t, 0),
      hour: new Date(t).getUTCHours(),
      swell: num(m.swell_wave_height[i]),
      period: num(m.swell_wave_period[i]),
      swellDir: num(m.swell_wave_direction[i]),
      chop: num(m.wind_wave_height[i]),
      wave: num(m.wave_height[i]),
      wind: num(w.wind_speed_10m[j]),
      windDir: num(w.wind_direction_10m[j]),
      gust: num(w.wind_gusts_10m[j]),
      current: num(m.ocean_current_velocity[i]),
      currentDir: num(m.ocean_current_direction[i]),
      sst: num(m.sea_surface_temperature[i]),
      air: num(w.temperature_2m[j]),
      tide: tideAt(tide, t) ?? 0,
    });
  }
  out.sort((a, b) => a.t - b.t);
  return out;
}

function buildBlocks(hours: HourPoint[]): Block[] {
  const byHour = new Map(hours.map((h) => [h.hour, h]));
  const blocks: Block[] = [];
  for (let h = 0; h < 24; h += 2) {
    const a = byHour.get(h);
    const b = byHour.get(h + 1);
    if (!a || !b) continue;
    const block: Block = {
      startHour: h,
      swell: Math.max(a.swell, b.swell),
      wave: Math.max(a.wave, b.wave),
      wind: Math.max(a.wind, b.wind),
      chop: Math.max(a.chop, b.chop),
      current: Math.max(a.current, b.current),
      period: (a.period + b.period) / 2,
      water: (a.sst + b.sst) / 2,
      tide: (a.tide + b.tide) / 2,
      score: 3,
    };
    const { score, limiting } = scoreConditions({ sea: block.wave, wind: block.wind, chop: block.chop, current: block.current });
    block.score = score;
    block.limiting = limiting;
    blocks.push(block);
  }
  return blocks;
}

/** The hour inherits the class of the two-hour block it belongs to. */
export function hourScore(hour: HourPoint, blocks: Block[]): Rank {
  const block = blocks.find((b) => b.startHour === Math.floor(hour.hour / 2) * 2);
  return block ? block.score : scoreConditions({ sea: hour.wave, wind: hour.wind, chop: hour.chop, current: hour.current }).score;
}

function summarise(date: string, hours: HourPoint[], blocks: Block[], fishAvg: number): DaySummary {
  const visible = hours.filter((h) => h.hour >= 5 && h.hour <= 21);
  const scored = (visible.length ? visible : hours).map((h) => hourScore(h, blocks));
  const score = (scored.length ? Math.min(...scored) : 3) as Rank;
  const swell = Math.max(...hours.map((h) => h.swell));
  const period = Math.max(...hours.map((h) => h.period));
  const wind = Math.max(...hours.map((h) => h.wind));
  return {
    date,
    score,
    swell,
    period,
    wind,
    barPct: Math.max(0, Math.min(100, (swell / 3) * 100)),
    fishAvg,
  };
}

export function buildConditions(
  raw: RawConditions,
  spot: SpotConfig,
  wantedDate?: string,
): Conditions {
  const tide = raw.marine.minutely_15 ? buildTideSeries(raw.marine.minutely_15, spot) : [];
  const hours = buildHours(raw, spot, tide);
  const offsetMs = spot.displayOffsetMin * MINUTE_MS;
  const dates = [...new Set(hours.map((h) => h.date))].sort();
  const weekDates = dates.slice(0, 7);

  const rangeOf = (date: string): number => {
    const from = Date.parse(`${date}T00:00:00Z`) + offsetMs;
    return tideRange(tide, from, from + DAY_MS);
  };
  const ranges = new Map(weekDates.map((date) => [date, rangeOf(date)]));

  // Fish activity: normalise tide flow against this port's spring tide, then
  // pre-compute the moonrise/moonset instants used by the solunar term.
  const flowRef = flowReference([...ranges.values()], spot.coefficientUnit);
  const moonFrom = Date.parse(`${weekDates[0]}T00:00:00Z`) - offsetMs - DAY_MS;
  const moonTo = Date.parse(`${weekDates[weekDates.length - 1]}T00:00:00Z`) - offsetMs + 2 * DAY_MS;
  const { rise, set } = moonRiseSet(moonFrom, moonTo, spot.lat, spot.lon);
  const setup: FishSetup = {
    spot,
    tide,
    flowRef,
    moonEvents: [...rise, ...set].sort((a, b) => a - b),
  };
  const fishCache = new Map<string, FishDay>();
  const fishFor = (date: string): FishDay => {
    let fish = fishCache.get(date);
    if (!fish) {
      fish = computeFishDay(
        hours.filter((h) => h.date === date),
        setup,
      );
      fishCache.set(date, fish);
    }
    return fish;
  };

  const dayView = (date: string): DayView => {
    const dayHours = hours.filter((h) => h.date === date);
    const blocks = buildBlocks(dayHours);
    const fish = fishFor(date);
    const summary = summarise(date, dayHours, blocks, fish.average);
    const from = Date.parse(`${date}T00:00:00Z`) + offsetMs;
    const to = from + DAY_MS;
    const range = ranges.get(date) ?? rangeOf(date);
    const eventProminence = Math.max(0.03, range * 0.08);
    return {
      date,
      hours: dayHours,
      blocks,
      score: summary.score,
      swellMax: summary.swell,
      periodMax: summary.period,
      windMax: summary.wind,
      tideEvents: tideEvents(tide, from, to, eventProminence),
      tideRange: range,
      coefficient: spot.coefficientUnit ? coefficient(range, spot.coefficientUnit) : null,
      astro: computeAstro(date, spot),
      fish,
    };
  };

  const todayDate = weekDates[0];
  const selectedDate = wantedDate && weekDates.includes(wantedDate) ? wantedDate : todayDate;

  const summaries = weekDates.map((date) => {
    const dayHours = hours.filter((h) => h.date === date);
    return summarise(date, dayHours, buildBlocks(dayHours), fishFor(date).average);
  });

  const best = [...summaries].sort(
    (a, b) => b.score - a.score || a.swell - b.swell || a.date.localeCompare(b.date),
  )[0];

  const nowDisplay = Date.now() + offsetMs;
  let now = hours[0];
  for (const h of hours) {
    if (h.t <= nowDisplay) now = h;
    else break;
  }

  return {
    hours,
    days: summaries,
    bestDay: best ? best.date : todayDate,
    now,
    nowTide: tideAt(tide, nowDisplay) ?? now.tide,
    readAt: nowDisplay,
    today: dayView(todayDate),
    tomorrow: weekDates[1] ? dayView(weekDates[1]) : null,
    selected: dayView(selectedDate),
    fetchedAt: raw.fetchedAt,
  };
}
