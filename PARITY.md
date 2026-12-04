# Data parity with the reference page

Measured on **2026-12-04, 20:5x UTC**, comparing this site with
`spearfishing.ma/en/conditions/casablanca` for the same seven-day window
(2026-12-04 → 2026-12-10). Both sides were rendered from their own live API
call, so forecast-run drift is included in the numbers.

## Values — 119 hourly rows

| Field | Mean absolute error | Worst |
|---|---|---|
| Swell height | **0.066 m** | 0.44 m (day 7 only) |
| Swell period | 0.71 s | 4.5 s (day 7 only) |
| Chop | **0.057 m** | 0.34 m |
| Wind speed | 1.38 km/h | 5.6 km/h |
| Current (same numeric unit) | 0.05 | 0.3 |
| Water temperature | **0.015 °C** | 0.1 °C |
| Tide height | **0.028 m** | 0.08 m |

## Tides — 27 high/low events

| Metric | Result |
|---|---|
| High/low time error | mean **+0.1 min**, max **6.5 min** |
| Height error | mean 0.018 m, max 0.063 m |
| Coefficient | within ±3 points (mean 1.7) |

Example (Sat 5 Dec): reference `04:36 1.4 · 10:48 3.1 · 17:07 1.3`, ours
`04:37 1.4 · 10:52 3.1 · 17:02 1.3`.

## Astronomy

| Day | Sunrise ref / ours | Moon ref / ours |
|---|---|---|
| 04 Dec | 07:19 / 07:19 | 25 % / 26 % |
| 05 Dec | 07:20 / 07:20 | 17 % / 17 % |
| 06 Dec | 07:21 / 07:21 | 10 % / 10 % |
| 07 Dec | 07:21 / 07:21 | 4 % / 5 % |
| 08 Dec | 07:22 / 07:22 | 1 % / 1 % |
| 09 Dec | 07:23 / 07:23 | 0 % / 0 % |
| 10 Dec | 07:24 / 07:24 | 1 % / 1 % |

First light, sunset and daylight duration match to the minute.

## Ratings

- Hour-by-hour state: **103 / 119 match (86.6 %)**.
- Seven-day rating: **6 / 7 match**.
- The mismatches are concentrated on days 4–7, where the two sides are reading
  different forecast runs (e.g. the reference has 1.0 m swell for Thu 10 Dec,
  this site's current run has 1.4 m).
- Consequence: "best day this week" can differ — same rule, different input.

## Known, deliberate differences

1. **Current unit.** The reference prints Open-Meteo's km/h numbers under an
   "m/s" label. This site shows the same numbers, correctly labelled **km/h**
   (~3.6× smaller if converted to m/s).
2. **Clock.** The reference renders UTC+0 wall-clock times (sunrise 07:19 for
   Casablanca, which is UTC). This site reproduces that. Moroccan legal time is
   arguably UTC+1; set `displayOffsetMin: 60` in `src/config.ts` to show it.
3. **Moon illumination.** Uses the mean-moon-age model that matches the
   reference within 1 point rather than a full Meeus computation (which is
   ~5 points off from the reference).
4. **Tide source.** The reference uses SHOM's official predictions. This site
   computes tides from the SMOC model with per-port calibration constants; the
   numbers agree to ~2 cm and ~3 min but are **not** official predictions.


## All 51 locations

Tide calibration was re-fitted per port against 3 days of published high/low
waters (11–12 events each). Three constants per port are stored (datum offset,
time correction, amplitude scale); the coefficient unit is fitted by least
squares where the reference publishes a coefficient. The amplitude scale
matters: the model overestimates the tide at some ports (El Jadida ×0.71,
Temara ×0.89) and underestimates at others (Tanger ×1.06, Dakhla ×1.04).

| Metric | Atlantic / Strait ports | Mediterranean ports |
|---|---|---|
| Mean high/low time error | 2–6 min | 5–25 min (tide < 0.5 m, marked *indicative*) |
| Height residual (sd) | 0.02–0.08 m | 0.1–0.3 m (reference itself is inconsistent there) |

Spot check (4 Dec 2026, reference → ours):

| Port | Reference | Ours |
|---|---|---|
| Casablanca | 04:36 / 10:48 / 17:07 / 23:18 | 04:37 / 10:52 / 17:02 / 23:22 |
| Mohammedia | 04:38 / 10:49 / 17:07 / 23:20 | 04:37 / 10:52 / 17:07 / 23:22 |
| Temara | 04:39 / 10:51 / 17:10 / 23:20 | 04:38 / 10:53 / 17:08 / 23:23 |
| Tangier | 05:05 / 11:13 / 17:41 / 23:44 | 04:59 / 11:14 / 17:36 / 23:44 |
| Dakhla | 03:01 / 09:07 / 15:31 / 21:39 | 02:59 / 09:07 / 15:29 / 21:44 |
| El Jadida | 04:40 / 10:52 / 17:11 / 23:23 | 04:44 / 10:52 / 17:14 / 23:22 |
| Safi | 04:32 / 10:44 / 17:05 / 23:15 | 04:27 / 10:42 / 17:05 / 23:12 |

## Visibility

Not measured anywhere (the reference says the same). This site shows an
estimate from chop, swell, wind and current, labelled as estimated and given as
a range. The formula is in `src/lib/visibility.ts`; it is a documented starting
point, not a calibrated measurement.

## Hard-coded values

Audit: the only stored numbers are

1. per-location tide calibration (`src/config.ts`): datum offset, time
   correction, coefficient unit;
2. the rating bands (`src/lib/score.ts`), calibrated against the reference;
3. the visibility coefficients (`src/lib/visibility.ts`), documented heuristic.

Every other value — swell, period, chop, wind, current, water temperature, air
temperature, tide heights, sunrise, moon — is fetched live or computed from the
response in the browser.
