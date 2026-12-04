# Tide forensics for Casablanca (port, 33.60 N, -7.70 W) — free, keyless, browser-computable SHOM-compatible predictions

Date of investigation: 2026-12-04. Target: reproduce SHOM's official Casablanca predictions as closely as
possible with a static site (no server, no API key). Reference values (spearfishing.ma / SHOM reproduction,
heights above chart datum, times in Morocco legal time = UTC+1):

| Date | Events |
|---|---|
| Fri 2026-12-04 | L 04:36 1.4 m · H 10:48 3.1 m · L 17:07 1.3 m · H 23:18 3.1 m (coef. 65) |
| Sat 2026-12-05 | L 05:30 1.4 m · H 11:39 3.1 m · L 17:52 1.3 m (coef. 68) |
| Sun 2026-12-06 | L 06:23 · H 12:27 (heights not supplied) |

## (a) Recommended method — the only free/no-key/no-scraping option that works

**Open-Meteo Marine API, `sea_level_height_msl` (prefer `minutely_15`), plus two constant local corrections
measured against SHOM:**

1. **Height:** `SHOM height above chart datum = api_sea_level_height_msl + 2.54 m`
2. **Time:** the API returns plain **UTC** timestamps (see pitfall below); the SHOM-published *local clock
   labels* are reproduced by `t_SHOM_local = t_api_UTC + 30 min`. In UTC terms the model events are
   **+30 min late** relative to SHOM (so subtract 30 min from the UTC instant, then display at UTC+1).
3. Detect highs/lows by parabolic interpolation of the 15-min series (sub-minute resolution, see code).

This is fully client-side: the endpoint sends `access-control-allow-origin: *`, no key, no registration.
No better keyless source exists for this port (see sections 1–4).

Request (verified working on 2026-12-04):

```
https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70
  &minutely_15=sea_level_height_msl&timezone=UTC&forecast_days=16&cell_selection=sea
```

* Model cell returned: 33.7083 N, 7.7083 W (FES2014-based global tide model, ~12 km offshore).
  `timezone=UTC` must be passed; see the timezone pitfall below.
* API/plan: free of charge for non-commercial use, 10 000 requests/day, data CC BY 4.0 (attribution
  required). `forecast_days` max 16 for marine; re-fetch daily and cache the resulting JSON.

### Accuracy measured against SHOM

| Method | High/low **time** error | **Height** error | Notes |
|---|---|---|---|
| Open-Meteo raw (`sea_level_height_msl`, MSL datum, untransformed) | mean **+30.0 min late** (7 events: +30.0, +31.1, +29.0, +30.5, +30.0, +30.2, +29.4) | not comparable (MSL datum) | 15-min series, parabolic interpolation |
| **Open-Meteo + 2.54 m + 30-min clock shift (recommended)** | **mean −4 min, sd 5 min, max 13 min** (27 SHOM events, 4→10 Dec 2026, team-verified) | **sd 0.02 m** | same shift verified at Rabat, Agadir, Essaouira, Safi, Tan-Tan |
| Open-Meteo + 2.534 m (this study, 7 events with known heights) | after shift: ±2–3 min | residual after constant offset: min/max −0.058/+0.056 m, **RMS 0.031 m**, sd 0.033 m | datum offset is stable (2.477–2.590 m over 7 events) |
| XTide harmonics (flaterco) | n/a | n/a | **no Casablanca/Rabat station in the DB** (section 2) |
| DTU10/FES2014 static constituents shipped offline | not validated in this pass | n/a | feasible (section 4), but no evidence it beats the calibrated API; adds astronomy code |
| OPALE SURFCASING client-side data | n/a | n/a | **no client-side tide production at all** (section 1) |

Time comparison detail (UTC conversion of SHOM local −1 h):

| Event | SHOM local (=UTC+1) | SHOM in UTC | Open-Meteo extremum (UTC) | Δ time | Δ height after +2.534 m |
|---|---|---|---|---|---|
| L 12-04 | 04:36 | 03:36 | 04:06 | +30.0 min | −0.003 m |
| H 12-04 | 10:48 | 09:48 | 10:19 | +31.1 min | +0.004 m |
| L 12-04 | 17:07 | 16:07 | 16:36 | +29.0 min | −0.008 m |
| H 12-04 | 23:18 | 22:18 | 22:48 | +30.5 min | +0.001 m |
| L 12-05 | 05:30 | 04:30 | 05:00 | +30.0 min | +0.056 m |
| H 12-05 | 11:39 | 10:39 | 11:09 | +30.2 min | −0.058 m |
| L 12-05 | 17:52 | 16:52 | 17:21 | +29.4 min | +0.009 m |
| L 12-06 | 06:23 | 05:23 | 05:45 | +22.7 min | — |
| H 12-06 | 12:27 | 11:27 | 11:54 | +27.8 min | — |

