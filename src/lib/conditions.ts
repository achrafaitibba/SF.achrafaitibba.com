import type { RawConditions } from '../api';
import type { SpotConfig } from '../config';
import type {
  Astro,
  Block,
  Conditions,
  DaySummary,
  DayView,
  FishDay,
  HourPoint,
  HuntDay,
  HuntWindow,
  Rank,
  SwellTrend,
  TideEvent,
  TideSample,
} from '../types';
import { computeAstro } from './astro';
import { DAY_MS, HOUR_MS, MINUTE_MS } from './consts';
import { scoreConditions } from './score';
import {
  buildTideSeries,
  coefficient,
  dailyMaxFlow,
  slackMinutes,
  tideAt,
  tideDirection,
  tideEvents,
  tideRange,
  tideType,
} from './tide';
import { computeFishDay } from './fish';
import { fmtDate, parseUTC } from './time';

function num(v: number | null | undefined): number {
  return v == null || !Number.isFinite(v) ? 0 : v;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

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
      cloud: clamp01(num(w.cloud_cover?.[j]) / 100),
      rain: num(w.precipitation[j]),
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
    const { score, limiting } = scoreConditions({
      sea: block.wave,
      wind: block.wind,
      chop: block.chop,
      current: block.current,
    });
    block.score = score;
    block.limiting = limiting;
    blocks.push(block);
  }
  return blocks;
}

