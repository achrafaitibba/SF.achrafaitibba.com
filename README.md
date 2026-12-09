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
- A fish guide at `/species.html`: 26 species and groups with photo, English,
  French, scientific and Darija names, legal minimum, depth, habitat, a
  12-month season and how to hunt each one.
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
| Fish activity | computed in the browser (model, not measured) |
| Species sheets | reference species pages, FishBase/SeaLifeBase, IUCN, order 1154-88; photos from Wikimedia Commons (licence and author on every sheet) |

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

### Fish activity

There is no free, measured fish-activity forecast (the commercial fishing apps
keep theirs private), so the hourly 1–5 index is computed in the browser from
four drivers reported in the literature:

| Driver | Weight | Input |
|---|---|---|
| Light — dawn and dusk feeding peaks | 44 % | solar altitude |
| Tide flow — moving water, flood-tide food | 28 % | 15-minute sea-level series |
| Water temperature — appetite and metabolism | 18 % | sea-surface temperature |
| Solunar — lunar transit, rise and set | 10 % | Meeus lunar position |

```
raw = 0.44·light + 0.28·flow + 0.18·temp + 0.10·solunar
1 = nothing moving … 5 = peak feeding, cuts at 0.26 / 0.44 / 0.62 / 0.80
```

Tide flow is normalised by the port's spring-tide flow (`0.253 × coefficient
unit`), so a 20 cm Mediterranean tide is judged against its own regime rather
than the Atlantic's.

The evidence is mixed and the weights say so. Crepuscular peaks are well
documented — telemetry of *Sarpa salpa* shows maximum mobility at the twilight
transitions
([Jadot et al.](https://www.sciencedirect.com/science/article/abs/pii/S0990744002011932)),
as do groupers. Moving and flood tides carry plankton and trigger feeding
([snapper](https://www.tandfonline.com/doi/full/10.1080/00288330.2024.2402088),
[reef-fish aggregations](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0209234)),
and temperature is the classic metabolic control. Solunar timing is the weakest
part: solunar tables failed to predict trout CPUE in
[Quigley et al. 2023](https://doi.org/10.1007/s42452-023-05379-8), while a
342k-fish angler dataset found only a ~5 % lunar-phase effect
([Vinson & Angradi 2014](https://doi.org/10.1371/journal.pone.0098046)) — hence
its 10 % weight.

The index is a comparison tool, not a count. The constants are in
[`src/lib/fish.ts`](src/lib/fish.ts). The hour-by-hour table covers all 24 hours;
the day's sea rating still judges the 5 am–9 pm window, while the fish figure is
the mean of the 24 hours.

**Planned revision (v2).** The reference guide for this coast puts slack water
at the centre — enter about an hour before the turn, leave an hour after — and
treats peak flow as the hardest part of the cycle. The v1 tide term above
(moving water = feeding) is therefore slated to be replaced by a slack-centred phase
factor, with spring/neap and flood/ebb guidance. The design is in
[`PLAN.md` §11](PLAN.md). Until it ships, the live numbers are the v1 model.

### Fish guide

`/species.html` is a separate page with 26 species and groups: common octopus,
seabreams, sea basses, meagre, conger, moray, cuttlefish, mullets, turbot, sole,
bluefish, leerfish, amberjack, barracuda, bonito, tuna, groupers, dentex,
triggerfish, hake and spiny lobster. Each sheet gives:

- the English, French, scientific and Darija names;
- the minimum legal size (order no. 1154-88 as amended), protected/regulated
  status, and the cautions that go with it;
- a 12-month strip: best months, approximate spawning months, closures;
- depth, coast, habitat, best conditions and how to approach the species;
- a freely licensed photograph with author, licence and Commons link.

The legal sizes come from the order; the biology is from the reference site,
FishBase/SeaLifeBase and IUCN, not from measurements taken on the Moroccan coast.
Spawning months vary between the Mediterranean, the Atlantic and the Sahara and
are shown as indications. Photos are not hotlinked: they are downloaded under
their CC/PD licences and attributed on each sheet.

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
