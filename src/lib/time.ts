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

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function fmtWeekday(date: string): string {
  return WEEKDAYS[new Date(dayStart(date)).getUTCDay()];
}

export function fmtWeekdayShort(date: string): string {
  return fmtWeekday(date).slice(0, 3);
}

export function fmtDayNum(date: string): string {
  return String(new Date(dayStart(date)).getUTCDate());
}

export function fmtLongDate(date: string): string {
  const d = new Date(dayStart(date));
  return `${fmtWeekday(date)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function fmtShortDate(date: string): string {
  const d = new Date(dayStart(date));
  return `${fmtWeekdayShort(date)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function fmtDaylight(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h} h ${pad2(m)}`;
}

export function isToday(date: string, offsetMin: number, now = Date.now()): boolean {
  return fmtDate(now, offsetMin) === date;
}
