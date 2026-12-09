/**
 * Visibility is never measured anywhere. This is a transparent rule-of-thumb
 * estimate from what stirs the water: chop (locally generated waves) dominates,
 * then swell, wind and current. It is deliberately conservative and shown as a
 * range with a confidence label — never as a measurement.
 *
 * The constants are not fitted to any dataset; they are a documented starting
 * point (calibrate them against your own logged dives if you keep a logbook).
 */
export type VisibilityLabel = 'clear' | 'good' | 'moderate' | 'poor' | 'veryPoor';

export interface VisibilityEstimate {
  minM: number;
  maxM: number;
  label: VisibilityLabel;
  /** 0 = perfectly clear potential, 1 = completely stirred up */
  stir: number;
}

interface Inputs {
  chop: number;
  swell: number;
  wind: number;
  current: number;
  coast?: string;
}

export function estimateVisibility(input: Inputs): VisibilityEstimate {
  const base = input.coast === 'Mediterranean' ? 22 : 20;
  const stir =
    3.2 * Math.max(0, input.chop) +
    1.1 * Math.max(0, input.swell) +
    0.06 * Math.max(0, input.wind) +
    0.35 * Math.max(0, input.current);

  const metres = base / (1 + stir);
  const label: VisibilityEstimate['label'] =
    metres >= 8 ? 'clear' : metres >= 5 ? 'good' : metres >= 2.5 ? 'moderate' : metres >= 1 ? 'poor' : 'veryPoor';

  const round = (v: number) => Math.max(0.5, Math.round(v * 2) / 2);
  return {
    minM: round(metres * 0.7),
    maxM: round(metres * 1.3),
    label,
    stir: Math.min(1, stir / 5),
  };
}