/** The hour inherits the class of the two-hour block it belongs to. */
export function hourScore(hour: HourPoint, blocks: Block[]): Rank {
  const block = blocks.find((b) => b.startHour === Math.floor(hour.hour / 2) * 2);
  return block
    ? block.score
    : scoreConditions({
        sea: hour.wave,
        wind: hour.wind,
        chop: hour.chop,
        current: hour.current,
      }).score;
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

/** Max swell today versus the previous two days. */
function swellTrendFor(hours: HourPoint[], today: string): SwellTrend | null {
  const byDate = new Map<string, number>();
  for (const h of hours) {
    byDate.set(h.date, Math.max(byDate.get(h.date) ?? 0, h.swell));
  }
  const todayMax = byDate.get(today);
  if (todayMax == null) return null;
  const previous = [...byDate.keys()]
    .filter((d) => d < today)
    .sort()
    .slice(-2)
    .map((d) => byDate.get(d) ?? 0);
  if (previous.length === 0) return null;
  const previousMax = Math.max(...previous);
  const diff = todayMax - previousMax;
  return {
    direction: diff < -0.15 ? 'easing' : diff > 0.15 ? 'building' : 'steady',
    todayMax,
    previousMax,
  };
}

interface DayBuild {
  from: number;
  to: number;
  coef: number | null;
  events: TideEvent[];
  astro: Astro;
  swellTrend: SwellTrend | null;
}

/**
 * Daylight slack windows, ranked by sea state and fish activity. Window width is
 * driven by the measured slack duration: short at springs, closer to two hours at
 * neaps. If a day has no usable daylight slack (Mediterranean, rare geometry), a
 * plain two-hour daylight block is used and marked as a fallback.
 */
function buildHuntDay(
  dayHours: HourPoint[],
  blocks: Block[],
  fish: FishDay,
  tide: TideSample[],
  build: DayBuild,
  spot: SpotConfig,
): HuntDay {
  const { from, to, events, astro, coef, swellTrend } = build;
  const tideClass = tideType(coef);
  const mediterranean =
    spot.tideRegime === 'med' ||
    (spot.tideRegime == null && spot.coast === 'Mediterranean');
  const strait = spot.tideRegime === 'strait';
  const dayMax = dailyMaxFlow(tide, from, to);
  const windows: HuntWindow[] = [];

  const scoreOf = (seaRank: Rank, fishMean: number): number => {
    let score = 0.6 * (seaRank / 3) + 0.4 * ((fishMean - 1) / 4);
    if (tideClass === 'spring') score -= 0.05;
    if (tideClass === 'neap') score += 0.03;
    return clamp01(score);
  };

  const daylightEvents = mediterranean
    ? []
    : events.filter((e) => e.t >= astro.sunrise && e.t <= astro.sunset);
  for (const event of daylightEvents) {
    const slack = slackMinutes(tide, event, dayMax);
    const half = Math.max(40, Math.min(75, 30 + slack / 2)) * MINUTE_MS;
    const start = Math.max(event.t - half, astro.sunrise);
    const end = Math.min(event.t + half, astro.sunset);
    if (end - start < 30 * MINUTE_MS) continue;

    const inWindow = dayHours.filter((h) => h.t >= start && h.t < end);
    if (inWindow.length === 0) continue;
    const seaRank = Math.min(...inWindow.map((h) => hourScore(h, blocks))) as Rank;
    const fishMean =
      inWindow.reduce((sum, h) => sum + (fish.byHour[h.hour] ?? 1), 0) / inWindow.length;
    const direction: 'flood' | 'ebb' = event.type === 'high' ? 'ebb' : 'flood';
    let score = scoreOf(seaRank, fishMean);
    if (direction === 'flood' && (!spot.water || spot.water === 'open')) score = clamp01(score + 0.02);
    if (direction === 'ebb' && spot.water && spot.water !== 'open') score = clamp01(score - 0.08);

    windows.push({
      start,
      end,
      event: event.t,
      type: event.type,
      direction,
      score,
      seaRank,
      fishMean: Math.round(fishMean * 10) / 10,
      slackMinutes: slack,
    });
  }

  windows.sort((a, b) => b.score - a.score || a.start - b.start);

  if (windows.length === 0) {
    let bestFallback: HuntWindow | null = null;
    for (const startHour of dayHours) {
      const start = Math.max(startHour.t, astro.sunrise);
      const end = Math.min(start + 2 * HOUR_MS, astro.sunset);
      if (end - start < HOUR_MS) continue;
      const inBlock = dayHours.filter((h) => h.t + HOUR_MS > start && h.t < end);
      if (inBlock.length === 0) continue;
      const seaRank = Math.min(...inBlock.map((h) => hourScore(h, blocks))) as Rank;
      if (seaRank === 0) continue;
      const fishMean =
        inBlock.reduce((sum, h) => sum + (fish.byHour[h.hour] ?? 1), 0) / inBlock.length;
      const midpoint = start + (end - start) / 2;
      const direction: 'flood' | 'ebb' =
        tideDirection(tide, midpoint) === 'flood' ? 'flood' : 'ebb';
      const candidate: HuntWindow = {
        start,
        end,
        event: midpoint,
        type: 'low',
        direction,
        score: scoreOf(seaRank, fishMean),
        seaRank,
        fishMean: Math.round(fishMean * 10) / 10,
        slackMinutes: 0,
        fallback: true,
      };
      if (!bestFallback || candidate.score > bestFallback.score) bestFallback = candidate;
    }
    if (bestFallback) windows.push(bestFallback);
  }

  const best = windows.find((w) => w.seaRank > 0) ?? null;
  const daylightHours = dayHours.filter((h) => h.t >= astro.sunrise && h.t <= astro.sunset);
  const cloudPct = daylightHours.length
    ? Math.round((daylightHours.reduce((sum, h) => sum + h.cloud, 0) / daylightHours.length) * 100)
    : null;
  const rainMm = Math.round(Math.max(0, ...dayHours.map((h) => h.rain)) * 10) / 10;

  const notes: string[] = [];
  if (swellTrend?.direction === 'easing') notes.push('Swell easing — the water should clear.');
  if (swellTrend?.direction === 'building') notes.push('Swell building — expect more turbidity.');
  if (best) {
    if (tideClass === 'spring') notes.push('Spring tides: shorter slack, stronger current.');
    if (tideClass === 'neap') notes.push('Neap tides: longer slack, easier water.');
    if (best.direction === 'ebb' && spot.water && spot.water !== 'open') {
      notes.push('The ebb at this river/lagoon mouth can be turbid.');
    }
    if (best.direction === 'flood' && spot.water && spot.water !== 'open') {
      notes.push('The flood pushes clearer ocean water in.');
    }
    if (best.fallback && !mediterranean) {
      notes.push('No daylight slack window: the best daylight block is shown.');
    }
  }
  if (mediterranean) {
    notes.push('Mediterranean tide is negligible: dawn/dusk and sea state decide.');
  }
  if (strait) {
    notes.push('The Strait current dominates here: slack is brief.');
  }
  if (!best) {
    notes.push(
      windows.length
        ? 'All daylight windows are rated Poor — stay ashore.'
        : 'No workable daylight window today.',
    );
  }
  if (rainMm >= 0.5) notes.push('Rain may stir the shallows.');
  if (cloudPct != null && cloudPct >= 70) {
    notes.push('Overcast: flat light, though the water is not necessarily clearer.');
  }

  return {
    windows,
    best,
    tideType: tideClass,
    swellTrend,
    cloudPct,
    rainMm,
    notes: [...new Set(notes)],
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

  // Marine past_days=2 is requested for the swell trend; the week starts today.
  const today = fmtDate(Date.now(), spot.displayOffsetMin);
  const dates = [...new Set(hours.map((h) => h.date))]
    .filter((d) => d >= today)
    .sort();
  const weekDates = dates.slice(0, 7);
  const fallbackDate = dates[0] ?? today;

  const rangeOf = (date: string): number => {
    const from = Date.parse(`${date}T00:00:00Z`) + offsetMs;
    return tideRange(tide, from, from + DAY_MS);
  };
  const ranges = new Map(weekDates.map((date) => [date, rangeOf(date)]));

  const eventsCache = new Map<string, TideEvent[]>();
  const eventsFor = (date: string): TideEvent[] => {
    let events = eventsCache.get(date);
    if (!events) {
      const from = Date.parse(`${date}T00:00:00Z`) + offsetMs;
      const range = ranges.get(date) ?? rangeOf(date);
      const prominence = Math.max(0.03, range * 0.08);
      events = tideEvents(tide, from - DAY_MS, from + 2 * DAY_MS, prominence);
      eventsCache.set(date, events);
    }
    return events;
  };

  const fishCache = new Map<string, FishDay>();
  const fishFor = (date: string): FishDay => {
    let fish = fishCache.get(date);
    if (!fish) {
      fish = computeFishDay(hours.filter((h) => h.date === date), {
        spot,
        tide,
        events: eventsFor(date),
      });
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
    const coef = spot.coefficientUnit ? coefficient(range, spot.coefficientUnit) : null;
    const astro = computeAstro(date, spot);
    const events = eventsFor(date);
    const dayEvents = events.filter((e) => e.t >= from && e.t < to);
    const swellTrend = swellTrendFor(hours, date);
    const hunt = buildHuntDay(
      dayHours,
      blocks,
      fish,
      tide,
      { from, to, coef, events, astro, swellTrend },
      spot,
    );
    return {
      date,
      hours: dayHours,
      blocks,
      score: summary.score,
      swellMax: summary.swell,
      periodMax: summary.period,
      windMax: summary.wind,
      tideEvents: dayEvents,
      tideRange: range,
      coefficient: coef,
      astro,
      fish,
      hunt,
    };
  };

  const todayDate = weekDates[0] ?? fallbackDate;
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
