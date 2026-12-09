import type { SpotConfig } from './config';

const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export interface MarineResponse {
  hourly: {
    time: string[];
    swell_wave_height: (number | null)[];
    swell_wave_direction: (number | null)[];
    swell_wave_period: (number | null)[];
    wind_wave_height: (number | null)[];
    wave_height: (number | null)[];
    sea_surface_temperature: (number | null)[];
    ocean_current_velocity: (number | null)[];
    ocean_current_direction: (number | null)[];
  };
  minutely_15?: {
    time: string[];
    sea_level_height_msl: (number | null)[];
  };
}

export interface WeatherResponse {
  hourly: {
    time: string[];
    temperature_2m: (number | null)[];
    wind_speed_10m: (number | null)[];
    wind_direction_10m: (number | null)[];
    wind_gusts_10m: (number | null)[];
    precipitation: (number | null)[];
    cloud_cover: (number | null)[];
  };
  daily?: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
  };
}

export interface RawConditions {
  marine: MarineResponse;
  weather: WeatherResponse;
  fetchedAt: number;
}

function qs(params: Record<string, string | number>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) sp.set(k, String(v));
  return sp.toString();
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return (await res.json()) as T;
}

export function marineUrl(spot: SpotConfig, days = 8): string {
  return `${MARINE_URL}?${qs({
    latitude: spot.lat.toFixed(2),
    longitude: spot.lon.toFixed(2),
    hourly: [
      'swell_wave_height',
      'swell_wave_direction',
      'swell_wave_period',
      'wind_wave_height',
      'wave_height',
      'sea_surface_temperature',
      'ocean_current_velocity',
      'ocean_current_direction',
    ].join(','),
    minutely_15: 'sea_level_height_msl',
    timezone: 'UTC',
    forecast_days: days,
    past_days: 2,
    cell_selection: 'sea',
    current_speed_unit: 'kmh',
  })}`;
}

export function weatherUrl(spot: SpotConfig, days = 8): string {
  return `${FORECAST_URL}?${qs({
    latitude: spot.lat.toFixed(2),
    longitude: spot.lon.toFixed(2),
    hourly: [
      'temperature_2m',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
      'precipitation',
      'cloud_cover',
    ].join(','),
    daily: 'temperature_2m_max,temperature_2m_min',
    timezone: 'UTC',
    forecast_days: days,
    past_days: 2,
    wind_speed_unit: 'kmh',
  })}`;
}

export async function fetchRaw(spot: SpotConfig, signal?: AbortSignal): Promise<RawConditions> {
  const [marine, weather] = await Promise.all([
    getJson<MarineResponse>(marineUrl(spot), signal),
    getJson<WeatherResponse>(weatherUrl(spot), signal),
  ]);
  return { marine, weather, fetchedAt: Date.now() };
}

const CACHE_PREFIX = 'sf:raw:v1:';
export const CACHE_TTL_MS = 30 * 60_000;

export interface CachedRaw extends RawConditions {
  ageMs: number;
}

export function readCache(spot: SpotConfig): CachedRaw | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + spot.slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RawConditions;
    if (!parsed?.marine?.hourly?.time?.length) return null;
    return { ...parsed, ageMs: Date.now() - parsed.fetchedAt };
  } catch {
    return null;
  }
}

export function writeCache(spot: SpotConfig, raw: RawConditions): void {
  try {
    localStorage.setItem(CACHE_PREFIX + spot.slug, JSON.stringify(raw));
  } catch {
    /* storage full or disabled — ignore */
  }
}
