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
- The day in 2-hour blocks, an hour-by-hour table for all 24 hours, and a
  1–5 fish-activity index per hour with the day's mean.
- A “when to get in” window around daylight slack water, with spring/neap,
  flood/ebb and a short clarity note.
- A fish guide at `/species.html`: 34 species and groups with 2–3 photos each,
  English, French, scientific and Darija names, legal minimum, depth, habitat,
  a 12-month season and how to hunt each one.
- Sunrise, first light, sunset, daylight, moon phase and air temperature.
- An estimated visibility range (clearly marked as an estimate).
- A location picker grouped by coast (Mediterranean, North Atlantic, Central
  Atlantic, South & Sahara) and `?spot=` / `?day=` URL parameters.

## Data

| Data | Source |
|---|---|
| Waves, swell, chop, current, SST, sea level | [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api) (Météo-France MFWAM + SMOC) |
| Wind, gusts, air temperature, cloud cover, rain | [Open-Meteo Forecast](https://open-meteo.com/en/docs) (DWD ICON) |
| Past two days of swell | Open-Meteo Marine (`past_days=2`) |
| Sunrise / sunset / twilight / moon | computed in the browser |
| Visibility | computed in the browser (rule of thumb, not measured) |
| Fish activity | computed in the browser (model, not measured) |
| Hunt windows + clarity note | computed in the browser from tide phase, sea state and swell/cloud/rain |
| Species sheets | reference species pages, FishBase/SeaLifeBase, IUCN, decision 3083.09/BO 5822 (2010); photos from Wikimedia Commons and iNaturalist (licence and author on every sheet) |

Open-Meteo data is CC BY 4.0. Free, non-commercial, keyless.

### Times

Every clock time on the page — tides, sunrise/sunset, the hourly table and the
hunt window — is **UTC**, not Morocco local time. Morocco is UTC+1 (UTC+0 during
Ramadan); the page deliberately stays on UTC so a future summer-time or
clock-change decision cannot move the forecast. The UTC label is shown in the
header, beside each section with clock times, and explained in “How to read
these numbers”.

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

### Fish activity

There is no free, measured fish-activity forecast (the commercial apps keep
theirs private), so the hourly 1–5 index is computed in the browser from three
drivers:

| Driver | Weight | Input |
|---|---|---|
| Light — dawn/dusk feeding peaks | 45 % | solar altitude, normalised so twilight = 1 |
| Tide phase — slack water and the first ~2 h of the new tide | 35 % | 15-minute sea-level series and high/low events |
| Water temperature — appetite and metabolism | 20 % | sea-surface temperature |

```
raw = 0.45·light + 0.35·tidePhase + 0.20·temp
1 = nothing moving … 5 = peak feeding, cuts at 0.63 / 0.75 / 0.80 / 0.83
```

- `tidePhase = 1 − 0.60·u^1.5`, where `u` is the time to the nearest high/low
  water divided by the real half-cycle. It is 1.0 at slack and 0.40 at mid-flow.
- The Mediterranean drops the tide term and renormalises to 69 % light / 31 %
  temperature, because a 20 cm tide does not drive feeding.
- Deep night is not zeroed — several target species are nocturnal — but a
  daylight gate keeps deep-night values at 1–2. Dawn and dusk can peak just
  outside sunrise–sunset; those rows are labelled as outside the legal daylight
  window.
- The temperature curve is generic (full appetite 18–26 °C, easing to 0.40 in
  very warm water). It is not species-specific; the species sheets carry the
  individual notes.

Solunar timing is deliberately absent. The evidence does not support it: solunar
tables failed to predict trout CPUE
([Quigley et al. 2023](https://doi.org/10.1007/s42452-023-05379-8)), and a
342k-fish angler dataset found only a ~5 % lunar-phase effect, partly confounded
by angler effort
([Vinson & Angradi 2014](https://doi.org/10.1371/journal.pone.0098046)). It was
removed rather than kept at a decorative weight.

The index is a relative comparison tool, not a count. The constants are in
[`src/lib/fish.ts`](src/lib/fish.ts). The hour-by-hour table covers all 24 hours;
the day's sea rating still judges the 5 am–9 pm window, while the fish figure is
the mean of the 24 hours.

### When to get in

The app now separates **fish activity** (a biological index) from **huntability**
(when to actually get in the water). The hunt window is computed in
[`src/lib/conditions.ts`](src/lib/conditions.ts) from the tide utilities in
[`src/lib/tide.ts`](src/lib/tide.ts):

- Each daylight high/low water gets a window around the turn. Its half-width is
  `clamp(30 + slack/2, 40, 75)` minutes, where `slack` is the measured contiguous
  run with flow below 25 % of the day's maximum. Springs therefore give shorter
  windows; neaps give longer ones.
- The window score is `0.6 × sea-state + 0.4 × fish activity`, with a small
  spring-current penalty and a neap bonus, a flood bonus on open coast and an ebb
  penalty at flagged river/lagoon spots.
- The best window is shown in **Planning the session**. If every daylight window
  is rated Poor, the card says so instead of recommending one.
- Mediterranean spots have no tide term, so the card falls back to the best
  two-hour daylight block and says the tide is negligible.
- Swell history, cloud cover and rain feed a short clarity note: the swell trend
  comes from the last two days (`past_days=2`), and ebb at Oualidia, Moulay
  Bousselham, Mehdia, Larache, Nador or Foum El Oued is flagged as potentially
  turbid.

The day rating itself is unchanged: still the worst sea-state class between 5 am
and 9 pm, so parity with the reference site is preserved.

### Fish guide

`/species.html` is a separate page with 34 species and groups: common octopus,
seabreams (white, gilthead, black, zebra, two-banded, striped, pandora, red
porgy), sea basses, meagre, shi drum and Canary drum, conger, moray, cuttlefish,
mullets, turbot, sole, scorpionfish, bluefish, leerfish, amberjack, barracuda,
bonito, tuna, groupers, dentex, triggerfish, hake and spiny lobster. Each sheet gives:

- the English, French, scientific and Darija names;
- the minimum legal size (decision 3083.09 of 2009, BO 5822 of 2010), protected
  or regulated status, and the cautions that go with it;
- a 12-month strip: best months, approximate spawning months, closures;
- depth, coast, habitat, best conditions and how to approach the species;
- 2–3 freely licensed photographs where available, with author, licence and
  source link, so the colours can be checked against a fresh fish as well as an
  underwater one.

The legal sizes come from decision 3083.09 (2010), which replaced the 1988
table and is newer than the figures still shown by the reference site; where
they differ, this guide follows the 2010 decision. The biology is from the
reference site,
FishBase/SeaLifeBase and IUCN, not from measurements taken on the Moroccan coast.
Spawning months vary between the Mediterranean, the Atlantic and the Sahara and
are shown as indications. Photos are not hotlinked: they are downloaded under
their CC/PD licences and attributed on each sheet. A Darija-name glossary at the
bottom maps regional names — including the wolf name (الديب), badiho, aoulah,
boulbrad3, bajo, chama, المعزة and the rays — to the right species or explains
why they are not targets.

Names and sizes were reviewed against the [2010 official table (BO 5822)](https://www.sgg.gov.ma/BO/bo_ar/2010/BO_5822_Ar.pdf)
and the [El Mounjid fisheries book](https://pecheurs.ma/livre_peche_Abdennasser_Elmounjid_01.pdf);
the [Jabal Moussa artisanal-fishery thesis](https://medpan.org/sites/default/files/media/downloads/multifaceted_analysis_of_the_artisanal_fishery_within_the_future_mpa_jabal_moussa.pdf)
is included for regional context. The 2010 decision wins where sources disagree on
size.

## Languages

The whole site — forecast, guidance notes, species sheets, legal text, season
and Darija place/name notes — is available in **English, French and Arabic**.
Arabic runs right-to-left, with Arabic UI strings, Moroccan month names and
localised units (م, كم/س, °م).

Pick the language from the dropdown in the header. The choice is saved in
`localStorage` and applied on every page; the URL is not changed and carries no
language parameter. On a first visit, before any choice is saved, the browser
language is used (French or Arabic), otherwise English.

UI strings live in [`src/i18n/en.ts`](src/i18n/en.ts),
[`src/i18n/fr.ts`](src/i18n/fr.ts) and [`src/i18n/ar.ts`](src/i18n/ar.ts);
French and Arabic are typed against the English keys, so a missing key fails
the typecheck. Species-sheet text is in
[`src/data/species-i18n-fr.json`](src/data/species-i18n-fr.json) and
[`src/data/species-i18n-ar.json`](src/data/species-i18n-ar.json), keyed by
species id.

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
fish activity [`src/lib/fish.ts`](src/lib/fish.ts) with the lunar position in
[`src/lib/moon.ts`](src/lib/moon.ts), aggregation
[`src/lib/conditions.ts`](src/lib/conditions.ts).

## Deploy

GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`). The custom
domain is set by `public/CNAME` → `SF.achrafaitibba.com`.

## Disclaimer

Sea conditions are a forecast, not a guarantee. Tides are computed from an open
model, not official predictions. Never dive alone.
