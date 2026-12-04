# SF.achrafaitibba.com

Sea conditions, tides and the best spearfishing hours for **51 locations on the
Moroccan coast** — a single static page with **no backend and no API key**.

Live: <https://SF.achrafaitibba.com>

## What it shows

- Live sea state: swell (height, period, direction), chop, wind, surface current,
  water temperature and tide.
- Tide table with high/low water, chart-datum heights and the French-style
  coefficient, plus a tide curve.
- Seven-day outlook with a rating per day and a "best window".
- The day in 2-hour blocks and an hour-by-hour table (05:00–21:00).
- Sunrise, first light, sunset, daylight, moon phase and air temperature.
- An estimated visibility range (clearly marked as an estimate).
- A location picker grouped by coast (Mediterranean, North Atlantic, Central
  Atlantic, South & Sahara) and `?spot=` / `?day=` URL parameters.

## Data

| Data | Source |
|---|---|
| Waves, swell, chop, current, SST, sea level | [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api) (Météo-France MFWAM + SMOC) |
| Wind, gusts, air temperature | [Open-Meteo Forecast](https://open-meteo.com/en/docs) (DWD ICON) |
| Sunrise / sunset / twilight / moon | computed in the browser |
| Visibility | computed in the browser (rule of thumb, not measured) |

Open-Meteo data is CC BY 4.0. Free, non-commercial, keyless.

### Tides

The official predictions for the port are SHOM's. SHOM is paid and not usable
from a static page, so the tide is computed here from Open-Meteo's
`minutely_15=sea_level_height_msl` (Météo-France SMOC model) with two calibrated
constants per spot:

```
height above chart datum = sea_level_height_msl + datum      (Casablanca: 2.54 m)
display time             = model time − 30 min
```

Calibrated against 27 official high/low events: heights ±2 cm (max 6 cm),
times ±3 min (max 6.5 min). The coefficient is
`100 × daily range / unit` with a per-spot unit of height (2.79 m).
These are **not** official predictions and must not be used for navigation.

### Ratings

The four classes (Excellent / Good / Fair / Poor) come from the worst of four
factor bands — total wave height, wind, chop, current — calibrated against the
reference page. Agreement is ~87 % of hours and ~86 % of days on a live
side-by-side comparison; differences come from forecast runs published at
different times.

## Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview
```

`?day=YYYY-MM-DD` selects a day of the seven-day window.

Per-location constants (chart-datum offset, tide time correction, coefficient
unit) live in [`src/config.ts`](src/config.ts); they are the only stored values
and were fitted against published tide tables for each port. The tide engine is
[`src/lib/tide.ts`](src/lib/tide.ts), ratings [`src/lib/score.ts`](src/lib/score.ts),
aggregation [`src/lib/conditions.ts`](src/lib/conditions.ts).

## Deploy

GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`). The custom
domain is set by `public/CNAME` → `SF.achrafaitibba.com`.

## Disclaimer

Sea conditions are a forecast, not a guarantee. Tides are computed from an open
model, not official predictions. Never dive alone.
