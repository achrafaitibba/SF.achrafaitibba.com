# Review brief: build a better hourly fish-activity model for spearfishing in Morocco

You are a marine scientist / fisheries biologist / spearfishing forecaster. I want a
rigorous review and, if you can improve it, a replacement formula for an hourly
fish-activity index used by a static spearfishing forecast for the **Moroccan coast**.
Read this whole brief before answering. Focus on **spearfishing** (apnea, reef and
pelagic hunting, visibility and current), not on recreational rod-and-line angling.

## 1. Product context

- A static React/TypeScript site (no backend, no API key, no server) shows sea
  conditions, tides, and an hourly 1–5 "fish activity" column for **51 spots**
  along the Moroccan Atlantic and Mediterranean coast, 7 days ahead, all 24 hours.
- The sea-state rating is weather-only (worst of wave, wind, chop, current bands)
  and is already calibrated against the reference site. The fish index is separate
  and is supposed to answer: *when are fish most likely to be active and huntable?*
- Spearfishing in Morocco is a **daylight activity** (sunrise–sunset). There are
  minimum legal sizes (decision 3083.09 of 2009, BO 5822 of 2010, amending order
  1154-88), protected species (e.g. dusky
  grouper, brown meagre), and reported closures (grouper July–August; octopus
  biological rest periods; berried lobsters never taken). The model must not
  encourage illegal or unsafe behaviour.
