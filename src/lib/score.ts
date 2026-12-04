import type { Rank } from '../types';

export type Limiting = 'chop' | 'current' | undefined;

/**
 * Factor bands, reverse-engineered from the reference page (84 two-hour blocks,
 * 7 days). The overall class is the *worst* class of the four factors.
 * Values are in the units the page displays: sea state m (total significant
 * wave height), wind km/h, chop m, current km/h (the reference prints km/h
 * numbers under an "m/s" label).
 */
export const BANDS = {
  sea: [1.4, 1.8, 2.4] as const,
  wind: [12, 17, 22] as const,
  chop: [0.2, 0.4, 0.7] as const,
  current: [0.35, 0.6, 0.9] as const,
};

export interface ScoreInput {
  /** total significant wave height (swell + wind sea), i.e. the "stirred" index */
  sea: number;
  wind: number;
  chop: number;
  current: number;
}

export interface ScoreResult {
  score: Rank;
  limiting: Limiting;
}

function rankOf(value: number, cuts: readonly [number, number, number]): Rank {
  if (value <= cuts[0]) return 3;
  if (value <= cuts[1]) return 2;
  if (value <= cuts[2]) return 1;
  return 0;
}

const round1 = (v: number) => Math.round(v * 10) / 10;
const round0 = (v: number) => Math.round(v);

export function scoreConditions(input: ScoreInput): ScoreResult {
  // Score the values as displayed (1 decimal for heights/current, integer for
  // wind): the bands were calibrated against the reference's rendered values.
  const sea = rankOf(round1(input.sea), BANDS.sea);
  const wind = rankOf(round0(input.wind), BANDS.wind);
  const chop = rankOf(round1(input.chop), BANDS.chop);
  const current = rankOf(round1(input.current), BANDS.current);
  const score = Math.min(sea, wind, chop, current) as Rank;

  let limiting: Limiting;
  if (score < 3) {
    if (current === score && current < chop) limiting = 'current';
    else if (chop === score) limiting = 'chop';
    else if (current === score) limiting = 'current';
  }
  return { score, limiting };
}

const BASE_NOTE: Record<Rank, string> = {
  3: 'Calm sea, almost no chop — the water should be clear.',
  2: 'Workable. Prefer the spots that are sheltered from the wind.',
  1: 'The sea is building or the wind is steady — visibility is uncertain.',
  0: 'Not a day for the water. Stay ashore.',
};

const EXTRA_NOTE: Record<'chop' | 'current', string> = {
  chop: ' Wind chop is digging up the bottom.',
  current: ' Strong current — expect a serious drift.',
};

export function verdictNote(score: Rank, limiting: Limiting): string {
  return BASE_NOTE[score] + (limiting ? EXTRA_NOTE[limiting] : '');
}

export function verdictAnswer(score: Rank, swell: number, wind: number): string {
  const s = `${swell.toFixed(1)} m`;
  const w = `${Math.round(wind)} km/h`;
  switch (score) {
    case 3:
      return `Yes — the sea is excellent: swell ${s}, wind ${w}.`;
    case 2:
      return `Yes — the sea is good: swell ${s}, wind ${w}.`;
    case 1:
      return `Fair: you can go out carefully — swell ${s}, wind ${w}.`;
    default:
      return `No — stay ashore: swell ${s}, wind ${w}.`;
  }
}
