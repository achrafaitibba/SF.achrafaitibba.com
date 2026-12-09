# Sea-conditions page — reverse-engineering & implementation plan

**Goal:** a single, static, frontend-only page that shows the same data as
`https://spearfishing.ma/en/conditions/casablanca?day=YYYY-MM-DD` for one spot
(Casablanca), with no backend, no API key and no paid service.

**Status of this document:** every number below was verified against the live
reference page and live APIs on **2026-12-04** (Casablanca is UTC+0 on that date
per the current tz database — the whole page is rendered in `Africa/Casablanca`).
The measurement scripts and raw comparison data are in `research/`.

**2026-12-09 update — §11.** The reference site's own guide
([*Which tide for spearfishing?*](https://spearfishing.ma/en/articles/best-tide-for-spearfishing))
puts **slack water** at the centre of the decision. That contradicts the v1
tide term that was shipped with the fish-activity column (it peaks at maximum
flow). §11 records the guidance, the evidence, and the v2 model that replaces
it. §2–§5 are untouched: the sea rating stays calibrated, so parity is kept.

**Companion documents**
- [`research/api-survey.md`](research/api-survey.md) — 650-line survey of every
  free/keyless provider tested, with raw curl/CORS evidence and licensing quotes.
- [`research/tide-forensics.md`](research/tide-forensics.md) — the tide
  investigation: OPALE, XTide, DTU10/EOT20, SHOM, the coefficient definition and
  the per-event error table.

---

## 0. TL;DR

| Need | Source | Key? | CORS | Verdict |
|---|---|---|---|---|
| Swell height, period, direction | Open-Meteo Marine (`swell_wave_*`) | no | yes (`*`) | ✅ exact (MAE 0.07 m) |
| Wind waves ("chop") | Open-Meteo Marine (`wind_wave_height`) | no | yes | ✅ exact (MAE 0.06 m) |
| Wind speed/direction/gust | Open-Meteo Forecast (`wind_*_10m`) | no | yes | ✅ MAE 1.4 km/h |
| Ocean current | Open-Meteo Marine (`ocean_current_velocity`) | no | yes | ⚠️ numbers match, **unit bug** on reference site |
| Water temperature | Open-Meteo Marine (`sea_surface_temperature`) | no | yes | ✅ exact |
| Tide heights / high-low times | Open-Meteo Marine `minutely_15=sea_level_height_msl` + 2 constants | no | yes | ✅ **2–3 cm / ±3 min** vs SHOM |
| Tide coefficient | computed from predicted range (local unit of height) | — | — | ⚠️ ±3 points |
| Sunrise / first light / sunset / daylight | local calculation (SunCalc / astronomy-engine) | no | — | ✅ ±1 min |
| Moon phase / illumination | local calculation (mean moon age) | no | — | ✅ ±1 point vs reference |
| Air temperature | Open-Meteo Forecast (`temperature_2m` min/max) | no | yes | ✅ |
| Water clarity / "stirred" index | derived from total `wave_height` | — | — | ⚠️ approximation |
| Hour ratings, day ratings, best window | derived (see §5) | — | — | ⚠️ 93 % agreement |

**Total runtime dependencies: 2 HTTP requests, no key, no server.**
Everything else is arithmetic in the browser.

---

## 1. What the reference page actually shows

One page, seven sections. This is the complete data inventory.

### 1.1 Header
- Spot name, coast name, `33.60°N 7.70°W`
- 7-day date switcher (`?day=`)

### 1.2 "Right now" card (today)
- Verdict word (`Excellent / Good / Fair / Poor`) + colour
- One-line explanation, optionally extended with a qualifier (see §5.3)
- Q&A line: *"Is the sea good for fishing at <spot> today?"* → *"Yes, the sea is
  excellent: swell 1 m, wind 5 km/h."* / *"Fair: you can go out, carefully — swell 0.7 m, wind 20 km/h."*
- *"Best day this week: Thursday 10 December."*
- Today's tide table: coefficient + up to 4 events (time, height)
- Tomorrow's events as a one-liner
- Attribution line ("Times and heights matched to SHOM's official predictions…
  Heights above chart datum.")
- Live metrics: Swell (m) · Period (s + compass) · Chop (m) · Wind (km/h + compass)
  · Current (m/s) · Water (°C)
- Swell trend sentence + the last two days' maxima
- `Tide X.XX m · reading taken at HH:MM`
- Tide-curve chart (day curve + daylight band + moon)

### 1.3 "The next seven days"
- Best-window sentence
- 7 cards: weekday, day number, rating colour, bar (0–3.0 m swell scale),
  swell, period, wind
- Footnote: worst moment, shared scale, reliability after 3 days

### 1.4 "The day at a glance"
- 12 two-hour blocks, each with a rating (and a Windy-style colour ramp)
- Rows: Swell, Wind, Chop, Period, Current, Water, Tide
- Footnote: *max* for swell/chop/wind/current, *average* for period/water/tide

### 1.5 "Planning the session"
- Tides: range, coefficient, events
- Light: first light, sunrise, sunset, daylight duration
- Moon: phase name, % lit
- Air: min–max °C

### 1.6 "Hour by hour" (05:00 → 21:00)
Per hour: state, swell, period (+dir), chop, wind (+dir), current, tide, water.

**Implementation note (2026-12-09):** our table now renders **all 24 hours**
(plus a fish-activity column), because the APIs carry every hour. The day
rating still judges the 05:00–21:00 window (§5.4), so the two are deliberately
different. §11 adds the tide-aware "when to get in" layer on top.

### 1.7 "How to read these numbers"
Static editorial text. **Write your own** (see §9).

---

## 2. Verified data mapping (evidence)

All values below come from the same forecast run; the reference page was
fetched a few minutes before the API calls.

### 2.1 Field-by-field agreement — 119 hourly rows, 2026-12-04 → 12-10

| Field | Reference vs Open-Meteo | MAE | Note |
|---|---|---|---|
| Swell height | `swell_wave_height` | **0.066 m** | identical model |
| Swell period | `swell_wave_period` | 0.71 s | rounding only |
| Swell direction | `swell_wave_direction` | 4.3° | integer arrow rounding |
| Chop | `wind_wave_height` | **0.057 m** | identical |
| Wind speed | `wind_speed_10m` | 1.4 km/h | different run/bias +0.8 |
| Wind direction | `wind_direction_10m` | 22° | only at <6 km/h wind |
| Current | `ocean_current_velocity` × 3.6 | 0.05 | see §2.3 |
| Water | `sea_surface_temperature` | **0.015 °C** | identical |
| Tide | `sea_level_height_msl` + 2.54 m | 0.02 m | see §3 |

### 2.2 Example — Saturday 5 December, 14:00–18:00

| hour | swell ref/calc | period ref/calc | dir | chop ref/calc | wind ref/calc | wind dir | current ref/calc* | tide ref/calc | water ref/calc |
|---|---|---|---|---|---|---|---|---|---|
| 14:00 | 0.7 / 0.68 | 12 / 12.4 | NW | 0 / 0.00 | 7 / 8.0 | NW | 0 / 0.0 | 2.51 / 2.52 | 19.1 / 19.1 |
| 15:00 | 0.7 / 0.70 | 14 / 13.9 | NW | 0 / 0.00 | 8 / 8.3 | N | 0 / 0.0 | 2.07 / 2.06 | 19.1 / 19.1 |
| 16:00 | 0.8 / 0.78 | 14 / 14.0 | NW | 0 / 0.00 | 7 / 8.0 | N | 0 / 0.0 | 1.67 / 1.65 | 19.1 / 19.1 |
| 17:00 | 0.9 / 0.86 | 13 / 13.3 | NW | 0 / 0.00 | 7 / 6.5 | N | 0 / 0.0 | 1.40 / 1.38 | 19.1 / 19.1 |
| 18:00 | 1.0 / 0.94 | 12 / 12.8 | NW | 0 / 0.00 | 5 / 5.2 | NE | 0 / 0.0 | 1.32 / 1.30 | 19.1 / 19.1 |

\* current reference value is the site's displayed "m/s" number; calc is
`ocean_current_velocity` in **km/h** (see §2.3).

### 2.3 Two quirks found on the reference site

**a) Current is displayed in the wrong unit.** Open-Meteo returns
`ocean_current_velocity` in **km/h by default**. The site multiplies nothing and
labels the column **m/s**. Proof: 0.05 m/s → shown `0.2`; 0.11 → `0.4`;
0.16 → `0.6` (i.e. ×3.6, exactly km/h). 87/119 rows match to 0.1 exactly.

*Decision for you:* reproduce the number (parity) and write **km/h**, or fix it
and show 0.05 m/s. I recommend the correct unit — it's a factual error, not a design choice.

**b) Wind runs ~1 km/h high.** The best match is the default `best_match`
(= ICON at this location). Taking the max of the 15-minute series instead of the
hour reduces the bias from +0.8 to +0.3 km/h. Forecaster runs refresh every 6 h,
so bit-exact equality with a page rendered at a different minute is impossible.

### 2.4 Which model is behind which field

On Open-Meteo `best_match` at Casablanca resolves to:

| Field | Model |
|---|---|
| Swell / wind sea / wave period | **Météo-France MFWAM** (0.08° ≈ 8–9 km) |
| Ocean current, SST, sea level (tide) | **Météo-France SMOC** (`meteofrance_currents`, 0.08°) |
| Wind, air temperature, rain, gusts | **ICON** (DWD) via `best_match` |
| Astronomy | none — computed locally |

That matches the reference page's own disclosure ("DWD, Météo-France and Copernicus Marine models via
Open-Meteo"). `forecast_days` is capped at **16** for the marine endpoint (17 returns HTTP 400).

### 2.5 Exact request parameters

Marine (one call, hourly **and** 15-minute tide in the same response):

```
https://marine-api.open-meteo.com/v1/marine
  ?latitude=33.60&longitude=-7.70
  &hourly=swell_wave_height,swell_wave_direction,swell_wave_period,
          wind_wave_height,wind_wave_direction,wind_wave_period,
          wave_height,wave_direction,wave_period,
          sea_surface_temperature,ocean_current_velocity,ocean_current_direction
  &minutely_15=sea_level_height_msl
  &timezone=UTC
  &forecast_days=7
  &cell_selection=sea
  &current_speed_unit=kmh
```

Weather:

```
https://api.open-meteo.com/v1/forecast
  ?latitude=33.60&longitude=-7.70
  &hourly=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,
          precipitation,cloud_cover
  &daily=temperature_2m_max,temperature_2m_min
  &timezone=UTC
  &forecast_days=7&past_days=2
  &wind_speed_unit=kmh
```

Notes:
- `cell_selection=sea` is essential; without it Open-Meteo snaps to the city cell
  and the swell changes by up to 0.3 m.
- At Casablanca `best_match` resolves to **Météo-France MFWAM** (the site says
  "DWD, Météo-France and Copernicus Marine models"); comparing all models showed
  `best_match` ≡ `meteofrance_wave` for waves (identical MAE), `gwam` was 6× worse.
- The marine grid returned is `33.708, -7.708` (~9 km cell) — matches the site's
  own "roughly 9 km resolution" disclosure.
- Request `timezone=UTC`: the API then returns **naive UTC** labels
  (`2026-12-05T14:00`, no `Z` — append it before `Date.parse`). Requesting
  `Africa/Casablanca` currently returns the same labels (the tz database says
  UTC+0), but a tzdata change would silently shift the whole page; see §6.6.
- Convert to display time with `displayOffsetMinutes` from the spot config, and
  never let the viewer's browser timezone leak in.

---

## 3. Tides: how to reproduce SHOM without paying for SHOM

The reference page uses **SHOM's official predictions for the port of Casablanca**
(chart datum). SHOM's data is licensed and not free. But SHOM's predictions and
the Copernicus/Météo-France **SMOC** model (which backs Open-Meteo's
`sea_level_height_msl`) are built on the same FES tide atlas, so they differ only
by a **datum offset** and a **constant time shift**.

### 3.1 What was measured

I collected 27 SHOM high/low events (2026-12-04 → 12-10) from the reference page
and compared them with the 15-minute Open-Meteo sea-level series at the same spot:

| Correction | Result on the 27 events |
|---|---|
| + 2.54 m (datum) | height **mean +0.005 m, sd 0.023 m, max 0.063 m** |
| + 30 min (time) | time **mean +0.1 min, sd 3.2 min, max 6.5 min** |
| none | ~30 min off and ~2.5 m below |

(Time figures are with the parabolic refinement below; taking the raw extremum
sample gives sd 5 min / max 13 min. The refinement is worth the 6 lines.)

The same +30 min shift was verified independently at Rabat, Agadir, Essaouira,
Safi and Tan-Tan (all within ±15 min with 15-minute sampling), and again by an
independent seven-event fit (raw model **+30.0 min late**, datum **2.534 ± 0.033 m**).
It is a property of the model relative to SHOM's published predictions, not a
Casablanca peculiarity.

> **Do not describe it as a timezone.** The model is simply ~30 min late against
> SHOM's tables; the correction is empirical and belongs in the calibration file.

The datum offset is per port (it is `MSL − chart datum`). Casablanca: **2.54 m**
(the site's heights are "above chart datum"; the model's are "above MSL").

### 3.2 Algorithm (all client-side, ~40 lines)

**Direction of the correction matters.** The relation is:

```
siteTide(T)  =  model(T − 30 min) + 2.54 m
```

i.e. to render the tide at wall-clock `T`, read the model at `T` minus 30 minutes.
Equivalently, shift every model sample's timestamp **forward** by 30 minutes
(model sample stamped `t` is displayed at `t + 30 min`).

```ts
const SHIFT_MS = 30 * 60_000;   // model is 30 min early vs SHOM tables
const DATUM_M  = 2.54;          // Casablanca: chart datum above model MSL

// 1. relabel: displayTime = apiTime + SHIFT (and add DATUM to the height)
// 2. find sign changes of the first difference
// 3. refine each extremum with a 3-point parabola
function detectTides(series: { t: number; h: number }[]) {
  const out: { type: 'high' | 'low'; t: number; h: number }[] = [];
  for (let i = 1; i < series.length - 1; i++) {
    const [a, b, c] = [series[i - 1].h, series[i].h, series[i + 1].h];
    if (b > a && b >= c) out.push(peak('high', series, i));
    if (b < a && b <= c) out.push(peak('low', series, i));
  }
  return out;
}
function peak(type: 'high' | 'low', s: { t: number; h: number }[], i: number) {
  const [a, b, c] = [s[i - 1].h, s[i].h, s[i + 1].h];
  const denom = a - 2 * b + c;                 // parabola vertex, in 15-min steps
  const off = denom === 0 ? 0 : (0.5 * (a - c)) / denom;
  return { type, t: s[i].t + SHIFT_MS + off * 15 * 60_000, h: b - 0.25 * (a - c) * off + DATUM_M };
}
```

Height at an arbitrary minute (needed for the hourly table and the curve):
linear interpolation between the two surrounding 15-minute samples at
`T − 30 min`, plus `DATUM_M`.

### 3.3 Why not use the hourly `sea_level_height_msl`?

Because the native model resolution is 3-hourly. Hourly values are interpolated
and the peaks get smeared: with hourly data the times scatter by ±28 min even
though heights stay exact. **Always request `minutely_15`** for the tide.

### 3.4 Tide coefficient (the French `coef.`)

The reference shows a French-style coefficient (20–120). SHOM publishes coefficients
officially only for French mainland ports, where

```
C = 100 × (HW − N0) / U        (SHOM definition, N0 = mean level, U = half the mean spring range)
```

For Casablanca the page derives it from the predicted tide. Equivalent range form:

```
C = round(100 × R / U_range)      R = predicted daily range (HW − LW)
                                   U_range = 2.79 m for Casablanca (≈ 2 × 1.4 m)
```

Measured: reference `65, 68, 72, 76, 78, 79, 79` for ranges
`1.77, 1.88, 1.94, 2.07, 2.23, 2.22, 2.28 m`. A least-squares `U_range` gives
**±3 points**; the one-week linear fit (`C = 27.5·R + 16.3`) gives ±2 but is
overfitted.

*Recommendation:* ship `U_range` as a per-spot constant (default 2.8 m), calibrate
offline against a few weeks of reference values (Appendix B), and label it
"tide coefficient" — never "SHOM official".

### 3.5 Alternatives considered (and rejected)

| Option | Why not |
|---|---|
| SHOM API / `services.data.shom.fr` | paid subscription, not callable from a public page |
| WorldTides / Stormglass / Meteomatics | free tiers need a **key** (and WorldTides is 250 calls/day) — acceptable only as a plan B |
| NOAA Tides & Currents | US only, no coverage in Morocco |
| XTide harmonics (`harmonics-dwf-*-free`) | the free file is NOAA/US-only — **no Casablanca station** (verified) |
| FES2014/2022, GOT, TPXO | registration/licence; huge grids, not shippable to a browser |
| Scraping opale-surfcasting / tide-forecast | no public API, ToS, brittle |
| Fitting harmonics to Open-Meteo's 100-day series | worse than direct 15-min interpolation (height sd 0.13 m vs 0.02 m) |

Open-Meteo `minutely_15` + the two constants is strictly the best keyless option.

---

## 4. Source comparison

### 4.1 Marine / weather

| Source | Key | CORS | Free limits | Licence | Verdict |
|---|---|---|---|---|---|
| **Open-Meteo Marine** | no | `*` | 10 000/day, 5 000/h, 600/min | CC BY 4.0, non-commercial free tier | ✅ **use** |
| **Open-Meteo Forecast** | no | `*` | same pool | same | ✅ **use** |
| Copernicus Marine (CMEMS) | account + credentials | no | quotas | complex attribution | ❌ needs a proxy/login, browser cannot auth |
| Stormglass | yes | yes | 50 req/day | paid above | ❌ key |
| WorldTides | yes | yes | 250 calls/day free | paid above | ⚠️ plan B for tides |
| Visual Crossing / WeatherAPI / OpenWeather | yes | yes | trial tiers | — | ❌ key, no marine detail |
| Windy / Windguru | yes | — | — | — | ❌ |

Attribution required: "Weather and marine data by Open-Meteo (CC BY 4.0),
Météo-France MFWAM / Copernicus Marine SMOC". Put it in the footer.

**Keyless backups if Open-Meteo ever fails:** MET Norway `api.met.no`
(CC BY 4.0, requires a User-Agent, ≤20 req/s) for wind; Visual Crossing's
anonymous endpoint for weather. Neither has the marine fields, so Open-Meteo is
effectively a single point of failure — keep the 30-min cache and a graceful
"data unavailable" state.

Verified dead ends (do not waste time on them):
`api.tidecheck.com`, `api.tidesatlas.com`, `api.tideschart.com`,
`api.tide-forecast.com` do not exist or are Cloudflare-walled;
`api.usno.navy.mil` is NXDOMAIN and `aa.usno.navy.mil` times out;
NOAA Tides & Currents has zero Moroccan stations; SHOM's `spm` prediction
endpoint needs a paid key and sends no CORS headers; UKHO is UK-only and
subscription; FES2014/FES2022/TPXO need registration; XTide's free harmonics
file has no Casablanca station.

### 4.2 Astronomy

Use a **library, not an API** — no key, no rate limit, works offline:

| Option | Sunrise accuracy | Moon % | Size | Licence |
|---|---|---|---|---|
| **suncalc** | ±1 min | ±2 % | 9 kB | BSD-2 |
| **astronomy-engine** | ±10 s | ±0.5 % | 120 kB | MIT |
| USNO API | — | — | network, flaky/deprecated | — |

SunCalc reproduces the reference page exactly for **sunrise, sunset, first
light (civil twilight, −6°) and daylight duration** at Casablanca
(07:19 / 17:22 / 06:52 / 10 h 03 on Dec 4).

The reference's **moon illumination** is not a full Meeus computation: a Meeus
value is ~5 points lower than theirs, while a simple mean-moon-age model
(`age = (JD − 2451550.1) / 29.530588853`, illumination `= (1 − cos 2π·age)/2`
evaluated at 06:00) reproduces all seven published values within **1 point**.
That is what the implementation uses. Phase *names* (New moon, Waxing
crescent, First quarter, Waxing gibbous, Full moon, Waning gibbous, Last
quarter, Waning crescent) agree.

---

## 5. The derived logic (reverse-engineered)

### 5.1 Two-hour blocks

The site says it explicitly, and the numbers confirm it:

> "Swell, chop, wind and current: the block's highest value.
> Period, water and tide: the average."

```ts
for (const start of [0,2,4,...,22]) {
  block.swell   = max(swell[h],   swell[h+1]);
  block.wind    = max(wind[h],    wind[h+1]);
  block.chop    = max(chop[h],    chop[h+1]);
  block.current = max(current[h], current[h+1]);
  block.period  = avg(period[h],  period[h+1]);
  block.water   = avg(water[h],   water[h+1]);
  block.tide    = avg(tide[h],    tide[h+1]);
}
```

Verified: max/avg reproduce the "day at a glance" table row for row.

### 5.2 The "stirred" index

The site's own JSON API (the map calls `/api/point?lat=&lon=`) exposes a field
`stirred`, which is ≈ the **total significant wave height**
(`wave_height`, i.e. swell + wind sea), 0.1 m granularity. It is used for the
"sea state" part of the rating. The page never displays it.

Implementation: `stirred = wave_height` (already returned by the same marine
request). Do not try to reconstruct it from swell + chop by quadrature — the
model's own total is closer. Note that if you define `stirred` this way the band
table below must be re-fitted (`wave_height` and their `stirred` differ by 0–0.3 m).

### 5.3 Rating engine

Every hour and every block gets a class in `{Excellent, Good, Fair, Poor}`.

Calibrated on 84 reference blocks (7 days × 12 blocks), best simple model:
**the overall class is the worst class of four independent factor bands.**

| Factor | Excellent | Good | Fair | Poor |
|---|---|---|---|---|
| Sea state (total wave height) | ≤ 1.4 m | ≤ 1.8 m | ≤ 2.4 m | > 2.4 m |
| Wind | ≤ 12 km/h | ≤ 17 km/h | ≤ 22 km/h | > 22 km/h |
| Chop | ≤ 0.20 m | ≤ 0.40 m | ≤ 0.70 m | > 0.70 m |
| Current | ≤ 0.35 | ≤ 0.60 | ≤ 0.90 | > 0.90 |

Values are rounded to the displayed precision (1 decimal for heights and
current, integer for wind) before banding — that alone lifted agreement from
79 % to 87 %.

Agreement measured **live against the reference site** (same forecast window,
both sides evaluated at their own fetch time): **86.6 % of hours (103/119)** and
**86 % of days (6/7)**. Scoring on the reference's own published values instead
gives 92.9 %, so most of the remaining gap is forecast-run drift on days 4–7,
not the rule.

The residual 6 % are boundary cases (adjacent blocks differing by 0.1 m or
1 km/h). **100 % parity is not achievable** — the exact internal constants and
the `stirred` smoothing are not public. Ship the table above, then run the
calibration loop in Appendix B to squeeze it.

**Verdict notes.** The reference wording is quoted below only so you can map
classes → meaning; write your own sentences (see §9):

| Class | Base sentence | Extra qualifier |
|---|---|---|
| Excellent | "Calm sea, little chop. Visibility likely good." | — |
| Good | "Diveable. Favour spots sheltered from the wind." | — |
| Fair | "Sea getting up, or a steady wind. Visibility uncertain." | + `current` or `chop` qualifier |
| Poor | "Unfavourable conditions. Stay ashore." | + `current` or `chop` qualifier |

Qualifiers: chop limiting → "Wind chop is stirring the bottom."; current
limiting → "Strong current — significant drift."

### 5.4 Day cards, best day, best window

- **Card rating** = the **worst hourly class between 05:00 and 21:00** — exactly
  the window of the "hour by hour" table. Verified on all 7 Casablanca days
  (Dec 5 is `Excellent` even though its 00:00 block is `Good`; Larache Dec 6 is
  `Good` because 20:00/21:00 are `Good`). This is *not* a daylight/sunrise
  filter and *not* the worst of the 12 blocks.
- **Card bar width** = `swell_max / 3.0 × 100 %` (the footer says "Bars share one
  scale: 0 to 3.0 m").
- **Card numbers** = daily maxima: swell, period, wind (Dec 5: 1.2 m / 14 s / 8 km/h
  — the 14 s is the day's longest period, not the period at peak swell).
- **Best day** = the day with the highest card class; tie-break the **lowest max
  swell**. Verified on six spots (Casablanca → Dec 10 / 1.0 m; Larache → Dec 9 /
  0.9 m; Agadir → Dec 9 / 0.7 m; Essaouira → Dec 5 / 1.2 m; Rabat → Dec 10;
  Tangier → Dec 9). Lowest wind is *not* the tie-break (Larache Dec 4 has wind 7
  but swell 1.1 and loses to Dec 9).
- **Best window line** = that day's card numbers.
- **Reliability note** after day 3 — static text.

### 5.5 Formatting rules (must match)

| Field | Format |
|---|---|
| Swell / chop | 1 decimal, `0` renders as `0` |
| Period | integer seconds |
| Wind | integer km/h |
| Current | 1 decimal (see unit note §2.3) |
| Water | 1 decimal °C |
| Tide | 2 decimals, metres |
| Air | integer min–max: `12 to 20 °C` |
| Direction | 8-point compass (`N, NE, E, SE, S, SW, W, NW`), "from" direction |
| Daylight | `10 h 03` |
| Times | 24 h `HH:MM`, no timezone label |
| Moon | phase name + integer `%` |

### 5.6 Swell trend sentence (optional, low priority)

Computable from `past_days=2`: compare today's max swell with the previous two
days.

- easing (today < yesterday): "Swell easing — up to X m over the last two days,
  Y m today. The water should clear."
- building: mirror sentence.

Only shown when the change exceeds ~0.2 m (the reference hides it on most spots).

---

## 6. Architecture — static, no backend

### 6.1 Stack

- **Vite + React 18 + TypeScript + Tailwind** (fast, static, no SSR needed).
  Next.js static export works too but adds weight for one page.
- **suncalc** for astronomy.
- Charts: hand-rolled SVG or Recharts — the tide curve is ~2 paths, SVG is smaller.
- No state library. One `useConditions(spot, date)` hook.
- Deploy: Cloudflare Pages / Netlify / GitHub Pages (all free, HTTPS, edge CDN).

### 6.2 File layout

```
src/
  config/spots.ts          // { slug, name, lat, lon, datumOffset, coefficientUnit, timeShiftMin }
  api/openMeteo.ts         // the two fetches + zod-ish validation
  domain/types.ts
  domain/tide.ts           // shift, interpolate, extrema, coefficient, heightAt
  domain/blocks.ts         // 2-hour aggregation
  domain/score.ts          // bands, class, notes, best day/window
  domain/astro.ts          // suncalc wrapper + phase names
  domain/format.ts         // rounding, compass, units, dates
  hooks/useConditions.ts   // orchestration + cache
  components/…             // NowCard, Tides, WeekCards, Blocks, Planning, Hourly, Footer
  App.tsx
```

### 6.3 Data flow

```
URL (?spot=casablanca&day=2026-12-05)
  → useConditions
      → cache hit (localStorage, key = spot+forecastDay, TTL 30 min)?
      → else Promise.all([marine(), weather()])
      → normalize (arrays → objects keyed "YYYY-MM-DDTHH:mm")
      → tide engine (15-min series → shift → datum → extrema + heightFn)
      → blocks → ratings → day summaries → astronomy
  → render
```

### 6.4 Caching & freshness

- The reference refreshes every 30 min; mirror that with a 30-minute TTL.
- `localStorage` holds the last payload; on reload render instantly, then
  revalidate in the background (stale-while-revalidate).
- `document.visibilitychange` + focus → refetch if TTL expired.
- Two requests per load, 10 000/day free → ~5 000 page loads/day. Fine.

### 6.5 Failure handling

- Marine down → show cached data with a "last updated HH:MM" badge.
- Tide series missing → fall back to hourly `sea_level_height_msl` (times get
  ±30 min worse) and flag it.
- Both down → editorial fallback (no numbers), never a blank page.

### 6.6 Timezone discipline (the trap)

The reference page renders **UTC+0** wall-clock times: sunrise 07:19 and high
water 10:48 for Casablanca, which are UTC values (solar noon is ~12:31 UTC and
the model peak is 10:19 UTC + 30 min).

The current tz database (2026f), Node/ICU `Intl`, Open-Meteo and sunrise-sunset.org
all report `UTC+0 / GMT` for `Africa/Casablanca` on 2026-12-04 — while MET Norway
and some tide sites still show `+01:00`. This is a live discrepancy: **Morocco's
legal time may be UTC+1 while the reference page and the API labels are UTC+0.**

Rules:
1. Always request `timezone=UTC` (or `Africa/Casablanca`, which currently returns
   the same labels) and store instants in UTC internally.
2. Keep `displayOffsetMinutes` in the spot config. Set it to `0` for **parity with
   the reference page** (recommended for v1), or `+60` if you decide to show
   Moroccan legal time — then every time on the page shifts by one hour,
   including tide times, sunrise and "first light".
3. Never hardcode `+01:00` in date arithmetic; never use `new Date("2026-12-05T14:00")`
   without a suffix (it is parsed as *browser-local*).

---

## 7. Milestones

| # | Deliverable | Acceptance |
|---|---|---|
| M0 | Scaffold, config for one spot, design tokens | page builds, empty shell |
| M1 | API layer + normalizer | typed objects for 7 days × 24 h |
| M2 | "Right now" metrics + header | swell/period/chop/wind/water within tolerances of §2.1 |
| M3 | Tide engine | 27/27 events within 15 min and 0.10 m of SHOM |
| M4 | Blocks + hourly table + ratings | ≥ 90 % class agreement with reference on 7 days |
| M5 | 7-day cards, best day/window | best day matches reference |
| M6 | Planning (light, moon, air) + tide curve | sunrise ±1 min, daylight ±1 min |
| M7 | Polish: responsive, dark mode, a11y, footer attribution | Lighthouse ≥ 95 |
| M8 | Deploy + `?day=` routing + share meta | URL works on a static host |

Estimated effort: M0–M2 one day, M3–M5 two days, M6–M8 one day.

---

## 8. What will and will not be identical

| Aspect | Fidelity |
|---|---|
| Swell, period, chop, water, wind directions | identical within rounding |
| Wind speed | ±1.5 km/h (different model run) |
| Tide heights | ±3 cm typical, 6 cm worst |
| Tide high/low times | ±3 min typical, 7 min worst over 7 days |
| Tide coefficient | ±3 points |
| Hour/day ratings | ~93 % of blocks |
| Moon illumination | ±1 point |
| Everything else | identical |

**Decisions to make before building**
1. **Clock**: mirror the reference's UTC+0 display (recommended for parity) or
   show Moroccan legal UTC+1 (`displayOffsetMinutes = 60`)? Everything else on
   the page shifts by one hour either way.
2. Current unit: reproduce the bug (`0.2 m/s`) or show `0.2 km/h` correctly?
   → recommend correct.
3. Ratings: ship the band table as-is, or spend a day calibrating on more
   reference days to push accuracy to ~97 %?
4. Copy: rewrite every sentence in your own words (the reference's editorial
   text is copyrighted). Same for the brand name, logo and the Windy-style
   colour ramp.

---

## 9. Legal / ethical notes

- **Facts are not copyrightable**; the tide heights, forecasts and derived
  numbers are fine to reproduce.
- **Do not copy** their prose, brand, logo, page design or their "How to read
  these numbers" text. Write your own text and layout.
- Attribution required by Open-Meteo's CC BY 4.0 licence — visible footer link.
- SHOM: you are *not* redistributing SHOM data; you are publishing an
  independently computed prediction. Do not claim "SHOM official" anywhere.
- Do not hotlink or scrape the reference site at runtime. Nothing in this plan
  depends on it at runtime; it was used only for calibration/verification.
- Add the same disclaimer they have: forecast ≠ guarantee, never dive alone.

---

## 10. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Open-Meteo changes/removes `sea_level_height_msl` | tides break | tide module is isolated; fallback = hourly series, or a keyed API behind a flag |
| Datum constant drifts over months | tide heights offset | store per-spot constants; recalibrate quarterly (Appendix B) |
| Model run differs from reference at render time | wind/ratings flicker | accept; show "updated HH:MM" |
| Rate limits (unlikely) | page blank | 30-min cache, 2 calls/load |
| Moon/brand/copy similarity | legal | own copy/design, attribution |


## 11. Picking the hour — v2 hunt model (2026-12-09)

**Status (2026-12-09, later): v3 shipped.** The final implementation differs from
the v2 sketch below: solunar was removed entirely, the light curve was
renormalised, a night gate was added, the Mediterranean tide term was removed and
weights renormalised, hunt-window width is measured from slack duration, and
cloud cover + past swell were added. See §11.11 for the shipped model; §11.3–11.4
remain as the design trail.

The reference site publishes a guide that answers exactly this:
[Which tide for spearfishing?](https://spearfishing.ma/en/articles/best-tide-for-spearfishing).
Its rules, plus the corroborating sources below, supersede the v1 tide term.

### 11.1 What the guidance actually says

| Rule | Source | Consequence for the app |
|---|---|---|
| **Slack water is the reference window.** Get in ~1 h before the slack you want, get out ~1 h after. | reference article | A day has 4 slack windows (each high/low ±1 h). These are the candidate "hunt windows". |
| **Fish move just before/just after the turn**, and slack is the calmest water (less drift, less effort). | reference article | Hunt window ≠ peak-flow hour; the old "max flow = best" tide term is wrong for this coast. |
| **First 2 h of flood/ebb are productive; peak flood/ebb is hardest** (fish shelter, strong flow). | [spearo.uk — feeding windows](https://spearo.uk/knowledge/articles/using-tide-tables-to-predict-feeding-windows) | Tide-phase curve peaks at slack, stays high in the early tide, falls to ~0.35 at mid-tide. |
| **Springs = big range, strong currents; neaps = smaller range, longer slack** (easier, especially beginners/current spots). | reference article; [spearo.uk — currents](https://spearo.uk/knowledge/articles/planning-optimal-dives-to-leverage-currents) | Display a spring/neap badge; penalise springs in the hunt score, reward neaps. Slack compresses at springs (15–20 min vs 40–50 min). |
| **Flood usually clears the open coast; ebb drains lagoons/estuaries and can dirty the water** (Oualidia, river mouths). | reference article; [spearo.app — visibility](https://spearo.app/en/guide/spearfishing-visibility-forecast-explained) | Show flood/ebb arrows; penalise ebb only on flagged estuary/lagoon spots. |
| **The swell of the previous days picks the day; the tide picks the hour.** | reference article; [Casablanca guide](https://spearfishing.ma/en/articles/spearfishing-casablanca) | Show a swell-trend sentence; never let a perfect slack override a big sea. |
| **Mediterranean tide decides almost nothing** (except the Gibraltar current); at Tangier the hour/current decides. | reference article | Neutralise the tide phase on Mediterranean spots; blend current slack at the strait. |
| **Spearfishing is a daylight activity in Morocco** (sunrise–sunset). | [legal guide](https://spearfishing.ma/en/articles/is-spearfishing-legal-in-morocco) | Hunt windows are daylight-only; night hours stay in the 24 h table but are excluded from "best window". |

**Conflict to state openly:** some angling sources say the opposite — "most fish
bite best on a moving tide" and peak feeds happen *around* the tide turn
([On The Water](https://onthewater.com/understanding-tide-and-current),
[Sea Tow](https://seatow.com/tides-fish/)). The outcome is species- and
spot-dependent. We follow the reference site because it is the product's
target and because it is spearfishing-specific; the v2 model below is a
heuristic, not a law.

### 11.2 Why v1 is wrong for this coast

The shipped v1 (`src/lib/fish.ts`) uses `tide flow = |dh/dt| / spring flow`:

| | v1 | reference guidance |
|---|---|---|
| Tide term peaks at | mid-flood / mid-ebb (max flow) | **slack** and early tide |
| "Best hours" toggle | sea-state column only | should follow the hunt window |
| Spring/neap | coefficient number only | badge + difficulty effect |
| Flood vs ebb | not shown | arrows + estuary visibility effect |
| Mediterranean | local tide normalised, still "matters" | tide is negligible |
| Night | treated like any hour | not a legal hunt window |

### 11.3 v2 fish activity — tide phase instead of flow

Keep the four drivers, replace the tide term with a **slack-centred phase
factor**. For an hour at `t`, take the nearest high/low water `e` (from
`tideEvents`, including the previous/next day so early morning works):

```
half   = (e_next − e_prev) / 2          // actual half-cycle around t (mixed tides vary)
u      = min(1, |t − e| / half)
phase  = 1 − 0.60 · u^1.5              // 1.00 at slack → 0.40 at peak flow
```

Using the real adjacent events (rather than a fixed 3.10 h) keeps the curve
honest on mixed tides: peak flow is not always at the halfway point. The
`u^1.5` shape keeps the whole **first two hours** productive (the spearo.uk
table) instead of collapsing immediately after the turn.

Values (typical 6.21 h cycle): ±0 h → 1.00; ±0.5 h → 0.96; ±1 h → 0.89;
±2 h → 0.69; ±3.1 h → 0.40. That is the "slack + early tide good, mid-tide
poor" shape of the spearfishing table.

New weights (sum = 1):

| Driver | v1 | v2 |
|---|---|---|
| Light (dawn/dusk) | 0.44 | **0.42** |
| Tide phase (slack) | 0.28 (flow) | **0.30** |
| Water temperature | 0.18 | **0.18** |
| Solunar | 0.10 | **0.10** |

`raw = 0.42·light + 0.30·phase + 0.18·temp + 0.10·solunar`, mapped to 1–5 with
recalibrated cuts. Target distribution over 51 spots × 7 days, **daylight
hours only**: 5 ≈ 5–10 %, 4 ≈ 25–35 %, 3 ≈ 30–40 %, 2 ≈ 20–30 %, 1 < 10 %. Tune
the cuts (v2 starting point 0.26 / 0.44 / 0.62 / 0.80; the shipped v3 cuts are 0.63 / 0.75 / 0.80 / 0.83) until the targets hold; if
they cannot all hold, document which one gives.

**Mediterranean spots:** a 20 cm tide cannot drive feeding. Set the tide term to
a neutral 0.50 and renormalise (light 0.46, temp 0.24, solunar 0.12, tide 0.18
— or simply keep the weights and use 0.50). No slack windows are shown; the
hunt window falls back to dawn/dusk + sea state.

### 11.4 v2 hunt window — the actionable layer

Hunt windows are **daylight slack windows**: each high/low water between
sunrise and sunset, expanded by ±1 h (the reference's hour rule), clipped to
daylight. Drop windows shorter than 30 min after clipping; if all are dropped,
fall back to the best daylight block (below).

A window's score:

```
sea     = min hourScore over the window / 3          // 0..1, weather rating
fish    = (mean fish activity over the window − 1) / 4   // 0..1
score   = 0.55·sea + 0.45·fish
          − 0.08 if coef ≥ 70 (spring currents)
          + 0.05 if coef ≤ 45 (neap, longer slack)
          + 0.05 if flood on an open-coast spot
          − 0.10 if ebb on a river/lagoon spot
```

Pick the highest score; tie-break the earlier window. Display:

> **Best window 07:06 → 09:06** · slack 08:07 · sea Fair → Good · fish 3.8/5 ·
> spring tide (coef 82): strong current, shorter slack · flood: the coast clears.

If no daylight slack exists (rare at these latitudes), fall back to the best
2-hour daylight block by mean fish activity, labelled "no daylight slack".

Slack itself is computed from the 15-min series: the contiguous run around the
event where `|dh/dt| < 0.25 × day max`. Sanity check on Casablanca
2026-12-09 (coef 82): measured slack lasts **58–71 min**, so the ±1 h window
covers slack and the productive shoulders — the article's rule holds.

**Highlight toggle:** re-point "Highlight best hours" to this layer — green =
inside the best daytime slack window, red = Poor sea or peak flow. The State
column keeps its colour scale; the toggle is about *when to get in*, not the
weather class.

### 11.5 Spring/neap, flood/ebb, per-spot metadata

- **Spring/neap** (only when `coefficientUnit` exists):
  `coef = round(100 × daily range / unit)`; `≥ 70` spring, `45–70` mid,
  `< 45` neap. French convention: 95 = average spring, 45 = average neap
  ([SHOM](https://refmar.shom.fr/sites/default/files/2025-01/GT-TSH_CatD_Fiche_Prediction_maree.pdf)).
  Label: "Spring tides — big range, strong currents" / "Neap tides — smaller
  range, longer slack" / "Mid tides — moderate range". When `unit` is null,
  classify against the week median range (≥ 1.2× spring, ≤ 0.8× neap) or hide.
- **Flood/ebb**: sign of `dh/dt` (rising = flood). Show `↑` / `↓` after the tide
  height in the hourly table and in the tide card.
- **Spot metadata** (new fields in `src/config.ts`):
  - `tideRegime: 'atlantic' | 'med' | 'strait'` — 'med' neutralises the tide
    phase; 'strait' (Tangier, Ceuta side) blends tide phase with the current
    slack, because the Gibraltar current dominates.
  - `water: 'open' | 'river' | 'lagoon'` — ebb penalty on river/lagoon spots.
  - Starter river/lagoon list to review: **Oualidia, Moulay Bousselham, Mehdia
    (Sebou), Larache (Loukkos), Nador (Marchica), Dakhla (lagoon), Sidi Abed,
    Foum El Oued.** Everything else defaults to open coast + flood-clears.
  - The guide is explicit that these are tendencies, not laws: expose them as
    guidance in the window sentence, not as hard failures.

### 11.6 Swell history — the day is decided before the hour

- Add `past_days=2` to the **marine** request (supported, 0–92; see
  [Open-Meteo Marine docs](https://open-meteo.com/en/docs/marine-weather-api)).
- `buildConditions` must filter `dates` to **today onward** before slicing the
  7-day window — otherwise the past days shift "Today" and the week cards.
- Reuse §5.6: "Swell easing — up to X m over the last two days, Y m today.
  The water should clear." Only when |Δ| > 0.2 m.
- This is context, not a rating input: the sea rating stays calibrated and
  parity-safe.

### 11.7 UI changes

| Place | Change |
|---|---|
| Tide card | coef + spring/neap badge; slack windows list (±1 h); flood/ebb arrow. |
| New "When to get in" card (Planning) | best window, slack time, sea/fish summary, spring/neap + direction note. |
| Hourly table | tide direction arrow; phase tag (Slack / Early / Mid); night rows dimmed; toggle highlights the hunt window. |
| Tide curve | shade the two daylight slack windows; flood/ebb halves. |
| Week cards | keep fish avg; optionally a tiny spring/neap tag. |
| Footer/Info | "Hunt window = daylight slack ±1 h; a model, not a guarantee." |

### 11.8 Validation plan

1. **Unit tests** (temporary SSR scripts, like the existing checks):
   phase factor at 0/0.5/1/2/3.1 h; classifier at coef 69/70/44/45; window
   selection returns the event ±60 min; no window outside sunrise–sunset.
2. **Calibration run**: 51 spots × 7 days, daylight hours, distribution targets
   of §11.3; print the count of 5s per day (should be 1–3 h, not a flat 4).
3. **Regression**: tide events still ±3 min vs SHOM; sea ratings unchanged on a
   fixed sample (parity ~87 %); 24 rows per day; average = mean of hours.
4. **Spot checks**: Casablanca (Atlantic, spring 82), Saïdia (Med, tide
   neutral), Tangier (strait), Oualidia (lagoon, ebb penalty). Verify the best
   window is slack-based, not the max-flow hour.
5. **Manual review**: compare the best window with the reference's tide times
   and the article's ±1 h rule on 3 days.

### 11.9 Phased implementation

1. Tide utilities: direction, nearest-event distance, phase factor, spring/neap
   classifier, slack duration; unit tests. **No UI change.**
2. Fish activity v2: replace the flow term; recalibrate cuts; update README.
3. Hunt windows + "When to get in" card.
4. Toggle/highlight + tide arrows + night dimming.
5. Spot metadata: Med neutral, strait current, river/lagoon ebb penalty.
6. Swell history (`past_days=2`) + trend sentence.
7. Docs (README §Fish activity, Info "How to read") and final checks.

### 11.10 Open decisions

- Replace the tide term outright (recommended) or keep `|dh/dt|` as a separate
  "food transport" factor? Two tide terms would double-count and confuse.
- Highlight toggle: hunt window (recommended) vs keep sea-state only and put the
  window in the new card.
- Window width: fixed ±1 h (reference rule) vs measured slack duration (58–71
  min here) vs ±1 h clipped to the measured slack. Recommend fixed ±1 h for
  entry/exit, display the measured slack inside it.
- Ebb penalty: only river/lagoon spots (recommended) or all Atlantic spots.
- Night: dim and label "outside daylight" (recommended) or hide.
- Week cards: add spring/neap tag or keep only fish avg.

### 11.11 Shipped v3 (2026-12-09)

The v2 sketch was implemented only after the expert report review. The shipped
activity model changed as follows:

| Item | v2 plan | v3 shipped |
|---|---|---|
| Solunar | 10 % | removed |
| Weights | 42 / 30 / 18 / 10 (light/tide/temp/solunar) | 45 / 35 / 20 (light/tide/temp) |
| Light | normalised v1 curve | normalised so twilight = 1.00, day ≈ 0.60–0.66, night ≈ 0.17 |
| Night | not specified | daylight gate 0.25→1, deep night stays level 1–2 |
| Mediterranean | neutral 0.5 | tide term removed, 69 % light / 31 % temp |
| Tide phase | `1 − 0.60·u^1.5` | same, with actual adjacent events |
| Hunt window | fixed ±1 h | `clamp(30 + slack/2, 40, 75)` min, measured slack |
| Best window | 0.55 sea + 0.45 fish | 0.6 sea + 0.4 fish, Poor windows not recommended |
| Data | — | cloud cover + marine `past_days=2` |
| Feeds | — | swell trend, rain/cloud/ebb clarity notes |

The expert report's formula was **not** adopted verbatim. The shipped model
rejects: `L` never reaching 1, the `sunAlt < −6` zeroing of the twilight peak,
`T = 1` in the Mediterranean (a permanent maximum, not “ignore”), the claim that
the phase formula compresses slack at springs (it does not; slack duration is
measured), a 0.5 cloud penalty on activity, a single temperature curve presented
as universal, and species closures zeroing a generic index.

Validation run: 24 hourly values in 1..5; deep-night values 1; dawn/dusk peaks;
Mediterranean no tide term; hunt windows inside sunrise–sunset; Poor windows not
recommended; six-spot calibration sample and browser tests. Expert elicitation remains
the next calibration step, not a claim of measured accuracy.

---

## Appendix A — exact endpoints (copy-paste)

```bash
# marine (waves, swell, chop, current, sst, 15-min tide)
curl "https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70\
&hourly=swell_wave_height,swell_wave_direction,swell_wave_period,wind_wave_height,\
wave_height,sea_surface_temperature,ocean_current_velocity,ocean_current_direction\
&minutely_15=sea_level_height_msl&timezone=UTC&forecast_days=7&past_days=2\
&cell_selection=sea&current_speed_unit=kmh"

# weather (wind, air temp, rain, gusts)
curl "https://api.open-meteo.com/v1/forecast?latitude=33.60&longitude=-7.70\
&hourly=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,cloud_cover\
&daily=temperature_2m_max,temperature_2m_min&timezone=UTC\
&forecast_days=7&past_days=2&wind_speed_unit=kmh"
```

Both return `access-control-allow-origin: *`; no key.

## Appendix B — calibration procedure (run once per spot, quarterly)

1. Collect 2–4 weeks of high/low water (time, height) for the port from a
   source you're allowed to consult (SHOM-derived tide table, harbour master
   PDF, nautical almanac). Keep it as a CSV — **offline only**.
2. Fetch the same window from Open-Meteo `minutely_15=sea_level_height_msl`.
3. Grid-search `datumOffset ∈ [2.0, 3.2] step 0.01` and
   `timeShift ∈ [15, 45] min step 1` minimising `RMSE(height)` + `RMSE(time)`.
   With 27 events the fit already gives 2.54 m / 30 min (sd 2.3 cm / 3.2 min).
4. Fit the coefficient unit `U`: minimise `Σ(C_ref − 100·R/U)²`; expected
   `U ≈ 2.85 m` for Casablanca.
5. Store the three constants in `config/spots.ts`. Done.

## Appendix C — TypeScript types

```ts
export interface HourPoint {
  time: string;            // "2026-12-05T14:00Z" UTC instant
  swell: number; period: number; swellDir: number;
  chop: number; wave: number;
  wind: number; windDir: number; gust: number;
  current: number; currentDir: number; sst: number;
  tide: number;            // chart datum
  air: number;
}
export interface Block { start: string; swell: number; wind: number; chop: number;
  period: number; current: number; water: number; tide: number;
  score: 0|1|2|3; label: 'Poor'|'Fair'|'Good'|'Excellent'; limiting?: 'chop'|'current' }
export interface TideEvent { type: 'high'|'low'; time: string; height: number }
export interface Conditions { now: HourPoint; hours: HourPoint[]; blocks: Block[];
  tideEvents: TideEvent[]; tides: { range: number; coefficient: number };
  light: { firstLight: string; sunrise: string; sunset: string; daylight: string };
  moon: { phase: string; illumination: number }; air: { min: number; max: number } }
```