- The site's reference for local practice is
  [spearfishing.ma](https://spearfishing.ma/en/), whose tide guide says: *no universal
  good tide; aim for slack water; get in about an hour before the slack and out an
  hour after; flood usually clears the open coast while ebb can dirty
  lagoons/estuaries; neaps are easier than springs; the swell picks the day, the
  tide picks the hour; the Mediterranean tide is negligible except near Gibraltar.*

## 2. Data available (all free, keyless, client-side)

Per spot and per hour, for 7 days (51 spots):

| Variable | Resolution | Source / note |
|---|---|---|
| Swell height, period, direction | hourly | Open-Meteo Marine (Météo-France MFWAM), ~5 km |
| Wind-wave height ("chop") | hourly | same model |
| Total significant wave height | hourly | same model |
| Sea-surface temperature | hourly | Météo-France SMOC, ~8 km |
| Ocean current velocity, direction | hourly | SMOC; current speed in km/h |
| Wind speed, direction, gusts | hourly | Open-Meteo Forecast (DWD ICON) |
| Air temperature, precipitation | hourly | same |
| Sea-level height above MSL | **15 min** | Open-Meteo Marine (`minutely_15`) |
| Tide height above chart datum | 15 min derived | per-spot datum offset, amplitude scale, time shift |
| High/low water times and heights | event | refined by 3-point parabola |
| Daily tidal range, French coefficient | daily | \(C = 100 \times range / unit\), calibrated per port (±3) |
| Solar altitude, sunrise, sunset, civil twilight | computed | solar position in browser |
| Moon illumination, phase, lunar RA/Dec, transit, anti-transit, moonrise, moonset | computed | truncated Meeus lunar theory, verified against published times |
| Spot latitude, longitude, coast, tide regime | static | 51 spots |

Available/possible with small additions (free, keyless): surface pressure, cloud
cover, dew point, visibility, CAPE; historical past days for marine; river
discharge (not keyless); chlorophyll (Copernicus/NASA, often keyed); bathymetry
(GEBCO, free but heavy); species ranges (OBIS/GBIF, free).

**Not available:** fish counts, catch per unit effort, sonar, measured water
clarity, local fishing pressure, substrate/bathymetry at dive scale, local
spearfishing logs, species-specific presence probability.

## 3. Current formula (v1, shipped)

For each hour \(t\):

```
day      = clamp((sunAlt + 2) / 12, 0, 1)
twilight = exp(-0.5 * ((sunAlt + 1.5) / 5)^2)
light    = clamp((0.15 + 0.35*day + 0.50*twilight) / 0.65, 0, 1)

flow     = clamp(|dh/dt| / (π/12.42 * coefficientUnit), 0, 1)   // m/h, central difference ±30 min

temp     = 0                      if sst <= 12
         = (sst - 12) / 6         if 12 < sst < 18
         = 1                      if 18 <= sst <= 26
         = 1 - (sst - 26) / 10    if 26 < sst < 31
         = 0.5                    otherwise

solunar  = max(
             exp(-0.5 * (hoursToLunarTransit / 0.8)^2),
             0.75 * exp(-0.5 * (hoursToMoonriseOrSet / 0.55)^2)
           )

raw      = 0.44*light + 0.28*flow + 0.18*temp + 0.10*solunar
level    = 5 if raw >= 0.80
         = 4 if raw >= 0.62
         = 3 if raw >= 0.44
         = 2 if raw >= 0.26
         = 1 otherwise
dayMean  = mean of the 24 hourly integer levels
```

Known weakness: the tide term peaks at **maximum flow** (mid-flood/mid-ebb),
whereas the reference site and spearfishing guides say **slack water and the first
~2 h of the new tide are the productive/diveable window**, and peak flow is the
hardest part of the cycle. The model therefore disagrees with the domain guidance
on the most actionable variable.

## 4. Current model (v3, shipped 2026-12-09)

```
// Light: normalised so the twilight peak is 1.00, full day ≈ 0.60–0.66,
// night ≈ 0.17. day and twilight use solar altitude.
day     = smoothstep(sunAlt / 10)
twilight = exp(-0.5 * ((sunAlt + 2) / 4.5)^2)
light    = clamp((0.14 + 0.35*day + 0.68*twilight) / 0.82, 0, 1)

// Tide: 1 at slack, 0.40 at peak flow, actual adjacent events.
half  = (nextTideEvent - previousTideEvent) / 2
u     = min(1, |t - nearestTideEvent| / half)
phase = 1 - 0.60 * u^1.5

// Temperature: generic coastal curve.
temp = 0                if sst <= 10
     = (sst - 10) / 8   if 10 < sst < 18
     = 1                if 18 <= sst <= 26
     = 1 - 0.6*(sst-26)/4 if 26 < sst < 30
     = 0.40             otherwise

// Activity raw + daylight gate.
raw  = 0.45*light + 0.35*phase + 0.20*temp
gate = 0.25 + 0.75*smoothstep((sunAlt + 18) / 12)   // 0.25 deep night, 1 from -6°
level = map(raw * gate) with cuts 0.63 / 0.75 / 0.80 / 0.83

// Mediterranean: no tide term; renormalised weights.
raw_med = 0.69*light + 0.31*temp
```

A separate "hunt window" layer ranks daylight slack windows (high/low ±1 h) by
`0.55 × sea-state score + 0.45 × fish score`, with spring/neap and flood/ebb
modifiers. Spring/neap: coefficient ≥70 spring, 45–70 mid, <45 neap. Flood/ebb is
the sign of \(dh/dt\). Mediterranean spots neutralise the tide phase; Tangier blends
tide phase with the Gibraltar current.

## 5. Evidence already considered

- **Crepuscular feeding:** telemetry of *Sarpa salpa* shows maximum mobility at
  twilight; groupers are crepuscular/nocturnal; general diel feeding periodicity in
  coastal fish. Strong evidence for a dawn/dusk term.
- **Tide phase:** practitioner tables say slack water + first 2 h of flood/ebb are
  productive, peak flood/ebb is hardest; other angling sources say "most fish bite
  best on a moving tide", so the relationship is species- and site-dependent. The
  Moroccan reference site recommends slack water.
- **Spring/neap:** spring currents are reported ~20–30 % stronger; slack windows
  compress at springs (15–20 min) and lengthen at neaps (40–50 min). Our measured
  slack at Casablanca on a coefficient-82 day is 58–71 min (flow < 25 % of daily
  max), so the ±1 h hunt window is realistic there.
- **Temperature:** metabolism and appetite rise with temperature up to an optimum,
  then fall; species-specific. Moroccan coastal SST is roughly 16–26 °C.
- **Solunar:** traditional (Knight) major/minor periods. A 2023 study found popular
  solunar tables failed to predict trout CPUE; a 342k-muskie dataset found a ~5 %
  lunar-phase effect, partly confounded by angler effort. v3 removed it entirely
  rather than keeping a decorative weight. Is that the right call?
- **Swell history:** the reference says visibility is decided by the previous days'
  swell more than by the tide. We can add marine `past_days=2` and a swell-trend
  sentence; should this enter the fish index or remain a separate visibility cue?

## 6. Target species (functional groups)

- **Reef/struct:** white seabream, gilthead, black seabream, zebra seabream,
  two-banded seabream, striped seabream, common pandora, red porgy, common dentex,
  dusky and goldblotch groupers, grey triggerfish, scorpionfish, common octopus,
  spiny lobster, moray, conger.
- **Surf/ambush:** European seabass, spotted seabass, meagre, brown meagre,
  shi drum, Canary drum, bluefish, leerfish, barracuda.
- **Pelagic:** greater amberjack, Atlantic bonito, tuna (bluefin/yellowfin/bigeye).
- **Flatfish:** turbot, common sole.
- **Cephalopods:** common cuttlefish, common octopus.

These have very different habitat, depth, season and behaviour. A single index may
be too coarse; say so if you think it is.

## 7. Questions I need answered

1. **Verdict on v3.** What is scientifically defensible, what is not, and what
   would you remove or change first?
2. **The model.** Give a concrete replacement: variables, equations, weights or
   rules, thresholds, and units. If a single 1–5 index is the wrong abstraction,
   propose the right one (e.g. separate activity, diveability/catchability, and
   visibility, or a probability with uncertainty).
3. **Tide.** How should slack, early flood/ebb, peak flow, flood-vs-ebb and
   spring-vs-neap enter the model? Should we use the rate of change, the phase
   relative to high/low water, the current direction, or a combination? How should
   the Mediterranean and the Strait of Gibraltar be handled?
4. **Light and temperature.** Is the current light curve (solar altitude) the right
   shape? Is the 18–26 °C temperature plateau defensible for these species? What
   about cloud cover, which we now fetch but use only in the clarity note, not in the activity term?
5. **Interactions.** Which interactions matter most: tide × light, tide × swell,
   temperature × species, current × visibility? Give the terms and signs.
6. **The night gate and generic temperature curve.** Is a 0.25 night floor
   defensible for a visual daytime index? Is one 18–26 °C curve acceptable across
   reef, cold-bottom and warm-pelagic species, or do we need group curves?
7. **Better use of the data.** Which of the available variables are underused
   (wave period, swell direction, current direction, gust factor, pressure trend,
   SST gradient)? What would you add first, with a free/keyless source and endpoint?
8. **Calibration without catch data.** How would you fit/validate this? Literature
   meta-analysis, expert elicitation, proxy datasets (GBIF/OBIS/iNaturalist,
   Global Fishing Watch, trip reports), sensitivity analysis, leave-one-spot-out,
   Monte Carlo? Be concrete about sample sizes and what could actually be claimed.
9. **Species and season.** One model for all species, or functional-group
   weightings driven by the month and spot? How should spawning closures receive
   no-take handling? What should the app do with protected species (dusky grouper,
   brown meagre)?
10. **Uncertainty and UX.** How should a 1–5 index communicate confidence without
   overclaiming? Is a probability better? What is the minimum honest label?
11. **Implementation.** Pseudocode (TypeScript-like) for the final model, with
    constants and a parameter table, plus the validation tests to run.

## 8. Constraints

- Must run in TypeScript in the browser for 51 spots × 24 h × 7 days, deterministic,
  no ML training at runtime, no backend, no API key, no paid service.
- Constants and small lookup tables are fine; the formula must be explainable to a
  user and auditable in code.
- Must respect daylight-only spearfishing and protected/closed species.
- Must distinguish **model output** from **measurement**; no claims of measured fish
  abundance.
- Morocco-specific where possible; state when evidence is borrowed from elsewhere
  (Mediterranean Europe, Atlantic Portugal, etc.).

## 9. Deliverable format

Please answer with:

1. **Executive verdict** (what works, what does not, top 3 changes).
2. **Proposed model** — equations, variable table, parameter table with ranges and
   justification, and thresholds if you keep a 1–5 scale.
3. **Tide/hunt-window logic** — a separate section, with the exact rule you recommend.
4. **Data additions** — ranked, with free sources/endpoints, and what each buys.
5. **Calibration and validation plan** — concrete, feasible without a catch database.
6. **Uncertainty and UX** — how to present it honestly.
7. **Pseudocode** — drop-in TypeScript-like function.
8. **References** — DOIs/URLs, with a one-line note on the strength of each.
9. **What not to claim** — explicit red flags.

If the evidence does not support a quantitative improvement, say so plainly and
propose the most defensible simpler alternative. Do not invent Moroccan-specific
measurements; flag assumptions.

## 10. Key references to start from

- Vinson & Angradi (2014), *Muskie Lunacy*, PLOS ONE 9(5): e98046 — lunar cycle,
  ~5 % effect, angler-effort confounding.
- Quigley et al. (2023), *Popular solunar tables fail to predict fishing success*,
  SN Applied Sciences, doi:10.1007/s42452-023-05379-8.
- Jadot et al., diel activity of *Sarpa salpa* by ultrasonic telemetry (Corsica) —
  twilight mobility peaks.
- Studies of diel feeding periodicity in sparids, groupers and sea bass.
- Flood-tide feeding/aggregation literature (snapper, reef fish, plankton on flood
  tides).
- FishBase and SeaLifeBase species summaries; IUCN Red List assessments.
- Moroccan decision 3083.09 (2010), amending order 1154-88, for legal sizes; reference site
  [spearfishing.ma](https://spearfishing.ma/en/) for local practice.
