export type Rank = 0 | 1 | 2 | 3;

export const RANK_KEY: Record<Rank, string> = {
  3: 'exc',
  2: 'good',
  1: 'fair',
  0: 'poor',
};

export type MoonPhase =
  | 'newMoon'
  | 'waxingCrescent'
  | 'firstQuarter'
  | 'waxingGibbous'
  | 'fullMoon'
  | 'waningGibbous'
  | 'lastQuarter'
  | 'waningCrescent';


export interface HourPoint {
  /** epoch ms, UTC */
  t: number;
  /** display date, "YYYY-MM-DD" */
  date: string;
  /** display hour, 0-23 */
  hour: number;
  swell: number;
  period: number;
  swellDir: number;
  chop: number;
  wave: number;
  wind: number;
  windDir: number;
  gust: number;
  current: number;
  currentDir: number;
  sst: number;
  air: number;
  /** cloud cover, 0..1 */
  cloud: number;
  /** precipitation in the hour, mm */
  rain: number;
  /** height above chart datum */
  tide: number;
}

export interface Block {
  startHour: number;
  swell: number;
  wave: number;
  wind: number;
  chop: number;
  period: number;
  current: number;
  water: number;
  tide: number;
  score: Rank;
  limiting?: 'chop' | 'current';
}

export interface TideEvent {
  type: 'high' | 'low';
  t: number;
  h: number;
}

export interface TideSample {
  t: number;
  h: number;
}

export interface Astro {
  firstLight: number;
  sunrise: number;
  sunset: number;
  daylightMin: number;
  moonPhase: MoonPhase;
  moonIllumination: number;
}

export interface FishDay {
  /** activity 1..5, keyed by display hour */
  byHour: Record<number, number>;
  /** mean activity over the day's hours, one decimal */
  average: number;
}

export type TideType = 'spring' | 'mid' | 'neap';

export interface HuntWindow {
  /** display epoch ms */
  start: number;
  end: number;
  /** high/low water time at the centre of the window */
  event: number;
  type: 'high' | 'low';
  /** tide after the turn: high → ebb, low → flood */
  direction: 'flood' | 'ebb';
  /** 0..1 blend of sea state and activity */
  score: number;
  /** worst sea-state class inside the window */
  seaRank: Rank;
  /** mean fish activity inside the window, 1..5 */
  fishMean: number;
  /** measured slack duration around the event, minutes */
  slackMinutes: number;
  /** true when the day had no usable daylight slack and a plain block is used */
  fallback?: boolean;
}

export interface SwellTrend {
  direction: 'easing' | 'building' | 'steady';
  todayMax: number;
  previousMax: number;
}

export interface HuntDay {
  windows: HuntWindow[];
  /** best window of the day, or null when nothing usable exists */
  best: HuntWindow | null;
  tideType: TideType | null;
  swellTrend: SwellTrend | null;
  cloudPct: number | null;
  rainMm: number;
  /** short, human-readable visibility/clarity notes (i18n keys) */
  notes: string[];
}

export interface DaySummary {
  date: string;
  score: Rank;
  swell: number;
  period: number;
  wind: number;
  barPct: number;
  /** mean fish activity of the day, 1..5 */
  fishAvg: number;
}

export interface DayView {
  date: string;
  hours: HourPoint[];
  blocks: Block[];
  score: Rank;
  swellMax: number;
  periodMax: number;
  windMax: number;
  tideEvents: TideEvent[];
  tideRange: number;
  coefficient: number | null;
  astro: Astro;
  fish: FishDay;
  hunt: HuntDay;
}

export interface Conditions {
  hours: HourPoint[];
  days: DaySummary[];
  bestDay: string;
  now: HourPoint;
  nowTide: number;
  readAt: number;
  today: DayView;
  tomorrow: DayView | null;
  selected: DayView;
  fetchedAt: number;
  stale?: boolean;
}
