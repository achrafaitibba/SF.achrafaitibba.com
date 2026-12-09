import type { Rank } from '../types';
import type { TranslationKey } from '../i18n/en';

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

const NOTE_KEY: Record<Rank, TranslationKey> = {
  3: 'note.exc',
  2: 'note.good',
  1: 'note.fair',
  0: 'note.poor',
};

const VERDICT_KEY: Record<Rank, TranslationKey> = {
  3: 'verdict.exc',
  2: 'verdict.good',
  1: 'verdict.fair',
  0: 'verdict.poor',
};

export function verdictNoteKey(score: Rank): TranslationKey {
  return NOTE_KEY[score];
}

export function limitingNoteKey(limiting: 'chop' | 'current'): TranslationKey {
  return limiting === 'chop' ? 'note.extra.chop' : 'note.extra.current';
}

export function verdictAnswerKey(score: Rank): TranslationKey {
  return VERDICT_KEY[score];
}
