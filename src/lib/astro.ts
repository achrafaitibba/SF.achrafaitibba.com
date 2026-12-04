import type { SpotConfig } from '../config';
import type { Astro } from '../types';
import { DAY_MS } from './consts';
import { dayStart, MINUTE_MS } from './time';

const RAD = Math.PI / 180;

interface SolarParams {
  decl: number;
  eq: number;
}

function solarParams(t: number): SolarParams {
  const jd = t / DAY_MS + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C =
    Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * RAD) * 0.000289;
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lam = trueLong - 0.00569 - 0.00478 * Math.sin(omega * RAD);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * RAD);
  const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(lam * RAD)) / RAD;
  const y = Math.tan((eps * RAD) / 2) ** 2;
  const eq =
    (4 *
      (y * Math.sin(2 * L0 * RAD) -
        2 * e * Math.sin(M * RAD) +
        4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD) -
        0.5 * y * y * Math.sin(4 * L0 * RAD) -
        1.25 * e * e * Math.sin(2 * M * RAD))) /
    RAD;
  return { decl, eq };
}

function solarAltitude(t: number, lat: number, lon: number): number {
  const { decl, eq } = solarParams(t);
  const minutesOfDay = (((t % DAY_MS) + DAY_MS) % DAY_MS) / MINUTE_MS;
  const trueSolarTime = (minutesOfDay + eq + 4 * lon) % 1440;
  const hourAngle = trueSolarTime / 4 - 180;
  const cosZenith =
    Math.sin(lat * RAD) * Math.sin(decl * RAD) +
    Math.cos(lat * RAD) * Math.cos(decl * RAD) * Math.cos(hourAngle * RAD);
  return 90 - Math.acos(Math.max(-1, Math.min(1, cosZenith))) / RAD;
}

/** Find the instant the sun crosses `target` altitude between two instants. */
function findCrossing(
  from: number,
  to: number,
  target: number,
  lat: number,
  lon: number,
  direction: 'rise' | 'set',
): number | null {
  const step = MINUTE_MS;
  let prevT = from;
  let prevA = solarAltitude(from, lat, lon) - target;
  for (let t = from + step; t <= to; t += step) {
    const a = solarAltitude(t, lat, lon) - target;
    const crossed =
      direction === 'rise' ? prevA < 0 && a >= 0 : prevA > 0 && a <= 0;
    if (crossed) {
      // bisect to the second
      let lo = prevT;
      let hi = t;
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        const am = solarAltitude(mid, lat, lon) - target;
        if ((direction === 'rise' && am < 0) || (direction === 'set' && am > 0)) lo = mid;
        else hi = mid;
      }
      return Math.round((lo + hi) / 2);
    }
    prevT = t;
    prevA = a;
  }
  return null;
}

export interface MoonInfo {
  illumination: number; // 0..1
  elongation: number; // degrees 0..360
}

/** Meeus low-precision lunar longitude; enough for phase + illumination. */
export function moonInfo(t: number): MoonInfo {
  const jd = t / DAY_MS + 2440587.5;
  const T = (jd - 2451545.0) / 36525;

  const L0 = (280.46646 + T * 36000.76983) % 360;
  const M = 357.52911 + T * 35999.05029;
  const C = Math.sin(M * RAD) * 1.914602 + Math.sin(2 * M * RAD) * 0.019993;
  const sunLong = (L0 + C) % 360;

  const Lp = (218.3164477 + 481267.88123421 * T) % 360;
  const D = (297.8501921 + 445267.1114034 * T) % 360;
  const Mm = (134.9633964 + 477198.8675055 * T) % 360;
  const Ms = (357.5291092 + 35999.0502909 * T) % 360;
  const F = (93.272095 + 483202.0175233 * T) % 360;

  const moonLong =
    Lp +
    6.289 * Math.sin(Mm * RAD) -
    1.274 * Math.sin((2 * D - Mm) * RAD) +
    0.658 * Math.sin(2 * D * RAD) +
    0.214 * Math.sin(2 * Mm * RAD) -
    0.186 * Math.sin(Ms * RAD) -
    0.114 * Math.sin(2 * F * RAD);

  const elongation = ((moonLong - sunLong) % 360 + 360) % 360;
  return { illumination: (1 - Math.cos(elongation * RAD)) / 2, elongation };
}

export function moonPhaseName(elongation: number): string {
  const e = ((elongation % 360) + 360) % 360;
  if (e < 7 || e >= 353) return 'New moon';
  if (e < 83) return 'Waxing crescent';
  if (e < 97) return 'First quarter';
  if (e < 173) return 'Waxing gibbous';
  if (e < 187) return 'Full moon';
  if (e < 263) return 'Waning gibbous';
  if (e < 277) return 'Last quarter';
  return 'Waning crescent';
}

/** Sunrise, sunset, civil dawn, daylight and moon for one display day. */
export function computeAstro(date: string, spot: SpotConfig): Astro {
  const offsetMs = spot.displayOffsetMin * MINUTE_MS;
  const startUtc = dayStart(date) - offsetMs;
  const endUtc = startUtc + DAY_MS;

  const rise = findCrossing(startUtc, endUtc, -0.833, spot.lat, spot.lon, 'rise');
  const set = findCrossing(startUtc, endUtc, -0.833, spot.lat, spot.lon, 'set');
  const dawn = findCrossing(startUtc, endUtc, -6, spot.lat, spot.lon, 'rise');

  const sunrise = rise ?? startUtc + 7 * 3600_000;
  const sunset = set ?? startUtc + 18 * 3600_000;
  const firstLight = dawn ?? sunrise - 30 * MINUTE_MS;

  const noonUtc = startUtc + 12 * 3600_000;
  const moon = moonInfo(noonUtc);

  return {
    firstLight: firstLight + offsetMs,
    sunrise: sunrise + offsetMs,
    sunset: sunset + offsetMs,
    daylightMin: (sunset - sunrise) / MINUTE_MS,
    moonPhase: moonPhaseName(moon.elongation),
    moonIllumination: Math.round(moon.illumination * 100),
  };
}
