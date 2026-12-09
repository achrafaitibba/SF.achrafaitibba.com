import { DAY_MS, MINUTE_MS } from './consts';

/**
 * Lunar position with the truncated ELP series from Meeus, *Astronomical
 * Algorithms* (2nd ed.), ch. 47. Accuracy is a few arcseconds to ~0.02° for
 * longitude/latitude over this century — ample for solunar windows of ±1 h.
 */

const RAD = Math.PI / 180;
const sinD = (d: number) => Math.sin(d * RAD);
const cosD = (d: number) => Math.cos(d * RAD);
const norm360 = (d: number) => ((d % 360) + 360) % 360;

export interface MoonPosition {
  /** right ascension, degrees 0..360 */
  ra: number;
  /** declination, degrees */
  dec: number;
}

function julianDay(t: number): number {
  return t / DAY_MS + 2440587.5;
}

export function moonPosition(t: number): MoonPosition {
  const J = julianDay(t);
  const T = (J - 2451545) / 36525;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const Lp =
    218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
  const D =
    297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000;
  const Mp =
    134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000;
  const F =
    93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000;
  const A1 = norm360(119.75 + 131.849 * T);
  const A2 = norm360(53.09 + 479264.290 * T);
  const A3 = norm360(313.45 + 481266.484 * T);
  const E = 1 - 0.002516 * T - 0.0000074 * T2;

  const s = (arg: number) => sinD(norm360(arg));

  // Longitude, millionths of a degree.
  let sl =
    6288774 * s(Mp) +
    1274027 * s(2 * D - Mp) +
    658314 * s(2 * D) +
    213618 * s(2 * Mp) +
    -185116 * E * s(M) +
    -114332 * s(2 * F) +
    58793 * s(2 * D - 2 * Mp) +
    57066 * E * s(2 * D - M - Mp) +
    53322 * s(2 * D + Mp) +
    45758 * E * s(2 * D - M) +
    -40923 * E * s(M - Mp) +
    -34720 * s(D) +
    -30383 * E * s(M + Mp) +
    15327 * s(2 * D - 2 * F) +
    -12528 * s(Mp + 2 * F) +
    10980 * s(Mp - 2 * F) +
    10675 * s(4 * D - Mp) +
    10034 * s(3 * Mp) +
    8548 * s(4 * D - 2 * Mp) +
    -7888 * E * s(2 * D + M - Mp) +
    -6766 * E * s(2 * D + M) +
    -5163 * s(D - Mp) +
    4987 * E * s(D + M) +
    4036 * E * s(2 * D - M + Mp) +
    3994 * s(2 * D + 2 * Mp) +
    3861 * s(4 * D) +
    3665 * s(2 * D - 3 * Mp) +
    -2689 * E * s(M - 2 * Mp) +
    -2602 * s(2 * D - Mp + 2 * F) +
    2390 * E * s(2 * D - M - 2 * Mp) +
    -2348 * s(D + Mp) +
    2236 * E * E * s(2 * D - 2 * M) +
    -2120 * E * s(M + 2 * Mp) +
    -2069 * E * E * s(2 * M) +
    2048 * E * E * s(2 * D - 2 * M - Mp) +
    -1773 * s(2 * D + Mp - 2 * F) +
    -1595 * s(2 * D + 2 * F) +
    1215 * E * s(4 * D - M - Mp) +
    -1110 * s(2 * Mp + 2 * F) +
    -892 * s(3 * D - Mp) +
    -810 * E * s(2 * D + M + Mp) +
    759 * E * s(4 * D - M - 2 * Mp) +
    -713 * E * E * s(2 * M - Mp) +
    -700 * E * E * s(2 * D + 2 * M - Mp) +
    691 * E * s(2 * D + M - 2 * Mp) +
    596 * s(2 * D - M - 2 * F) +
    549 * s(4 * D + Mp) +
    537 * s(4 * Mp) +
    520 * E * s(4 * D - M) +
    -487 * s(D - 2 * Mp) +
    -399 * s(2 * D + M - 2 * F) +
    -381 * s(2 * Mp - 2 * F) +
    351 * E * s(D + M + Mp) +
    -340 * s(3 * D - 2 * Mp) +
    330 * s(4 * D - 3 * Mp) +
    327 * E * s(2 * D - M + 2 * Mp) +
    -323 * E * E * s(2 * M + Mp) +
    299 * E * s(D + M - Mp) +
    294 * s(2 * D + 3 * Mp);
  sl += 3958 * s(A1) + 1962 * s(Lp - F) + 318 * s(A2);

  // Latitude, millionths of a degree.
  let sb =
    5128122 * s(F) +
    280602 * s(Mp + F) +
    277693 * s(Mp - F) +
    173237 * s(2 * D - F) +
    55413 * s(2 * D - Mp + F) +
    46271 * s(2 * D - Mp - F) +
    32573 * s(2 * D + F) +
    17198 * s(2 * Mp + F) +
    9266 * s(2 * D + Mp - F) +
    8822 * s(2 * Mp - F) +
    8216 * E * s(2 * D - M - F) +
    4324 * s(2 * D - 2 * Mp - F) +
    4200 * s(2 * D + Mp + F) +
    -3359 * E * s(2 * D + M - F) +
    2463 * E * s(2 * D - M - Mp + F) +
    2211 * E * s(2 * D - M + F) +
    2065 * E * s(2 * D - M - Mp - F) +
    -1870 * E * s(M - Mp - F) +
    1828 * E * s(2 * D + M + F) +
    -1794 * E * s(M + F) +
    -1749 * s(3 * F) +
    -1565 * E * s(M - Mp + F) +
    -1491 * E * s(M + Mp - F) +
    -1475 * E * s(M - F) +
    -1410 * E * s(M + Mp + F);
  sb +=
    -2235 * s(Lp) +
    382 * s(A3) +
    175 * s(A1 - F) +
    175 * s(A1 + F) +
    127 * s(Lp - Mp) +
    -115 * s(Lp + Mp);

  const lon = Lp + sl / 1e6;
  const lat = sb / 1e6;

  const eps = 23.4392911 - 0.0130042 * T - 0.00000016 * T2;
  const ra = Math.atan2(sinD(lon) * cosD(eps) - Math.tan(lat * RAD) * sinD(eps), cosD(lon)) / RAD;
  const dec = Math.asin(sinD(lat) * cosD(eps) + cosD(lat) * sinD(eps) * sinD(lon)) / RAD;
  return { ra: norm360(ra), dec };
}