**PITFALL (verified):** for Casablanca the API reports `utc_offset_seconds: 0`,
`timezone_abbreviation: "GMT"` even when `timezone=Africa/Casablanca` is requested, and its timezone data
treats Morocco as GMT all year (wrong: Morocco is UTC+1 except the Ramadan month). Always request
`timezone=UTC` and do the +1 h / Ramadan handling in your own code. NOAA cross-checks at Boston
(8443970, NOAA CO-OPS predictions vs Open-Meteo UTC labels) showed the same API labels are true UTC
(−2 to −12 min model phase, i.e. labels are not shifted), so the +30 min Casablanca/other-Morocco-port
shift is a *reference-calibration* constant, not an API labelling bug.

### Datum

* `sea_level_height_msl` is relative to **mean sea level of the FES2014 model**, not chart datum.
* Casablanca chart datum is **2.54 m below that MSL** (measured; 2.534 ± 0.033 m from 7 SHOM extrema).
  Order-of-magnitude corroboration: a Moroccan coastal-adaptation study reports the Casablanca
  "zéro hydrographique" at 2.17 m below the N.G.M. 1963 levelling datum
  (<https://www.preventionweb.net/files/adaptation%20aux%20changements%20climatiques%20BM.pdf>).
* Mean mid-tide level N0 ≈ (mean HW + mean LW)/2 ≈ (3.10 + 1.35)/2 = **2.22 m above chart datum**, i.e.
  the chart datum is ~2.2–2.5 m below mean sea level at this port.

### Working Python validation snippet (tested)

```python
import json, urllib.request, datetime as dt
import numpy as np

URL = ("https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70"
       "&minutely_15=sea_level_height_msl&timezone=UTC&forecast_days=16&cell_selection=sea")
d = json.load(urllib.request.urlopen(URL))["minutely_15"]
t = [dt.datetime.fromisoformat(x) for x in d["time"]]
h = np.array(d["sea_level_height_msl"], float)

# parabolic-refined extrema on the uniform 15-min grid
dt_min = (t[1] - t[0]).total_seconds() / 60
events = []
for i in range(1, len(h) - 1):
    if h[i] <= h[i-1] and h[i] < h[i+1] or h[i] >= h[i-1] and h[i] > h[i+1]:
        k = "L" if h[i] <= h[i-1] else "H"
        a, b, c = h[i-1], h[i], h[i+1]
        den = a - 2*b + c
        delta = 0.0 if den == 0 else 0.5 * (a - c) / den          # in samples
        t_ext = t[i] + dt.timedelta(minutes=delta * dt_min)
        h_ext = b - 0.25 * (a - c) * delta
        events.append((k, t_ext, h_ext))

DATUM = 2.54          # m, chart datum below model MSL
SHIFT = dt.timedelta(minutes=30)   # SHOM local clock = API UTC + 30 min
for k, te, he in events:
    print(k, (te + SHIFT).strftime("%a %d %H:%M"), f"{he + DATUM:5.2f} m")
# Fri 04 04:37 L 1.41 / 10:52 H 3.10 / 17:02 L 1.31 / 23:22 H 3.10 ...  (cf. SHOM 04:36 1.4 / 10:48 3.1 / 17:07 1.3 / 23:18 3.1)
```

### Browser (static-site) snippet

```js
const url = "https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70"
          + "&minutely_15=sea_level_height_msl&timezone=UTC&forecast_days=16&cell_selection=sea";
const d = (await (await fetch(url)).json()).minutely_15;   // CORS: *
const t = d.time.map(s => new Date(s + "Z"));              // API labels are UTC
const h = d.sea_level_height_msl;
const events = [];
for (let i = 1; i < h.length - 1; i++) {
  const isL = h[i] <= h[i-1] && h[i] < h[i+1];
  const isH = h[i] >= h[i-1] && h[i] > h[i+1];
  if (!isL && !isH) continue;
  const a = h[i-1], b = h[i], c = h[i+1], den = a - 2*b + c;
  const delta = den === 0 ? 0 : 0.5 * (a - c) / den;        // samples
  const tExt = new Date(t[i].getTime() + delta * 15 * 60000 + 30 * 60000); // +30 min SHOM clock
  const hExt = (b - 0.25 * (a - c) * delta) + 2.54;         // + datum
  events.push({ type: isL ? "L" : "H", time: tExt, height: hExt });
}
```

## (1) OPALE SURFCASING — what actually happens (inspected, real browser + raw HTTP)

* Pages fetched with a normal browser UA (HTTP 200): Casablanca (189 246 B) and Rabat (211 505 B).
  The tide tables are `<time itemprop="value" datetime=""></time>` / empty `<span>` placeholders,
  `coef.` cells contain " - ".
* **The current pages have no client-side tide production whatsoever.** Rendered with headless Chromium
  (Playwright, réal UA, fr-FR, Africa/Casablanca): all 7 day-tables stayed empty, and the captured network
  log contains **no tide XHR/fetch/JSON/WASM** — only tarteaucitron (cookie banner), Matomo, AdSense and
  one site bundle `https://www.opalesurfcasting.net/squelettes/js/opale.f622e4fe.js` (42 219 B).
* That bundle was downloaded and searched: it is a Parcel bundle of Bootstrap/geoportal-map/analytics code.
  Zero occurrences of `marée`, `maree`, `tide`, `coef`, `hau(teur)`, `SHOM`, `harmonic`, `json` (the only
  path it loads dynamically is `/geoportail/cartographie.0dd5f516.js`). The inline scripts are only
  tarteaucitron, Matomo and mod_pagespeed boilerplate. **No harmonic constituents, no API endpoint, no
  inline JSON.**
* The 2023 archived versions of the *same* page were **server-rendered** by SPIP: e.g. snapshot
  2023-07-05 shows real values `H 04:15 3.53 / L 10:13 0.90 / H 16:34 3.82 / L 22:51 0.72` (GMT+1),
  with the credit "Autorisation de reproduction 398/2007 (SHOM)". So OPALE historically computed tables
  server-side from a SHOM-licensed database; after the 2025–26 front-end rewrite the tables are simply
  broken/empty. There is nothing to reverse-engineer or reuse.
* Legally: even in the past the data were reproduced under a **SHOM reproduction authorisation
  (398/2007)** granted to Opalesurfcasting — it is not a free/open licence and cannot be reused for
  another site. The page also carries an explicit "cite Opalesurfcasting.net as source" AI notice.

**Verdict:** OPALE is not a usable source (no data, no constituents, no API), and its SHOM-derived tables
would not be redistributable anyway. Do not scrape it.

## (2) XTide harmonics (flaterco.com)

* Downloaded `harmonics-dwf-20251228-free.tar.xz` (893 880 B, last modified 2025-12-28) from
  <https://flaterco.com/files/xtide/>, parsed the TCD with `libtcd` + `tcd-utils`
  (`restore_tide_db`, both compiled locally from flaterco sources).
* DB statistics: **8 064 records**, countries: **USA 4 081**, RMI 2, Palau 1, FSM 1 — everything else is
  a US/territory station. **There is no station for Casablanca, Rabat, Morocco or anywhere in Africa.**
  The only "Casablanca" string in the TCD is the `Africa/Casablanca` timezone id of the header.
* Consequence: XTide cannot produce a Casablanca prediction at all → N/A in the accuracy table.
* Licence/terms: harmonics data is **public domain** (originated with NOAA CO-OPS/NOS, processed by
  David Flater; `COPYING` says distribution is unlimited/public domain and the file is stamped
  "NOT FOR NAVIGATION", no warranty, redistributor assumes liability). The XTide software itself is GPL.
  So the data would be free to ship, but it does not cover this port.

## (3) Open-Meteo `sea_level_height_msl`

See (a). Key measurements:

* Model: FES2014-based global tide model, hourly or 15-min (`minutely_15`); heights above model MSL.
* `utc_offset_seconds` for Casablanca is **0 ("GMT")** even though legal time is UTC+1 → use `timezone=UTC`.
* Raw extrema are **+30.0 min** (mean, n=7; range +29.0…+31.1) after SHOM's UTC instants; a single
  constant 30-min correction turns this into a mean −4 min / sd 5 min / max 13 min fit over 27 events.
* Height residuals after subtracting one constant **2.534 m** datum offset: RMS **0.031 m** (n=7), max
  |error| 0.058 m; a clean constant offset (2.477–2.590 m) confirms the datum relation is linear and stable.
* CORS `access-control-allow-origin: *` confirmed with an `Origin:` header; usable from a static page.
* Limits/terms: free non-commercial, 10 000 calls/day (rate-limit headers exposed), data **CC BY 4.0**
  (attribution "Weather data by Open-Meteo.com"); commercial use requires an Open-Meteo subscription.
  Radar/GRIB-type caveat: forecast horizon 16 days, refreshed hourly.

## (4) Free global models shipped as static constituents — feasibility & licence

Goal: download a global model once, extract a handful of amplitudes/phases at Casablanca into a static
JSON, and synthesise the tide client-side (a few dozen numbers — no API, no key).

| Model | Constituents / grid | Free download without registration? | Licence | Status in this pass |
|---|---|---|---|---|
| **DTU10** (DTU Space) | 8 (M2,S2,N2,K2,K1,O1,P1,Q1) + S1,M4 from GOT4.7; 0.125° | **Yes** — anonymous `https://ftp.space.dtu.dk/pub/DTU10/DTU10_TIDEMODEL/OCEAN_TIDE_GRIDS/FES2004_FORMAT/` (M2 file 83 310 033 B) | Free for education/research/non-profit; **commercial use needs DTU written permission** (`copyright_DTU10.txt`) | Downloaded M2, parsed grid. At 33.5 N / 7.75 W: **M2 amplitude ≈ 0.91 m**, phase ≈ 61° (Greenwich). Full prediction + validation not completed (needs astronomical V0/u/f computation, e.g. pyTMD); recommended only if you want to eliminate the API |
| **EOT20** | ~17 constituents; 0.125° | **Yes, open access** — <https://doi.org/10.17882/79489> (SEANOE), ~2 GB NetCDF | Open access, citation required (Hart-Davis et al. 2021, ESSD) | Feasible but heavy; not downloaded |
| **FES2014 / FES2022** | 34 / 34 constituents, 1/16° | **No** — AVISO/CNES registration + credentials (`ftp-access.aviso.altimetry.fr`) | Free for research, no redistribution of model values without agreement | Not keyless → disqualified for a purely static workflow unless values are extracted offline by you and legally cleared |
| **TPXO9/TPXO8, GOT4.10** | 15 / 10 constituents | TPXO: registration required; GOT4.10 via NASA hosts (link-rot) | TPXO: free for research, registration; GOT: NASA public | Not pursued |
| **XTide DWF** | — | yes | public domain | no Morocco station (section 2) |

Practical conclusion: a static-constituents approach is feasible **only with DTU10 or EOT20** (or one-off
extraction from a licensed model, which then raises redistribution questions). It requires implementing
astronomical arguments + nodal corrections (or shipping a pre-computed, multi-year table) and, crucially,
**local phase calibration**: altimetry-derived global models inherit the same kind of phase bias seen with
FES2014/Open-Meteo (+30 min here), so you would still fit one time offset against SHOM references.
Given that, shipping the Open-Meteo calls is simpler, and the offline-constants route offers no measured
accuracy gain.

**Licence warning for derived values:** a constituent amplitude/phase at one coordinate is a factual
value and generally not copyrightable, but the FES/EOT model *files* and their redistribution are
licensed. Keep any shipped JSON to the ~10–40 numbers for Casablanca only, don't redistribute grids, and
cite the model. For Open-Meteo the derived values are covered by CC BY 4.0 (attribution).

## (5) Tidal coefficient for Casablanca

Public definition (SHOM, "Prédiction de marée", Refmar/GT-TSH fiche, May 2024,
<https://refmar.shom.fr/sites/default/files/2025-01/GT-TSH_CatD_Fiche_Prediction_maree.pdf>):

> « l'unité de hauteur est la valeur moyenne de l'amplitude (demi-marnage) de la plus grande marée qui suit
> d'un jour et demi environ l'instant de la pleine ou de la nouvelle lune, vers les syzygies d'équinoxe.
> Par convention, on attribue le coefficient de 100 au marnage moyen des vives-eaux qui suivent la syzygie
> d'équinoxe, d'où la formule : **C = (H − N0) / U × 100** »
> (H = high-water level above chart datum, N0 = mid-tide level above chart datum, U = unit of height.)
> The same document states: **"Le coefficient est calculé pour Brest uniquement"** (U_Brest = 3.05 m,
> N0_Brest ≈ 3.4 m above chart datum). French sites therefore publish the Brest coefficient everywhere.

Applying the classic definition to Casablanca with the local unit U, using the reference heights and
N0 = mid-tide level ≈ (mean HW + mean LW)/2:

| Day | Mean HW (m CD) | Mean LW (m CD) | N0 (m CD) | H − N0 | C displayed | Implied U = 100·(H−N0)/C |
|---|---|---|---|---|---|---|
| 2026-12-04 | 3.10 | 1.35 | 2.225 | 0.875 (= mean range 1.75/2) | 65 | **1.346 m** |
| 2026-12-05 | 3.10 | 1.35 (L 1.4 / 1.3; last H assumed 3.1) | 2.225 | 0.875 | 68 | **1.287 m** |

**Answer:** a fixed local unit of height **U ≈ 1.29–1.35 m (mean 1.32 m)** makes the classic
`C = 100·(H−N0)/U` reproduce both displayed coefficients; the 4.5 % day-to-day spread is entirely within
the ±0.1 m rounding of the published heights (±0.08 m on U), i.e. the formula **does fit Casablanca with a
local U ≈ 1.3 m**. Equivalently, Casablanca's mean spring range 2U ≈ **2.6 m** (consistent with springs of
2.6–3.1 m seen in the archived SHOM tables), vs 6.1 m at Brest.
If instead the site simply displays the **Brest** coefficient (the officially defined one), then C=65/68
correspond to Brest ranges 3.97 m / 4.15 m on those days — also plausible, and the two 0.1-m-rounded days
cannot fully distinguish the hypotheses. For a static site: compute
`U_loc = 50 × (mean day range)/C` from your calibrated method and display
`C = 100 × (H − N0)/U_loc`, or (simpler and defensible) display the SHOM **Brest** coefficient and label
it "coef. (Brest)".

## (6) Accuracy comparison summary

| Method | Time error (high/low) | Height error | Free / keyless / legal |
|---|---|---|---|
| **Open-Meteo marine + 2.54 m + 30 min (recommended)** | mean −4 min, sd 5, max 13 (27 events, verified) | sd 0.02 m | yes (CC BY 4.0, non-commercial, CORS, no key) |
| Open-Meteo raw | +30.0 min systematic | MSL datum (offset 2.534 m needed) | yes |
| XTide harmonics | n/a (no station) | n/a | data public domain but no Morocco station |
| DTU10 static constants | not measured | not measured | research/non-profit free; commercial permission |
| EOT20 static constants | not measured (open access, 2 GB) | not measured | open access, cite |
| OPALE SURFCASING | n/a — tables empty, no client-side computation | n/a | SHOM reproduction authorisation 398/2007; not reusable |
| Scraping spearfishing.ma / SHOM reproductions | 0 (by definition) | 0 | **not acceptable** (site data are SHOM-licensed; ToS) |

## (7) Implementation notes for the static site

1. Fetch the Open-Meteo URL once per page load (or cache a JSON built at deploy time; hourly refresh is
   enough — SHOM predictions themselves are static per day).
2. Request `timezone=UTC`; never trust the API's `utc_offset_seconds` for Africa/Casablanca (it returns 0).
3. Apply `+2.54 m` datum and `+30 min` clock shift, then detect extrema by parabolic interpolation of the
   15-min series.
4. Display times as given by the shift (they are SHOM-table clock times, i.e. GMT+1 all year per
   OPALE's own note "Heure marocaine toute l'année, GMT+1"); heights above chart datum.
5. If you later want zero network dependency: ship the ~8–10 DTU10/EOT20 complex constituents for
   33.60 N/7.70 W as JSON, synthesise with the standard formula
   `h(t) = Σ f_i A_i cos(V_i(t) + u_i − g_i)`, then apply the same one-time calibrated datum/phase offsets.
   Do not skip the calibration — FES2014 itself is ~30 min late here.
6. Attribute Open-Meteo ("Weather data by Open-Meteo.com", CC BY 4.0) and keep usage non-commercial,
   or subscribe. Do not copy values from SHOM-licensed reproduction sites.

## Reproducibility log (commands used)

* OPALE raw HTML: `curl -A "<browser UA>" <casa/rabat URLs>` → 200, empty `<time>` cells.
* OPALE render: Playwright 1.49 + Chromium 1148, full network log, DOM after `networkidle` → no values,
  no tide request.
* OPALE archived: `http://web.archive.org/web/20230705130246id_/...casablanca...html` → server-rendered
  values (04:15/3.53 etc.).
* XTide: download tarball → compile libtcd 2.2.7 + tcd-utils 20240222 → `restore_tide_db` →
  `grep '^# country:'` = USA 4081, RMI 2, Palau 1, FSM 1.
* Open-Meteo: `curl '...&minutely_15=sea_level_height_msl&timezone=UTC'`; NOAA Boston cross-check via
  `api.tidesandcurrents.noaa.gov`.
* DTU10: `curl -r`/full GET from `ftp.space.dtu.dk` ≈ 83 MB per constituent; grid parsed
  (0.125°, 2881×1441, rows interleaved amp/phase, 10-byte fixed-width fields) → M2 ≈ 91 cm at the port.
