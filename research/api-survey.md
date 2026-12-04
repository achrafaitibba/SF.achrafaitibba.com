# Free / keyless data sources for a static, browser-only "sea conditions in Casablanca" site

- Location tested: **33.60 N, -7.70 W** (Casablanca, Morocco).
- Survey date: **2026-12-04 (UTC)**. Tests run with `curl 8.18.0` from an Ubuntu VPS.
- Every CORS test used: `curl -D - -H "Origin: https://example.com" <url>`.
  CORS is judged on the presence of `access-control-allow-origin` (ACAO) on the actual GET response
  and on an `OPTIONS` preflight where relevant.
- All endpoints were called **without any API key or account**, unless stated otherwise.
- Requirement being evaluated: free, no key/signup, CORS-enabled for direct browser `fetch`,
  sane limits for personal use, usable from a static host.

---

## 0. Final recommendation (short version)

| Category | Recommended | Backup | Rejected |
|---|---|---|---|
| Waves / swell / period / SST / currents | **Open-Meteo Marine API** (keyless, ACAO `*`, best match = Météo-France MFWAM 0.08° at Casablanca) | NCEP GFS Wave via same Open-Meteo API (`models=ncep_gfswave016`) for secondary/tertiary swell | CMEMS (account + NetCDF), Stormglass/WorldTides/Meteomatics (keys), MET Norway Oceanforecast (Europe only) |
| Wind / weather | **Open-Meteo Forecast API** (`best_match`, or `ecmwf_ifs025`/`icon_global`) | **MET Norway Locationforecast 2.0** (keyless, ACAO `*`) and **Visual Crossing keyless anonymous** (no key, ACAO `*`) | WeatherAPI / OWM / Meteomatics (key + paid for marine) |
| Tides (high/low + heights) | **Open-Meteo Marine `sea_level_height_msl`** (keyless, ACAO `*`, SMOC model) — indicative only, with caveats | Precompute once offline from a licensed harmonic source, or use a paid key (WorldTides/Stormglass) | SHOM (key + no CORS), NOAA (US only), UKHO (key, UK only), XTide (no Casablanca station), FES/TPXO (registration), all "tide API" websites checked (no API) |
| Astronomy (sun, twilight, moon) | **Client-side JS**: `suncalc` (BSD, ~9 KB gz) or `astronomy-engine` (MIT, ~47 KB gz), no network | `sunrise-sunset.org` API v2 (keyless, ACAO `*`, attribution link required) / `sunrisesunset.io` (keyless, moon phase+illumination, link-back required) | **USNO API** (unreachable here: `api.usno.navy.mil` NXDOMAIN; `aa.usno.navy.mil` TCP timeout, CORS untestable) |

**Nothing in the "free keyless" space provides accurate official tide predictions for Casablanca.**
Open-Meteo is the only usable keyless/CORS tide *signal*; it matches the tide *amplitude* of public
tables but runs ~25–30 min early and is referenced to mean sea level, not chart datum (see §3.1).

---

# 1. MARINE — waves, swell, period, chop, SST, currents

## 1.1 Open-Meteo Marine API — RECOMMENDED

