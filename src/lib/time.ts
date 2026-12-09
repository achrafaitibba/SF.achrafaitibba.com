import { DAY_MS, MINUTE_MS } from './consts';

export { DAY_MS, MINUTE_MS };

/** Parse an Open-Meteo naive UTC timestamp ("2026-12-05T14:00") into epoch ms. */
export function parseUTC(s: string): number {
  return Date.parse(s.endsWith('Z') ? s : `${s}Z`);
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function shifted(t: number, offsetMin: number): Date {
  return new Date(t + offsetMin * MINUTE_MS);
}

export function fmtDate(t: number, offsetMin: number): string {
  const d = shifted(t, offsetMin);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export function fmtTime(t: number, offsetMin: number): string {
  const d = shifted(t, offsetMin);
  return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
}

export function fmtHour(t: number, offsetMin: number): string {
  const d = shifted(t, offsetMin);
  return `${pad2(d.getUTCHours())}:00`;
}

export function dayStart(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

export function addDays(date: string, n: number): string {
  return fmtDate(dayStart(date) + n * DAY_MS, 0);
}

export function isToday(date: string, offsetMin: number, now = Date.now()): boolean {
  return fmtDate(now, offsetMin) === date;
}
