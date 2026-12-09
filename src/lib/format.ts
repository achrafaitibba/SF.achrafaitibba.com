import type { Rank } from '../types';
import { fmtDate, fmtTime } from './time';

export function m1(v: number): string {
  return (Math.round(v * 10) / 10).toFixed(1);
}

export function int(v: number): string {
  return String(Math.round(v));
}

export function cm(v: number): string {
  return `${m1(v)} cm`;
}

export function timeOf(t: number): string {
  return fmtTime(t, 0);
}

export function dateOf(t: number): string {
  return fmtDate(t, 0);
}

export const RANK_CLASS: Record<Rank, string> = {
  3: 'exc',
  2: 'good',
  1: 'fair',
  0: 'poor',
};

export function pluralize(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}