- **Endpoint:** `GET https://marine-api.open-meteo.com/v1/marine`
- **Key:** none (no signup). `apikey` only required for commercial use against
  `customer-api.open-meteo.com` (docs: *"Only required to commercial use … The server URL requires
  the prefix customer-"*).
- **Required params:** `latitude`, `longitude`. Everything else is optional.
- **Useful params:** `hourly=` (comma separated vars), `daily=`, `current=`, `timezone=auto`,
  `forecast_days` (API accepted 0–16; 17 → HTTP 400 *"Allowed range 0 to 16"*; docs table says 0–8,
  reality is 16), `past_days` (0–92), `cell_selection=sea|land|nearest` (default **sea**),
  `length_unit=metric|imperial`, `timeformat=unixtime`, `models=` (comma separated, response fields
  get `_<model>` suffixes).

**Variables → meaning (from `https://open-meteo.com/en/docs/marine-weather-api`):**

| API variable | Unit | Meaning / mapping |
|---|---|---|
| `wave_height` | m | Significant wave height (combined sea) |
| `wave_direction` | ° | Direction waves come **from** (0°=N, 90°=E) |
| `wave_period` | s | Mean period |
| `wave_peak_period` | s | Peak period |
| `wind_wave_height/_direction/_period/…peak_period` | m / ° / s | Locally generated **wind sea / chop** |
| `swell_wave_height/_direction/_period/…peak_period` | m / ° / s | Primary swell |
| `secondary_swell_wave_*` | m / ° / s | Secondary swell (not in every model) |
| `tertiary_swell_wave_*` | m / ° / s | Tertiary swell — **only NCEP GFS Wave models** (returned by `ncep_gfswave016/025`; `0` non-null for best_match/MFWAM) |
| `sea_surface_temperature` | °C | SST near surface |
| `ocean_current_velocity` | **km/h** (default metric; docs offer mph/m/s/knots) | Eulerian current including waves + tides |
| `ocean_current_direction` | ° | Direction current flows **towards** (0°=N, 90°=E) — note opposite convention to waves |
| `sea_level_height_msl` | m | Sea level including tides (see §3.1) |
| `invert_barometer_height` | m | Inverted-barometer component (already included in `sea_level_height_msl`) |
| Daily aggs | — | `wave_height_max`, `wave_direction_dominant`, `wave_period_max`, same for wind/swell waves |

**Models available (`&models=`), verified live at Casablanca on 2026-12-04.**
Docs data-source table: <https://open-meteo.com/en/docs/marine-weather-api#data-sources>.

| `models=` value | Label | Docs resolution / region | Grid point returned for 33.60/-7.70 | Variables that came back** non-null |
|---|---|---|---|---|
| `best_match` (default) | Best match — "MeteoFrance Wave & Currents" | blends MFWAM + SMOC | 33.7083, -7.7083 | waves, wind waves, swell, secondary swell, SST, currents, tide, inverted barometer |
| `meteofrance_wave` | Météo-France MFWAM | **0.08° (~8 km), global** | 33.7083, -7.7083 | waves + wind waves + swell + secondary swell |
| `meteofrance_currents` | Météo-France SMOC Currents, Tides | **0.08° (~8 km), global** | 33.6250, -7.7083 | **ocean_current_velocity/direction, SST, sea_level_height_msl** |
| `ecmwf_wam` | ECMWF WAM | **9 km, global** | 33.6380, -7.7047 | wave_height (+ period/direction) only |
| `ecmwf_wam025` | ECMWF WAM 0.25 | 0.25°, global | 33.75, -7.75 | wave_height + period/direction only |
| `gwam` | DWD GWAM | 0.25°, global | 33.75, -7.75 | waves + wind waves + swell |
| `ewam` | DWD EWAM | 0.05°, "only Europe" (domain reaches this Atlantic coast) | 33.60, -7.70 | waves + wind waves + swell |
| `ncep_gfswave025` | NCEP GFS Wave 0.25° | 0.25°, global | 33.75, -7.75 | waves + **secondary + tertiary** swell |
| `ncep_gfswave016` | NCEP GFS Wave 0.16° | 0.16°, 52.5°N–15°S | 33.6667, -7.6667 | waves + **secondary + tertiary** swell |
| `era5_ocean` | ERA5-Ocean | 0.5°, 1940→present, 5-day delay | 33.5, -8.0 | nothing for current forecast (historical only) |

**Answer to "which model supplies ocean_current_velocity / ocean_current_direction":**
the **`meteofrance_currents`** model (Météo-France **SMOC Currents, Tides**, 0.08° ≈ 8 km, hourly,
10-day forecast, available since Jan 2022, updated every 24 h). `best_match` includes it.
Verified by isolating the model: with `models=meteofrance_currents` the current/SST/tide fields were
100 % populated and all wave fields empty; with `models=meteofrance_wave` the reverse.

**Grid / coastal caveats (important):**
- Docs: *"Tides and ocean currents are computed at 0.08° (~8 km) resolution using numerical models.
  Accuracy at coastal areas is limited. This is not suitable for coastal navigation and does not
  replace your nautical almanac. Use with caution!"*
- The API snaps to the nearest model grid point: at 33.60/-7.70 the MFWAM/SMOC products return
  **33.7083 / -7.7083** — about 12 km offshore NW; ECMWF/GWAM 0.25° return 33.75/-7.75 (~19 km);
  ERA5 33.5/-8.0 (~30 km).
- `cell_selection`: default `sea` (offshore cell above). `cell_selection=land` at this coordinate
  returned 33.625/-7.708 and a slightly different wave height (1.42 m vs 1.46 m at 2026-12-04 00:00)
  — for a coastal site, keep the default `sea` and do not use `land`.
- Data availability: model run data from the docs table — MFWAM 10 days (from Oct 2021), SMOC
  currents/tides 10 days (from Jan 2022), ECMWF WAM up to 15 days, GFS Wave 16 days (API caps at 16).

**Live sample (Casablanca, 2026-12-04, best_match, UTC):**

```
06:00 wave=1.56m period=11.85s swell=1.46m windwave=0.02m sst=19.1C cur=0.2km/h
12:00 wave=1.60m period=11.75s swell=1.52m windwave=0.00m sst=19.1C cur=0.3km/h
18:00 wave=1.52m period=11.35s swell=1.32m windwave=0.00m sst=19.1C cur=0.2km/h
```

**CORS evidence (verified):**

```http
GET /v1/marine?latitude=33.60&longitude=-7.70&hourly=wave_height,...&timezone=auto
Origin: https://example.com
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
access-control-allow-origin: *
access-control-allow-methods: GET, POST, OPTIONS
access-control-expose-headers: x-ratelimit-cost, x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-reset, x-ratelimit-window, retry-after
X-RateLimit-Limit: 600.0
X-RateLimit-Window: 60
```

`OPTIONS` preflight → `HTTP/1.1 200 OK`, `access-control-allow-origin: *`,
`access-control-allow-methods: GET, POST, OPTIONS`, `access-control-max-age: 600`.

**Rate limits:** free tier per Open-Meteo terms = **<10,000 calls/day, 5,000/hour, 600/minute**
(see §5). Live headers confirm 600 per 60 s window.

**Licence / attribution:** CC BY 4.0 — credit Open-Meteo.com and the underlying provider
(Météo-France/ECMWF/NOAA/DWD), link the licence. Marine API page states
*"Free access for non-commercial use."*

**Verdict: RECOMMENDED** (the only keyless + CORS + global source with all the required variables).

## 1.2 Marine alternatives

| Source | Data | Key needed? | CORS (tested) | Free-tier limits | Licence / attribution | Verdict |
|---|---|---|---|---|---|---|
| **Copernicus Marine (CMEMS)** `data.marine.copernicus.eu` | Waves (WAVERYS), currents, SST, sea level; global, high quality | **Yes — free account** (register → login redirect observed) | **No CORS for data.** `my.cmems-du.eu/thredds/catalog.html` and `nrt.cmems-du.eu/...` → HTTP 200 but **no ACAO**; data itself needs auth | Free of charge; registration required | CMEMS licence: *"This Licence is granted free of charge… worldwide, non exclusive, royalty free, perpetual"*, credit "Copernicus Marine Environment Monitoring Service" required (<https://marine.copernicus.eu/node/421>) | **REJECTED for a static browser site** — NetCDF/Zarr + Python toolbox/authenticated FTP/SFTP/TDS, no JSON REST + CORS |
| **Stormglass** `api.stormglass.io` | Waves, swell, wind, currents, SST, tide extremes; global | **Yes** (403 `{"errors":{"key":"API key is invalid"}}`) | **Yes** — `access-control-allow-origin: https://example.com` (echoes Origin) | Free plan **€0/month = 10 requests/day**; €19 → 500/day; €49 → 5 000/day (<https://stormglass.io/pricing/>) | Commercial ToS, attribution per plan | **REJECTED (key; 10 req/day too small)** — viable paid backup |
| **WorldTides** `worldtides.info/api/v3` | **Tides only** (heights, extremes, datums) | **Yes** — no key → `HTTP 400 {"status":400,"error":"API key is invalid"}` | **Yes** — `access-control-allow-origin: *` | Every request requires a key. Credit model: 1 credit = 7-day high/low for one location; new accounts get trial credits (≈100 credits / 30 days per plugin docs), then paid from **$4.99/month** (<https://www.worldtides.info/developer>) | Commercial, per-plan credits | **REJECTED (key)** — viable paid tide backup |
| **Meteomatics** `api.meteomatics.com` | Weather + ocean/wave params; global | **Yes** — HTTP 401 `www-authenticate: Basic realm="Meteomatics API Login"`, *"No username or password provided."* | No ACAO on the 401 response (allow-methods/headers present, no `allow-origin`) | Paid; trial on request (pricing page) | Commercial | **REJECTED** |
| **Visual Crossing** `weather.visualcrossing.com` | Weather only (wind, temp, cloud…); **no waves/tides** | **No** for anonymous endpoint (HTTP 200 without key, needs gzip) | **Yes** — `access-control-allow-origin: *` | Keyless anonymous use, fair-use by IP; registered account 1,000 records/day (<https://www.visualcrossing.com/weather-api/>) | Free commercial use; attribution | **Not for marine**; good wind fallback (§2) |
| **WeatherAPI** `api.weatherapi.com` | Marine API: waves, swell, water temp, **tides** (7 days) | **Yes** — 401 `{"error":{"code":2006,"message":"API key is invalid."}}` | **Yes** — `access-control-allow-origin: *` | Free plan 100,000 calls/month **but "Marine with tides" only on Pro+ $25/month** (<https://www.weatherapi.com/pricing>) | Commercial, per plan | **REJECTED for free/keyless** |
| **OpenWeatherMap** `api.openweathermap.org` | No marine JSON API in free products; "Marine data: wave height, swell at 3-hour intervals… **Available through dedicated subscription plans**" (map layers) | **Yes** — 401 on weather endpoint | ACAO `*` on API host | One Call 1,000 calls/day free (separate subscription); marine is a paid add-on | Commercial | **REJECTED for marine** |
| **MET Norway Oceanforecast 2.0** `api.met.no/weatherapi/oceanforecast/2.0/complete` | Waves (Hs, direction, period, SST, currents) | No | **Yes** (`Access-Control-Allow-Origin: *`) but request failed coverage | Free, CC BY 4.0, ≤20 req/s | CC BY 4.0 | **REJECTED for Casablanca** — HTTP **422**: *"The location is outside the geographic area supported by the product… Oceanforecast is only available for Northern/Western Europe"* |
| **NOAA GFS Wave (NOMADS)** | Global waves | No | NOMADS serves GRIB/DODS, not browser-friendly JSON | US Government public domain | Public domain | Rejected directly; **already available cleanly via Open-Meteo `ncep_gfswave*`** |
| **MetOcean Solutions / MeteoGroup etc.** | Ocean model API | Yes | not testable | Paid/trial | Commercial | **REJECTED (no free keyless JSON API found)** |

Curl evidence for the key findings:

```http
# Stormglass (CORS enabled, key required)
HTTP/1.1 403 Forbidden
access-control-allow-origin: https://example.com
{"errors":{"key":"API key is invalid"}}

# WorldTides (CORS enabled, key required)
HTTP/2 400
access-control-allow-origin: *
{"status":400,"error":"API key is invalid"}

# MET Norway Oceanforecast (keyless + CORS, but no coverage)
GET https://api.met.no/weatherapi/oceanforecast/2.0/complete?lat=33.60&lon=-7.70
HTTP/1.1 422 Unprocessable Entity
The location is outside the geographic area supported by the product.
Oceanforecast is only available for Northern/Western Europe

# CMEMS THREDDS (public catalogue, NO CORS header)
HTTP/2 200
(no access-control-allow-origin header)
```

---

# 2. WIND / WEATHER

## 2.1 Open-Meteo Forecast API — RECOMMENDED

- **Endpoint:** `GET https://api.open-meteo.com/v1/forecast`
- **Key:** none for non-commercial use.
- **Vars used:** `wind_speed_10m`, `wind_gusts_10m`, `wind_direction_10m`, plus temperature,
  precipitation, weather_code, cloud_cover, visibility, relative_humidity_2m, etc.
- **Units:** default **km/h**; `wind_speed_unit=kmh|ms|mph|kn` changes both wind and gust units.
  Verified conversion for the same cell/hour:
  `6.5 km/h = 1.80 m/s = 4.0 mp/h = 3.5 kn` (response echoes `"wind_speed_10m":"km/h"|"m/s"|"mp/h"|"kn"`).
- **Gust handling:** gusts are a **separate variable** (`wind_gusts_10m`, same unit) — do not derive
  them from wind speed. They are not always available for every model (e.g. `jma_seamless` returned
  `null` for gusts at this point while wind speed existed), so always null-check per model/hour.
- **Limit:** 16 forecast days (17 → HTTP 400 *"Forecast days is invalid. Allowed range 0 to 16"*).
- **CORS:** `access-control-allow-origin: *` (verified, same headers as marine, `X-RateLimit-Limit: 600 / 60 s`).
- **Models tested at Casablanca 2026-12-04 06:00 UTC** (`&models=…&hourly=wind_speed_10m,wind_gusts_10m`):

| Model | Keyless | Covers Casablanca? | Returned grid point | wind / gust (km/h) |
|---|---|---|---|---|
| `best_match` (default) | yes | yes | 33.6021, -7.6657 | 6.2 / 11.2 |
| `ecmwf_ifs025` | yes | yes | 33.50, -7.75 | 7.2 / 13.0 |
| `ecmwf_ifs` (9 km) | yes | yes | — | available (ECMWF HRES) |
| `ecmwf_aifs025` | yes | yes | 33.50, -7.75 | wind/gust **null** (AIFS has no 10 m wind in this API) |
| `gfs_seamless` / `gfs_global` | yes | yes | 33.5633, -7.7344 | 4.7 / 4.0 |
| `icon_seamless` | yes | yes | 33.6021, -7.6657 | 6.2 / 11.2 |
| `icon_global` | yes | yes | 33.5436, -7.7632 | 6.9 / 11.5 |
| `meteofrance_seamless` | yes | yes | 33.60, -7.60 | 10.3 / 13.0 |
| `meteofrance_arpege_world` | yes | yes | 33.50, -7.75 | 9.5 / 12.2 |
| `meteofrance_arome_france` | yes | **NO** | — | **HTTP 400 "No data is available for this location"** (AROME France domain ends before Morocco) |
| `jma_seamless` | yes | yes | 33.50, -7.50 | 4.8 / null |
| `gem_seamless` | yes | yes | 33.4500, -7.6499 | 8.3 / 8.6 |
| `ukmo_seamless` | yes | yes | 33.6563, -7.5938 | 6.8 / 10.8 |

Docs: <https://open-meteo.com/en/docs> — "Best Match Model Selection": everywhere outside
Europe/NA/Japan *"Global models only"*; global backbone is ICON + GFS + ECMWF IFS; regional models
(e.g. AROME France 1.5 km) only inside their domains. So for Casablanca use `best_match` (global
backbone) or pin `ecmwf_ifs025`/`icon_global`.

**Verdict: RECOMMENDED** — keyless, CORS `*`, 16 days, gusts explicit, reliable global models.

## 2.2 Keyless wind/weather alternatives (verified)

| Source | Data | Key needed? | CORS | Free-tier limits | Licence | Verdict |
|---|---|---|---|---|---|---|
| **Visual Crossing** anonymous | 15-day forecast, current, history; wind/gust/temp/cloud… (no waves) | **No** for the "no API key" tier (GET returned 200 without key; must accept gzip) | **Yes** `access-control-allow-origin: *` | Keyless anonymous managed by client IP, "fair-use controls"; free commercial use; registered free account = 1,000 records/day (<https://www.visualcrossing.com/weather-api/>) | Free with attribution | **BACKUP (weather only)** — unique true no-signup weather API found |
| **MET Norway Locationforecast 2.0** `api.met.no/weatherapi/locationforecast/2.0/compact?lat=33.60&lon=-7.70` | Global 9-day forecast incl. wind speed/gust, temp, precip | No | **Yes** `Access-Control-Allow-Origin: *` (verified 200) | Free; **≤20 requests/second**; requires identifying **User-Agent**; truncate coordinates to 4 decimals (5+ decimals → 403); cache data; HTTPS only | **CC BY 4.0**, © MET Norway (<https://api.met.no/doc/TermsOfService>) | **BACKUP** — excellent free keyless weather; browser cannot set UA but UAs like Chrome's are accepted; tested 200 with browser UA |
| **wttr.in** `https://wttr.in/Casablanca?format=j1` | Weather JSON (aggregator of public models) | No | **Yes** `access-control-allow-origin: *` | Unofficial, no SLA/docs; don't hammer | Unclear/aggregated | **Not recommended** (unofficial) |
| **WeatherAPI / OpenWeatherMap / Meteomatics / Stormglass** | Wind/weather | **Yes** | CORS mostly `*` | See §1.2 | Commercial | Rejected (key) |
| **NOAA `api.weather.gov`** | Weather | No | Yes (NWS) | Free | US only — no coverage for Morocco | Rejected |

---

# 3. TIDES (high/low times + heights) — the hard one

## 3.1 Open-Meteo Marine `sea_level_height_msl` — RECOMMENDED (with caveats)

- **Endpoint / call (keyless, CORS `*`):**
  `https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70&hourly=sea_level_height_msl&timezone=UTC&forecast_days=16`
  (also `minutely_15=sea_level_height_msl`; `daily=` has no tide aggregation, derive extrema yourself).
- **Data source:** docs "Data Sources" table — **"MeteoFrance SMOC Currents, Tides"**,
  **🌍 global**, **0.08° (~8 km)**, hourly, 10-day forecast, data from **January 2022**, updated
  **every 24 hours**. It is the same model that contributes ocean currents (§1.1). Not FES2014,
  not a harmonic tide table — it is an ocean-model sea-level field that includes tides.
- **Available at Casablanca:** **yes** — returned 24/24 non-null hourly values, and 96/96
  non-null values for `minutely_15` (15-min steps; docs note 15-min tide data is native only in
  Central Europe/North America, elsewhere interpolated hourly).
- **Units/datum:** metres, **above global mean sea level (MSL)** — *not* chart datum. The docs state
  the reference is *"the global mean sea level, not the lowest astronomical tide"* and that
  *"Accuracy is limited in coastal areas—while it can be reasonably accurate near unobstructed
  coasts, it may be completely unreliable further inland. This data is not suitable for coastal
  navigation."*
- **Grid / coastal caveat:** grid point used at Casablanca is **33.7083, -7.7083** (~12 km offshore).

**Live values at Casablanca (UTC, 2026-12-04, 15-min data, extrema from 15-min series):**

| Kind | UTC time | Height (m, MSL) |
|---|---|---|
| LOW | 04:00–04:15 | -1.13 |
| HIGH | 10:15–10:30 | 0.56 |
| LOW | 16:30 | -1.23 |
| HIGH | 22:45–23:00 | 0.56 |

3-day range: min -1.26, max 0.68 → daily range on 4 Dec ≈ **1.69 m**.

**Cross-check against public Casablanca tide tables (fetched 2026-12-04):**

- `temperaturadelmar.es` (and `cabaigne.net`, same numbers) 4 Dec: low **05:35 / 1.04 m**,
  high **11:46 / 2.70 m**, low **18:06 / 0.92 m**; 5 Dec: high 00:17 / 2.69 m.
- `tide-forecast.com/locations/Casablanca-Morocco/tides/latest` 4 Dec: low 6:44 AM / 1.42 m,
  high 12:56 PM / 3.14 m. (Page claims "Tide Times are +01 (UTC+1)", but its own sunrise is shown as
  9:19 AM while the true sunrise is 07:19 UTC — its local-time rendering is ~+2 h, so its raw tide
  numbers must be treated cautiously.)
- **Amplitude:** table range 2.70–1.04 = **1.66 m** vs Open-Meteo 1.69 m → **~2 % agreement**.
- **Datum offset:** table heights − Open-Meteo heights ≈ **2.13–2.17 m** on every event. This is the
  MSL→chart-datum offset; Morocco's official nautical instructions (DHO "Instructions nautiques",
  GAN) state *"Marée semi-diurne. Niveau moyen : 2,07 m."* → consistent (~2.1 m).
- **Phase:** if the public tables' clock is UTC+1, their UTC times are low ≈04:35 / high ≈10:46;
  Open-Meteo is low ≈04:07 / high ≈10:22 → **~25–30 min earlier**. The exact sign/size depends on the
  sites' (ambiguous) local-time convention, so treat it as "tens of minutes", not seconds.
- **Conclusion:** useful *indicative* tide curve/shape from a keyless CORS API, but **do not present
  high/low times as official/navigation-grade**. For display, keep heights relative (e.g. "relative
  to mean sea level") or apply a documented ≈ +2.1 m chart-datum offset — do not mix datums.

**CORS evidence:** same as §1.1 — `HTTP/1.1 200`, `access-control-allow-origin: *`
(no separate host, same `marine-api.open-meteo.com`).

## 3.2 SHOM (France) tide prediction service (SPM) — REJECTED

- `GET https://services.data.shom.fr/spm/listHarbors` → **HTTP 200**, XML, **62977 bytes**,
  388 harbors — **free & unauthenticated**. It **contains Casablanca**:

```xml
<harbor cst="CASABLANCA" name="Casablanca" country="Maroc" defaultUT="0" additionalUT="0"
        isCoeffAvailable="0" isOfficial="1" hLegale="0" nota="0" />
```

- Predictions need a **subscription key embedded in the URL**:
  `/spm/votreClé/spm?harborName=…&functions=hlt|wl|wt&date=…&utc=…`. Verified:
  - `GET …/spm/0/spm?harborName=CASABLANCA&functions=hlt&date=2026-12-04&utc=0`
    → **HTTP 401** `<ExceptionReport><Exception exceptionCode="MissingParameter">Key does not exit</Exception></ExceptionReport>`
  - `GET …/spm/test/spm?…` → **HTTP 403** "Security Error".
  - Help PDF: <https://services.data.shom.fr/static/help/Aide-en-ligne_DATA-SHOM-EN.pdf> (82 pp.)
    documents the API and says predictions are ordered through `…/commande.zip`.
- **No CORS:** `listHarbors` GET and `OPTIONS` preflight return **no `access-control-allow-origin`**
  header at all → a browser on another origin cannot read even the free harbor list.
- `data.shom.fr` is a map viewer, no public tide JSON API.
- **Verdict: REJECTED** — paid subscription key + no CORS; cannot be called from a static site.

## 3.3 WorldTides — REJECTED (key required)

- `GET https://www.worldtides.info/api/v3?heights&lat=33.60&lon=-7.70&start=2026-12-04T00:00&length=86400`
  without key → **HTTP 400**, `{"status":400,"error":"API key is invalid"}`, CORS **`*`** (so it
  *would* work from a browser with a key).
- Docs (<https://www.worldtides.info/apidocs>): *"Every request requires an API key. You can create
  one by registering…"*. Billing is credit-based; **1 credit = 7-day high/low forecast for one
  location**, extra credits for heights/datums/stations.
- Free tier: not "250 free calls" — new accounts get a **small trial credit grant (≈100 credits /
  ~30 days)** then paid plans from **$4.99/month** (<https://www.worldtides.info/developer>).
- **Verdict: REJECTED for keyless**; workable paid tide source (global station harmonics incl.
  Casablanca region).

## 3.4 Stormglass tide extremes — REJECTED (key + 10 req/day)

- `GET https://api.stormglass.io/v2/tide/extremes/point?lat=33.60&lng=-7.70&start=…&end=…`
  without key → **HTTP 403**, `{"errors":{"key":"API key is invalid"}}`,
  CORS echoes Origin (`access-control-allow-origin: https://example.com`).
- Free plan: **€0 / 10 requests per day**; paid €19 (500/day), €49 (5 000/day), €129 (25 000/day)
  (<https://stormglass.io/pricing/>). Global tide extremes + marine weather.
- **Verdict: REJECTED** (key + far too few free requests).

## 3.5 WeatherAPI marine/tides — REJECTED for free tier

- `GET https://api.weatherapi.com/v1/marine.json?key=INVALID&q=33.6,-7.7&days=1`
  → **HTTP 401** `{"error":{"code":2006,"message":"API key is invalid."}}`, CORS `*`.
- Marine response includes a `tides` element (`tide_time`, `tide_height_mt`, `tide_type` high/low)
  but the pricing table puts **"Marine with tides" on Pro+ ($25/month, 5 M calls/month)**; the free
  plan (100,000 calls/month) does not list marine. <https://www.weatherapi.com/pricing>
- **Verdict: REJECTED** for free/keyless.

## 3.6 NOAA Tides & Currents — works but US only

- `GET https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=today&station=8443970&product=predictions&datum=MLLW&time_zone=GMT&units=metric&format=json&application=research`
  → **HTTP 200**, predictions JSON, CORS **`access-control-allow-origin: *`**, free, public domain.
- Coverage check: station list `…/mdapi/prod/webapi/stations.json?type=tidepredictions` →
  **0 matches for "Casablanca" and 0 for "Morocco"**. NOAA Tides & Currents covers US coasts and
  territories only.
- **Verdict: REJECTED for Morocco.**

## 3.7 UKHO Admiralty (UK Tidal API / TotalTide) — REJECTED

- `GET https://admiraltyapi.azure-api.net/uktidalapi/api/V1/Stations`
  → **HTTP 401**,
  `www-authenticate: AzureApiManagementKey realm="…/uktidalapi",name="Ocp-Apim-Subscription-Key",type="header"`,
  JSON *"Access denied due to missing subscription key."* — **no CORS header** in the 401 response.
- The free-tier API is the **UK** Tidal API (UK station list). World-port tide tables exist only in
  the paid Admiralty **TotalTide** product, not a free API.
- **Verdict: REJECTED** (key, subscription, UK-only API; no browser CORS).

## 3.8 XTide / flaterco harmonics — REJECTED (no Casablanca station)

- Harmonic data file: `https://flaterco.com/files/xtide/harmonics-dwf-20251228-free.tar.xz`
  → **HTTP 200**, 893,880 bytes; contains `harmonics-dwf-20251228-free.tcd`.
- XTide docs (<https://flaterco.com/xtide/harmonics.html>): the downloadable file
  *"contains all data for U.S. stations that were available from the NOS web site"*, and
  *"I no longer maintain data for stations outside the U.S."*
- Verified by scanning station names in the file: **no Casablanca / Rabat / Agadir / Tanger / Safi /
  Essaouira / Mohammedia / Kenitra / Dakhla** stations (only a `:Africa/Casablanca` timezone string).
- Data is NOAA-derived, marked **"NOT FOR NAVIGATION"**; TICON-4 constants are CC BY 4.0 but derived
  from GESLA-4 data with mixed licences.
- **Verdict: REJECTED** — no Moroccan station in the free harmonics, and it's a desktop binary format.

## 3.9 pyTMD + FES2014 / FES2022 / GOT4.10 / TPXO — offline precompute only

| Dataset | Free download without registration? | Licence / terms | Browser-callable? |
|---|---|---|---|
| **FES2014** | **No** — AVISO authenticated FTP/SFTP/TDS + registration form + licence agreement | "FES2014 Tide heights and currents are delivered for all purposes (scientific, commercial,…)" per AVISO licence agreement; registration required (<https://www.aviso.altimetry.fr/en/data/products/auxiliary-products/global-tide-fes.html>) | No (NetCDF, GB-scale) |
| **FES2022** | **No** — "available on the services authenticated FTP/SFTP and TDS…", registration + licence agreement; funded by CNES/LEGOS/CLS, "made freely available by AVISO" | AVISO licence | No |
| **TPXO9/TPXO10 atlas** | **No** — *"available for academic research and other non-commercial uses and require registration"*; commercial use separately licensed | Registration + non-commercial restriction (<https://www.tpxo.net/tpxo-products-and-registration>) | No |
| **GOT4.10** | GOT grids are distributed with pyTMD docs/NASA mirrors, but still NetCDF + build-time processing | Research-oriented | No |
| **pyTMD** (wrapper) | **Yes** — code only: <https://github.com/pyTMD/pyTMD>, **MIT licence** | MIT (code); model data licences above apply | No (Python; runs offline) |

- `https://ftp.legos.obs-mip.fr/…` (FES2022 raw server) did not resolve from this host; AVISO page
  above is the verified access route.
- **Verdict: usable only as a one-off offline precomputation** (`pyTMD` + licensed model → static
  table of Casablanca predictions embedded in the site). Not an API; registration/licence needed.

## 3.10 Morocco's own authorities — no public API found

| Body | Finding |
|---|---|
| **DHO — Direction de l'Hydrographie et de l'Océanographie (Marine Royale)** `dhocmr.ma` | Is Morocco's national hydrographic service (publisher of "Instructions nautiques" GAN). Domain resolves (196.61.236.150) but **TCP connection times out** from this host (`curl` 25 s timeout, also via HTTPS); no API endpoint found. Its public GAN PDFs contain tide notes, e.g. *"Marée semi-diurne. Niveau moyen : 2,07 m."* (e.g. `http://www.dhocmr.ma/sites/default/files/2022-10/GAN%2009-21%20.pdf`). **No public tide API.** |
| **DMM — Direction de la Marine Marchande / Ministère du Transport** `transport.gov.ma`, `mtpnet.gov.ma` | Connection refused/timeout from this host; no tide prediction service/API surfaced. |
| **ANP — Agence Nationale des Ports** `anp.org.ma` | Site reachable (HTTP 200) but is port-authority information; **no tide/sea-state API**. |
| **"AL JAZR" tide software** (Moroccan, commercial) | Calculates tides for Casablanca/Agadir/Rabat/Tanger/Safi/Essaouira etc. — **desktop software, not an API** (cited in a Moroccan marine-sector brochure). |

**Verdict:** no free, public, machine-readable tide data from Morocco; a site must rely on global models
(Open-Meteo) or licensed international data.

## 3.11 "Tide API" websites — tested; mostly fake/nonexistent or no API

| Candidate | Test result (2026-12-04) | Verdict |
|---|---|---|
| `tide-forecast.com` | Site HTML works, but `GET /api` → **301**, `api.tide-forecast.com` → **403 nginx**. No API docs/keys at all. Also data-time inconsistency: states "Tide Times are +01" while printing sunrise 9:19 AM (true 7:19 UTC). | **No public API** (scraping only — not allowed/reliable) |
| `tideschart.com` | `tideschart.com/api/` and `/Morocco/Casablanca/` → **HTTP 403 Cloudflare "Just a moment…"**; `api.tideschart.com` → **DNS NXDOMAIN**. | **No public/free API** |
| `tidesatlas.com` | Domain serves a normal HTML site (HTTP 200); `api.tidesatlas.com` → **NXDOMAIN**. | **No API** |
| `tidecheck.com` | Real service: npm client `tidecheck` v1.0.0 (MIT), requires `apiKey: "tc_live_…"`; site behind Cloudflare (**403 challenge**) so no free-tier details verifiable. `api.tidecheck.com`/`tidecheck.io` → **NXDOMAIN**. | **Key required** — not free/keyless |
| `tidesapi.com` | `api.tidesapi.com` → NXDOMAIN; `tidesapi.com` connection timeout. | **Fake/nonexistent** |
| `api.tidely.com` | **HTTP 404** (no API surface). | **Not an API** |
| `maree.info` | Small HTML tide site (HTTP 200); `/api` → **HTTP 404**. | **No API** |
| `tide-forecast.org`, `tidecheck.io` | DNS NXDOMAIN. | **Fake/nonexistent** |

There is also no documented public API at `tideschart`, `tidesatlas`, `tide-forecast` — the
frequently-suggested "tide API" names either don't resolve, only serve Cloudflare challenge pages, or
are keyed services. **Treat any list claiming a free no-key API for those sites as hallucinated.**

## 3.12 Tide conclusion

1. **Ship:** Open-Meteo `sea_level_height_msl` (keyless, CORS `*`, global) as an indicative tide curve;
   derive high/low by scanning hourly/15-min values; document datum = MSL, not chart datum; consider
   presenting the curve/next-event direction rather than exact "official" times.
2. **If exact times matter:** one-off offline computation (SHOM/WorldTides/public harmonic constants)
   and embed a static table, or accept a paid API key (WorldTides/Stormglass). There is **no** free,
   keyless, CORS tide-prediction API for Casablanca other than Open-Meteo.

---

# 4. ASTRONOMY — sunrise, sunset, civil twilight, daylight, moon

## 4.1 USNO API — effectively unusable/rejected

- Old host `api.usno.navy.mil` → **DNS NXDOMAIN globally** (checked via Google DNS-over-HTTPS:
  `{"Status":3,…}` for `api.usno.navy.mil`).
- `aa.usno.navy.mil` → resolves via public DNS (**140.19.33.121**) but from this VPS:
  - normal `curl` → `Could not resolve host` (local resolver fails),
  - `curl --resolve aa.usno.navy.mil:443:140.19.33.121` → **TCP connection timeout after 25 s**,
  - `web_fetch` of the endpoint → *"fetch failed"*.
- Therefore **CORS cannot be verified** and the API is **not reachable/reliable** for this project.
  (Third-party API directories still list it as "live", but we could not get any HTTP response.)
- **Verdict: REJECTED** — use a JS library instead.

## 4.2 Keyless astronomy APIs (verified)

| Source | Data | Key | CORS | Free limits | Licence/attribution | Verdict |
|---|---|---|---|---|---|---|
| **sunrise-sunset.org API v2** `https://api.sunrise-sunset.org/v2?lat=33.60&lng=-7.70&date=2026-12-04` | sunrise, sunset, solar noon, **civil/nautical/astronomical twilight**, `dawn`/`dusk` (=civil), `first_light`/`last_light` (=astronomical), golden/blue hour, solar position, day_length, local tz | **No key/signup** | **`access-control-allow-origin: *`** | Free; rate/usage limits stated on site; 366-day range in one request; attribution required | Must display visible link to sunrise-sunset.org | **BACKUP API (great)** — note `first_light` = astronomical twilight, civil twilight is `civil_twilight_begin`/`dawn` |
| **sunrisesunset.io** `https://api.sunrisesunset.io/json?lat=33.60&lng=-7.70&date=2026-12-04&timezone=Africa/Casablanca` | Same sun times + **moonrise/moonset, `moon_illumination` (18.71 %), `moon_phase` ("Waning Crescent")**, day_length, golden hour; up to 365 days/request | **No key/signup** | **`access-control-allow-origin: *`** | Free; "GET only, CORS enabled"; required link back to sunrisesunset.io | link back required | **BACKUP API (best single-call moon data)** |
| **MET Norway Sunrise 3.0** `https://api.met.no/weatherapi/sunrise/3.0/sun?lat=33.60&lon=-7.70&date=2026-12-04&offset=%2B01:00` | sunrise/sunset/solar noon/midnight azimuths | No | **Yes** (`Access-Control-Allow-Origin: *`) | Free, ≤20 req/s, UA/attribution | CC BY 4.0, © MET Norway | Works, but less data than the two above (no civil twilight/moon) → **optional backup** |
| **USNO** | — | — | untestable | — | public domain (claimed) | **REJECTED** (unreachable) |
| **farmsense moon API** | — | — | — | — | — | **Dead** (`api.farmsense.net` NXDOMAIN) |

Live Casablanca output (2026-12-04): sunrise **07:19:31 UTC**, sunset **17:22:19 UTC**,
civil twilight 06:52:13 → 17:49:38, astronomical twilight 05:51:13 → 18:50:38, day length 36,168 s.
All three APIs agree; suncalc and astronomy-engine reproduce them to within seconds (§4.3).

## 4.3 Client-side libraries (no network) — RECOMMENDED for a static site

| Library | Version | Licence | Browser size (measured) | Capabilities | Accuracy at Casablanca vs API reference |
|---|---|---|---|---|---|
| **suncalc** (mourner) | 2.1.4 | **BSD-2-Clause** (`LICENSE` in package) | `index.js` 25,284 B raw / 9,054 B gzip (old 1.9.0 minified bundle ≈ 9 KB raw); npm unpacked 60 KB | sun position, sunrise/sunset/dawn/dusk/nautical/astronomical, golden hour, moon position/illumination | **≈ exact**: sunrise 07:19:31.4, sunset 17:22:19.1, civil dawn 06:52:13.0 (within 0–3 s of reference) |
| **astronomy-engine** (cosinekitty) | 2.1.19 | **MIT** | `astronomy.browser.min.js` 116,424 B raw / **46,695 B gzip**; full `astronomy.js` 421,280 B | high-precision sun/moon/planets, rise/set search, civil twilight via `SearchAltitude(-6°)`, `MoonPhase`, `Illumination` | **≈ exact**: sunrise 07:19:29.4 (−2 s), sunset 17:22:18.2, civil dawn 06:52:12.2; moon illum 18.74 % vs 18.71 % |
| **suncalc3** (hypnos3) | 2.0.5 | **BSD** (LICENSE) | `suncalc.js` 48,328 B raw / 10,163 B gzip | sun phases (sunriseStart/End, dawn/dusk, nautical, astronomical), moon phase **names/emoji**, illumination | ~**+85 s** later than reference for sunrise/civil dawn (sunriseStart 07:20:55, civilDawn 06:53:38); moon fraction consistent (22.7–22.8 % at midnight) |

Moon at 2026-12-04 12:00 UTC: suncalc fraction **18.71 %**; astronomy-engine illumination **18.74 %**;
sunrisesunset.io reports **18.71 % / "Waning Crescent"** — all consistent.

**Recommendation:** compute sun/moon in the browser with **suncalc** (smallest) or **astronomy-engine**
(most precise, and has twilight by explicit altitude); map `getMoonIllumination().phase` (0–1) to the
8 phase names yourself, or use **suncalc3** if you want built-in phase names/emoji. Only fall back to
an API (sunrise-sunset.org / sunrisesunset.io) if you prefer no bundled JS.

## 4.4 Timezone caveat (Morocco, December 2026)

Sources disagree about Casablanca's UTC offset on 2026-12-04:

- System `tzdata` package **2026f**, Node 24 ICU (`Intl`), Open-Meteo, sunrise-sunset.org v2 and
  sunrisesunset.io all report **UTC+0** (`WET`/"GMT", e.g. sunrise-sunset.org `"utc_offset":"+00:00"`,
  `"tzid":"Africa/Casablanca"`; `zdump` shows a transition to +00 on 2026-09-20).
- MET Norway and tide-forecast.com display **UTC+1** (`+01:00`) for the same date.

Do **not** hard-code `+01:00`. Store all times as UTC and format with
`Intl.DateTimeFormat(..., { timeZone: "Africa/Casablanca" })` in the browser; this follows the
viewer's tzdata. This matters for tide/“first light” display.

---

# 5. OPEN-METEO LICENSING, ATTRIBUTION, RATE LIMITS

Sources: <https://open-meteo.com/en/terms>, <https://open-meteo.com/en/pricing>,
<https://open-meteo.com/en/docs>, <https://open-meteo.com/en/docs/marine-weather-api>.

**Free / non-commercial tier (no API key):**

- *"Less than 10'000 API calls per day, 5'000 per hour and 600 per minute."*
  (<https://open-meteo.com/en/terms>)
- *"You may only use the free API services for non-commercial purposes."*
- *"You accept to the CC-BY 4.0 licence"*.
- Non-commercial per their terms = *"Private or non-profit websites or apps that do not have
  subscriptions or advertising"*, personal home automation, public research, educational content;
  voluntary donations/tip jar allowed. **Commercial =** *"Websites or apps that have subscriptions or
  display advertisements"*, commercial products/promotional activities, undisclosed research at
  commercial entities. (Quote: <https://open-meteo.com/en/terms>)
- *"Rate limits are applied by IP addresses and application."*

**Free tier table on the pricing page (<https://open-meteo.com/en/pricing>):**

| | Free / Open-Access | API Standard | API Professional | API Enterprise |
|---|---|---|---|---|
| Commercial use | ❌ | ✅ | ✅ | ✅ |
| Minutely limit | ⚠ 600 calls/min | ✅ unlimited | ✅ unlimited | ✅ unlimited |
| Hourly limit | ⚠ 5,000 calls/hour | ✅ unlimited | ✅ unlimited | ✅ unlimited |
| Daily limit | ⚠ 10,000 calls/day | ✅ unlimited | ✅ unlimited | ✅ unlimited |
| Monthly limit | ⚠ 300,000 calls/month | 1 M calls/month | 5 M calls/month | >50 M calls/month |

- *"The free API is for non-commercial use, rate-limited to 10,000 calls/day, and carries no uptime
  guarantee. The customer API runs on dedicated servers, has no daily rate limit, and includes a
  commercial use licence."*

**Is a commercial key required?** Yes, for commercial use: a subscription gives an API key and the
dedicated endpoint **`customer-api.open-meteo.com`**; requests add `&apikey=…`; syntax otherwise
identical (<https://open-meteo.com/en/pricing>). The docs' `apikey` parameter text: *"Only required to
commercial use to access reserved API resources for customers. The server URL requires the prefix
customer-"* (<https://open-meteo.com/en/docs/marine-weather-api>).

**Attribution:** Open-Meteo data is **CC BY 4.0**; attribution is mandatory —
*"Attribution 4.0 International (CC BY 4.0). This licence mandates giving appropriate credit and
indicating any modifications made to the data."* The server code is AGPLv3; weather data CC BY 4.0.
In practice: a visible credit "Weather data by Open-Meteo.com (CC BY 4.0)" with a link, and credit the
underlying providers where shown (Météo-France, ECMWF, DWD, NOAA). The Marine docs page carries a
"Usage licence" selector: Non-Commercial / Commercial / Self-Hosted; it states *"Free access for
non-commercial use."*

**Observed headers (live):** `X-RateLimit-Limit: 600.0`, `X-RateLimit-Window: 60`,
`X-RateLimit-Cost`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` — consistent with the 600/min rule;
the 10k/day and 5k/hour limits come from the terms/pricing pages.

---

# 6. Consolidated CORS evidence (raw header lines)

| Endpoint | Request | Status | CORS header / note |
|---|---|---|---|
| `marine-api.open-meteo.com/v1/marine` | GET + Origin | `HTTP/1.1 200 OK` | `access-control-allow-origin: *`; preflight 200, `access-control-allow-methods: GET, POST, OPTIONS` |
| `api.open-meteo.com/v1/forecast` | GET + Origin | `HTTP/1.1 200 OK` | `access-control-allow-origin: *` |
| `api.met.no/weatherapi/locationforecast/2.0/compact` | GET + Origin | `HTTP/1.1 200 OK` | `Access-Control-Allow-Origin: *` |
| `api.met.no/weatherapi/sunrise/3.0/sun` | GET + Origin | `HTTP/1.1 200 OK` | `Access-Control-Allow-Origin: *` |
| `api.sunrise-sunset.org/v2` | GET + Origin | `HTTP/2 200` | `access-control-allow-origin: *` |
| `api.sunrisesunset.io/json` | GET + Origin | `HTTP/2 200` | `access-control-allow-origin: *` |
| `weather.visualcrossing.com/.../timeline/33.6,-7.7` | GET, no key, gzip | `HTTP/2 200` | `access-control-allow-origin: *` |
| `wttr.in` | GET + Origin | `HTTP/2 200` | `access-control-allow-origin: *` |
| `www.worldtides.info/api/v3` | GET, no key | `HTTP/2 400` | `access-control-allow-origin: *`; `{"error":"API key is invalid"}` |
| `api.stormglass.io/v2/tide/extremes/point` | GET, no key | `HTTP/1.1 403` | `access-control-allow-origin: https://example.com`; key invalid |
| `api.weatherapi.com/v1/marine.json` | GET, bad key | `HTTP/2 401` | `access-control-allow-origin: *` |
| `api.openweathermap.org/data/2.5/weather` | GET, bad key | `HTTP/1.1 401` | `Access-Control-Allow-Origin: *` |
| `api.tidesandcurrents.noaa.gov/api/prod/datagetter` | GET + Origin | `HTTP/2 200` | `access-control-allow-origin: *` (but US-only coverage) |
| `admiraltyapi.azure-api.net/uktidalapi/api/V1/Stations` | GET, no key | `HTTP/2 401` | **no ACAO**; `www-authenticate: AzureApiManagementKey name="Ocp-Apim-Subscription-Key"` |
| `services.data.shom.fr/spm/listHarbors` | GET/OPTIONS + Origin | `HTTP/1.1 200` | **no ACAO at all**; predictions 401 "Key does not exit" / 403 Security Error |
| `my.cmems-du.eu/thredds/catalog.html` | GET + Origin | `HTTP/2 200` | **no ACAO**; data requires account |
| `api.meteomatics.com/...` | GET, no auth | `HTTP/1.1 401` | no ACAO; `www-authenticate: Basic realm="Meteomatics API Login"` |
| `aa.usno.navy.mil/api/...` | GET | **no response** | DNS fails locally; TCP timeout via resolved IP 140.19.33.121 |
| `api.tideschart.com`, `api.tidesatlas.com`, `api.tidesapi.com`, `api.tidecheck.com`, `tidecheck.io` | GET | **NXDOMAIN** | fake/nonexistent |
| `tideschart.com/api/`, `tidecheck.com/` | GET | `HTTP 403` | Cloudflare challenge ("Just a moment…"), no API |

---

# 7. False / weak leads (do not use)

1. **"Free no-key tide APIs" at tide-forecast.com / tideschart.com / tidesatlas.com / tidecheck.io /
   tidesapi.com / tidecheck** — **none exists as claimed**. `api.*` subdomains are NXDOMAIN or
   Cloudflare challenge pages; those sites are HTML tide tables (some keyed API for tidecheck only).
2. **USNO API** — `api.usno.navy.mil` is NXDOMAIN globally; `aa.usno.navy.mil` unreachable from this
   environment (TCP timeout), so it cannot be used or CORS-verified. Use JS libraries.
3. **farmsense moon API** — DNS NXDOMAIN (dead).
4. **SHOM tide predictions** — free harbor list is real (and includes Casablanca), but predictions
   require a paid key embedded in the URL and there is no CORS; unusable from a browser.
5. **NOAA/UKHO** — real but wrong coverage for Morocco (NOAA: US only; UKHO free API: UK only).
6. **XTide free harmonics** — real data but no Casablanca station in the current free file.
7. **"MET Norway Oceanforecast"** — keyless and CORS, but returns **422 outside Northern/Western
   Europe**, i.e. not at Casablanca.
8. **WeatherAPI marine "free"** — 100k free calls/month does not include marine with tides; that's
   Pro+ ($25/mo).
9. **OpenWeatherMap marine** — no free marine JSON API; only paid map layers/subscriptions.
10. **Copernicus Marine** — high-quality and free-of-charge, but account + authenticated
    FTP/SFTP/TDS/NetCDF and no CORS; not a static-browser data source.

---

# 8. Suggested site architecture (from this survey)

- **One vendor for wind+marine:** Open-Meteo only — `api.open-meteo.com/v1/forecast` (wind/gust,
  16 days) + `marine-api.open-meteo.com/v1/marine` (waves/swell/period/chop/SST/currents/tide,
  16 days) → 2 CORS-enabled keyless requests per refresh.
- **Client cache:** request once per hour (or per few hours), store in `localStorage`; the free limit
  (10k/day, 600/min) is far above personal-site needs.
- **Attribution:** visible "Weather & marine data by Open-Meteo.com (CC BY 4.0; models: Météo-France,
  ECMWF, DWD, NOAA)" link. No key, no signup, static hosting works.
- **Tides:** render as "tide trend / next high-low (indicative)" from `sea_level_height_msl` 15-min
  values; label as model-derived and not for navigation. Consider precomputing a static tide table
  offline if official times are a hard requirement.
- **Astronomy:** bundle `suncalc` (~9 KB gz, BSD) or `astronomy-engine` (~47 KB gz, MIT); no network,
  no CORS, sub-minute accuracy; format with `Intl` in `Africa/Casablanca`.

---

## Appendix A — exact calls used for the key evidence

```bash
# Open-Meteo marine (all vars, Casablanca)
curl -D - -H "Origin: https://example.com" \
 'https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70&hourly=wave_height,wave_direction,wave_period,wind_wave_height,wind_wave_direction,wind_wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,ocean_current_velocity,ocean_current_direction,sea_surface_temperature&timezone=auto&forecast_days=2'
# → HTTP/1.1 200 OK ; access-control-allow-origin: * ; X-RateLimit-Limit: 600.0

# Model isolation (proves currents/SST/tide come from meteofrance_currents)
curl 'https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70&hourly=ocean_current_velocity,ocean_current_direction,sea_surface_temperature,sea_level_height_msl&models=meteofrance_currents&forecast_days=1'
curl 'https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70&hourly=ocean_current_velocity,sea_level_height_msl&models=meteofrance_wave&forecast_days=1'

# Open-Meteo wind models + unit conversion
curl 'https://api.open-meteo.com/v1/forecast?latitude=33.60&longitude=-7.70&hourly=wind_speed_10m,wind_gusts_10m&models=ecmwf_ifs025&forecast_days=1&wind_speed_unit=kn'
curl 'https://api.open-meteo.com/v1/forecast?latitude=33.60&longitude=-7.70&hourly=wind_speed_10m&models=meteofrance_arome_france&forecast_days=1'
# → {"error":true,"reason":"No data is available for this location"}

# Tide model (15-min extrema) and public table cross-check
curl 'https://marine-api.open-meteo.com/v1/marine?latitude=33.60&longitude=-7.70&minutely_15=sea_level_height_msl&timezone=UTC&forecast_days=2'
curl -A 'Mozilla/5.0' 'https://www.temperaturadelmar.es/africa/marruecos/casablanca/tides.html'
curl -A 'Mozilla/5.0' 'https://www.tide-forecast.com/locations/Casablanca-Morocco/tides/latest'

# SHOM free harbor list + keyed prediction
curl -D - 'https://services.data.shom.fr/spm/listHarbors'
curl -D - 'https://services.data.shom.fr/spm/0/spm?harborName=CASABLANCA&functions=hlt&date=2026-12-04&utc=0'
# → HTTP/1.1 401 Unauthorized ; <ExceptionReport>…Key does not exit…

# WorldTides / Stormglass / UKHO without keys
curl -D - 'https://www.worldtides.info/api/v3?heights&lat=33.60&lon=-7.70&start=2026-12-04T00:00&length=86400'
curl -D - 'https://api.stormglass.io/v2/tide/extremes/point?lat=33.60&lng=-7.70&start=2026-12-04T00:00:00Z&end=2026-12-05T00:00:00Z'
curl -D - 'https://admiraltyapi.azure-api.net/uktidalapi/api/V1/Stations'

# NOAA coverage check
curl 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions' | grep -ci casablanca   # 0

# Astronomy APIs
curl -D - 'https://api.sunrise-sunset.org/v2?lat=33.60&lng=-7.70&date=2026-12-04'
curl -D - 'https://api.sunrisesunset.io/json?lat=33.60&lng=-7.70&date=2026-12-04&timezone=Africa/Casablanca'
curl -D - 'https://api.met.no/weatherapi/sunrise/3.0/sun?lat=33.60&lon=-7.70&date=2026-12-04&offset=%2B01:00'

# USNO reachability
getent hosts aa.usno.navy.mil; curl -m 25 --resolve 'aa.usno.navy.mil:443:140.19.33.121' 'https://aa.usno.navy.mil/api/rstt/oneday?date=2026-12-04&coords=33.60,-7.70&tz=0'
```

## Appendix B — why the tide cross-check is "indicative only"

The public Casablanca tables disagree between themselves by up to ~1 h if their local-time convention
is interpreted literally (temperaturadelmar/cabaigne show 05:35/11:46; tide-forecast shows 06:44/12:56
while labelling +01 but rendering its own sunrise +2 h). After normalising to UTC, Open-Meteo sits
roughly 25–30 min earlier than the consensus table, with ~2 % amplitude agreement and a well-defined
~2.1 m datum offset (MSL vs chart datum). That is consistent with an 8 km ocean-model tide field plus
a 12 km offshore grid point, and with Open-Meteo's own warning that coastal tide accuracy is limited.
**Do not label derived high/low times as official; if an exact tide table is required, obtain it from
SHOM/WorldTides/local authority under a proper licence.**
