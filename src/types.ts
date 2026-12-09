export type Rank = 0 | 1 | 2 | 3;

export const RANK_LABEL: Record<Rank, string> = {
  3: 'Excellent',
  2: 'Good',
  1: 'Fair',
  0: 'Poor',
};

export const RANK_KEY: Record<Rank, string> = {
  3: 'exc',
  2: 'good',
  1: 'fair',
  0: 'poor',
};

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
  moonPhase: string;
  moonIllumination: number;
}

export interface FishDay {
  /** activity 1..5, keyed by display hour */
  byHour: Record<number, number>;
  /** mean activity over the day's hours, one decimal */
  average: number;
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