/** Greenwich mean sidereal time, degrees. */
export function gmst(t: number): number {
  const J = julianDay(t);
  const T = (J - 2451545) / 36525;
  return norm360(
    280.46061837 + 360.98564736629 * (J - 2451545) + 0.000387933 * T * T - (T * T * T) / 38710000,
  );
}

/** Local hour angle of the Moon, degrees −180..180 (0 = upper transit). */
export function moonHourAngle(t: number, lon: number): number {
  const H = norm360(gmst(t) + lon - moonPosition(t).ra);
  return H > 180 ? H - 360 : H;
}

/** Geocentric altitude of the Moon's centre, degrees. */
export function moonAltitude(t: number, lat: number, lon: number): number {
  const H = moonHourAngle(t, lon);
  const dec = moonPosition(t).dec;
  const sinAlt = sinD(lat) * sinD(dec) + cosD(lat) * cosD(dec) * cosD(H);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;
}

/**
 * Moonrise and moonset between two instants (geocentric altitude +0.125°, the
 * standard threshold that accounts for parallax, refraction and the semi-
 * diameter). Returns the crossing instants, rising first.
 */
export function moonRiseSet(
  from: number,
  to: number,
  lat: number,
  lon: number,
  stepMin = 10,
): { rise: number[]; set: number[] } {
  const step = stepMin * MINUTE_MS;
  const rise: number[] = [];
  const set: number[] = [];
  let prevT = from;
  let prevH = moonAltitude(from, lat, lon) - 0.125;
  for (let t = from + step; t <= to; t += step) {
    const h = moonAltitude(t, lat, lon) - 0.125;
    if ((prevH < 0 && h >= 0) || (prevH > 0 && h <= 0)) {
      const rising = prevH < 0;
      let lo = prevT;
      let hi = t;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        const hm = moonAltitude(mid, lat, lon) - 0.125;
        if ((rising && hm < 0) || (!rising && hm > 0)) lo = mid;
        else hi = mid;
      }
      const at = Math.round((lo + hi) / 2);
      (rising ? rise : set).push(at);
    }
    prevT = t;
    prevH = h;
  }
  return { rise, set };
}

/** Upper meridian transit of the Moon between two instants (for tests/UI). */
export function moonTransit(from: number, to: number, lon: number, stepMin = 5): number | null {
  const step = stepMin * MINUTE_MS;
  let prevT = from;
  let prevH = moonHourAngle(from, lon);
  for (let t = from + step; t <= to; t += step) {
    const h = moonHourAngle(t, lon);
    // Hour angle grows ~14.5°/h; a negative-to-positive crossing is a transit.
    const crossed = prevH < 0 && h >= 0 && h - prevH < 90;
    if (crossed) {
      let lo = prevT;
      let hi = t;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (moonHourAngle(mid, lon) < 0) lo = mid;
        else hi = mid;
      }
      return Math.round((lo + hi) / 2);
    }
    prevT = t;
    prevH = h;
  }
  return null;
}
