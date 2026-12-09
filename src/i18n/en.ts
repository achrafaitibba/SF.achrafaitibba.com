/**
 * English source dictionary. Every UI string lives here; French and Arabic
 * must provide the same keys (enforced by the `Record<TranslationKey, string>`
 * type on the other dictionaries).
 */
export const en = {
  // ---------- document metadata ----------
  'meta.homeTitle': '{spot} — sea conditions and tides',
  'meta.homeDescription':
    'Tide times, swell, wind, water temperature and the best spearfishing hours at {spot}, Morocco. Free forecast from open data, updated every 30 minutes.',
  'meta.speciesTitle': 'Fish of the Moroccan coast — species, seasons, legal sizes | Sea conditions',
  'meta.speciesDescription':
    'The fish of the Moroccan coast: English, French, Latin and Darija names, legal minimum sizes, depth, habitat, best months and how to hunt each species, Atlantic and Mediterranean.',

  // ---------- header ----------
  'header.brand': 'Sea conditions',
  'header.fishGuide': 'Fish guide',
  'header.forecast': 'Forecast',
  'header.fishOfMorocco': 'Fish of Morocco',
  'header.backToSea': 'Back to sea conditions',
  'header.sections': 'Sections',
  'header.language': 'Language',
  'header.live': 'Live',
  'header.offline': 'Offline copy',

  // ---------- loading / error ----------
  'status.loading': 'Loading the forecast…',
  'status.errorTitle': 'Could not load the forecast',
  'status.retry': 'Try again',

  // ---------- shared ----------
  'common.tideCurve': 'Tide curve',
  'common.today': 'Today',
  'common.day': 'Day',
  'common.chooseDay': 'Choose a day',
  'common.chooseDayHourly': 'Choose a day for the hourly table',
  'common.high': 'High',
  'common.low': 'Low',
  'common.tomorrow': 'Tomorrow:',
  'common.coef': 'coef.',
  'common.close': 'Close',
  'common.dash': '—',
  'unit.m': 'm',
  'unit.kmh': 'km/h',
  'unit.s': 's',
  'unit.c': '°C',
  'unit.min': 'min',
  'unit.h': 'h',
  'time.utc': 'UTC',
  'time.allTimesUtc': 'All times are UTC.',
  'time.utcNote':
    'All times are UTC — not Morocco local time. Morocco is UTC+1 (UTC+0 during Ramadan), and the page does not shift with local clock or summer-time changes.',

  // ---------- ranks ----------
  'rank.exc': 'Excellent',
  'rank.good': 'Good',
  'rank.fair': 'Fair',
  'rank.poor': 'Poor',
  'rankCode.exc': 'EXC',
  'rankCode.good': 'GOOD',
  'rankCode.fair': 'FAIR',
  'rankCode.poor': 'POOR',

  // ---------- visibility ----------
  'vis.clear': 'Clear',
  'vis.good': 'Good',
  'vis.moderate': 'Moderate',
  'vis.poor': 'Poor',
  'vis.veryPoor': 'Very poor',

  // ---------- tides ----------
  'tide.highWater': 'High water',
  'tide.lowWater': 'Low water',
  'tide.springLong': 'Spring tides — big range, strong currents',
  'tide.neapLong': 'Neap tides — smaller range, longer slack',
  'tide.midLong': 'Mid tides — moderate range',
  'tide.spring': 'Spring tides · strong currents',
  'tide.mid': 'Mid tides · moderate range',
  'tide.neap': 'Neap tides · longer slack',
  'tide.negligible': 'Tide negligible here',

  // ---------- verdict / hunt notes ----------
  'note.exc': 'Calm sea, almost no chop — the water should be clear.',
  'note.good': 'Workable. Prefer the spots that are sheltered from the wind.',
  'note.fair': 'The sea is building or the wind is steady — visibility is uncertain.',
  'note.poor': 'Not a day for the water. Stay ashore.',
  'note.extra.chop': 'Wind chop is digging up the bottom.',
  'note.extra.current': 'Strong current — expect a serious drift.',
  'verdict.exc': 'Yes — the sea is excellent: swell {swell}, wind {wind}.',
  'verdict.good': 'Yes — the sea is good: swell {swell}, wind {wind}.',
  'verdict.fair': 'Fair: you can go out carefully — swell {swell}, wind {wind}.',
  'verdict.poor': 'No — stay ashore: swell {swell}, wind {wind}.',
  'hunt.note.swellEasing': 'Swell easing — the water should clear.',
  'hunt.note.swellBuilding': 'Swell building — expect more turbidity.',
  'hunt.note.spring': 'Spring tides: shorter slack, stronger current.',
  'hunt.note.neap': 'Neap tides: longer slack, easier water.',
  'hunt.note.ebbTurbid': 'The ebb at this river/lagoon mouth can be turbid.',
  'hunt.note.floodClear': 'The flood pushes clearer ocean water in.',
  'hunt.note.fallback': 'No daylight slack window: the best daylight block is shown.',
  'hunt.note.mediterranean': 'Mediterranean tide is negligible: dawn/dusk and sea state decide.',
  'hunt.note.strait': 'The Strait current dominates here: slack is brief.',
  'hunt.note.allPoor': 'All daylight windows are rated Poor — stay ashore.',
  'hunt.note.noWindow': 'No workable daylight window today.',
  'hunt.note.rain': 'Rain may stir the shallows.',
  'hunt.note.overcast': 'Overcast: flat light, though the water is not necessarily clearer.',

  // ---------- now card ----------
  'now.rightNow': 'Right now',
  'now.visibility': 'Visibility',
  'now.visibilityRange': '≈ {min}–{max} m',
  'now.visibilityNote': 'estimated from chop and swell — never measured',
  'now.question': 'Is the sea good for fishing at {spot} today?',
  'now.bestDay': 'Best day this week: {date}.',
  'now.tidesTitle': 'Tides at {spot} today',
  'now.tideNote':
    'Heights above chart datum. Times and heights computed from an open numerical model, calibrated against the official tables for the port.',
  'now.tideIndicative':
    'On this coast the tide is only a few tens of centimetres — treat the times as indicative.',
  'metric.swell': 'Swell',
  'metric.chop': 'Chop',
  'metric.wind': 'Wind',
  'metric.current': 'Current',
  'metric.water': 'Water',
  'metric.tide': 'Tide',
  'metric.windWaves': 'wind waves',
  'metric.surface': 'surface',
  'metric.none': 'none',
  'metric.flow': 'flow',
  'metric.atTime': 'at {time}',

  // ---------- week ----------
  'week.title': 'The next seven days',
  'week.bestWindow': 'Best window: {date} — {swell} m swell, {wind} km/h wind.',
  'week.fishTitle': 'Mean fish activity, 1 to 5',
  'week.fish': 'fish {value}/5',
  'week.footnote':
    'Each day is judged on its worst moment between 5 am and 9 pm, not on its average. Bars share one scale: 0 to 3.0 m. The fish figure is a separate activity index (1–5), averaged over the 24 hours. Reliability drops sharply beyond three days.',

  // ---------- day at a glance ----------
  'glance.title': 'The day at a glance — {date}',
  'glance.desc':
    "Twenty-four hours in blocks of two. Swell, chop, wind and current show the block's highest value; period, water and tide the average. The header gives the block's verdict.",
  'glance.hour': 'Hour',
  'row.swell': 'Swell',
  'row.wind': 'Wind',
  'row.chop': 'Chop',
  'row.period': 'Period',
  'row.current': 'Current',
  'row.water': 'Water',
  'row.tide': 'Tide',

  // ---------- planning ----------
  'planning.title': 'Planning the session',
  'planning.desc': 'Tides, light and moon of the day, to pick the hour.',
  'planning.when': 'When to get in',
  'planning.noWindow': 'No workable window today',
  'planning.bestBlock': 'Best daylight block',
  'planning.slackAt': 'Slack at {time}',
  'planning.seaFish': '{rank} sea · fish {fish}/5',
  'planning.slackMinutes': '{n} min of slack',
  'planning.noWindowNote':
    'The sea is Poor through the daylight hours, or there is no usable daylight slack. Stay ashore.',
  'planning.flood': 'Flood after the turn',
  'planning.ebb': 'Ebb after the turn',
  'planning.coef': 'Coef. {value}',
  'planning.cloud': 'Cloud {pct}%',
  'planning.rain': 'Rain {mm} mm',
  'planning.tides': 'Tides',
  'planning.tideMeta': '{tide} · range {range} m',
  'planning.light': 'Light',
  'planning.firstLight': 'First light',
  'planning.sunrise': 'Sunrise',
  'planning.sunset': 'Sunset',
  'planning.daylight': 'Daylight',
  'planning.moon': 'Moon',
  'planning.phase': 'Phase',
  'planning.illumination': 'Illumination',
  'planning.air': 'Air',
  'planning.temperature': 'Temperature',
  'planning.tempRange': '{min} to {max} °C',
  'planning.duration': '{h} h {m}',

  // ---------- moon ----------
  'moon.newMoon': 'New moon',
  'moon.waxingCrescent': 'Waxing crescent',
  'moon.firstQuarter': 'First quarter',
  'moon.waxingGibbous': 'Waxing gibbous',
  'moon.fullMoon': 'Full moon',
  'moon.waningGibbous': 'Waning gibbous',
  'moon.lastQuarter': 'Last quarter',
  'moon.waningCrescent': 'Waning crescent',

  // ---------- hourly table ----------
  'hourly.title': 'Hour by hour',
  'hourly.desc':
    'All 24 hours — sea state, tide direction and fish activity. Night rows are outside the legal daylight window.',
  'hourly.fishActivity': 'Fish activity',
  'hourly.mean': '/ 5 · 24 h mean',
  'hourly.meanTitle': 'Mean fish activity over the 24 hours',
  'hourly.hoursInWindow': '{n} h in the window',
  'hourly.poorCount': '{n} poor',
  'hourly.noWindow': 'No workable daylight window today',
  'hourly.highlight': 'Highlight hunt window',
  'hourly.hour': 'Hour',
  'hourly.hourUtc': 'Hour (UTC)',
  'hourly.state': 'State',
  'hourly.fish': 'Fish',
  'hourly.fishRange': '1–5',
  'hourly.fishTitle': 'Fish activity: 1 = nothing moving, 5 = peak',
  'hourly.swell': 'Swell',
  'hourly.period': 'Period',
  'hourly.chop': 'Chop',
  'hourly.wind': 'Wind',
  'hourly.current': 'Current',
  'hourly.tide': 'Tide',
  'hourly.water': 'Water',
  'hourly.floodTitle': 'Flooding tide',
  'hourly.ebbTitle': 'Ebbing tide',
  'hourly.slackTitle': 'Slack water',
  'hourly.nightTitle': 'Outside legal daylight (sunrise–sunset)',
  'hourly.highlightNote':
    "Green rows are inside the day's best daylight slack window. Red rows are rated Poor. Night rows are outside the legal daylight window; they stay in the table for the full 24-hour picture.",
  'hourly.footnote':
    'Fish activity is a computed 1–5 index, not a count: light 45 %, slack-centred tide phase 35 %, water temperature 20 %. The Mediterranean spots drop the tide term. The day figure is the mean of the 24 hours. Dawn and dusk can peak just outside sunrise–sunset; those rows are marked night and are not a legal hunt window. Not a fish count and not a guarantee.',

  // ---------- tide curve ----------
  'curve.range': 'Range {range} m',
  'curve.rangeCoef': 'Range {range} m · coef. {coef}',
  'curve.aria': 'Tide curve for {date}',

  // ---------- how to read ----------
  'info.title': 'How to read these numbers',
  'info.term.swell': 'Swell',
  'info.text.swell':
    'Significant height of the ground swell: the average of the highest third of the waves. The biggest ones run well above it.',
  'info.term.period': 'Period',
  'info.text.period':
    'Seconds between two crests. A long period means clean, readable swell; a short one means a confused sea.',
  'info.term.chop': 'Chop',
  'info.text.chop':
    'The waves raised by the local wind. This is what stirs the bottom and destroys visibility — far more than the swell does.',
  'info.term.current': 'Current',
  'info.text.current':
    'Surface drift. Beyond roughly 1 km/h it becomes real work to hold a position, even on a flat sea.',
  'info.term.tide': 'Tide',
  'info.term.time': 'Times',
  'info.text.tide':
    'Height above chart datum, as in tide tables. Times and heights are computed from an open numerical model calibrated against the official predictions for the port of {spot}; treat them as indicative, not official.',
  'info.text.time':
    'Tide, sunrise, sunset and hunt-window times are UTC. Morocco runs UTC+1 (UTC+0 during Ramadan); the page stays on UTC so a future summer-time change cannot shift the forecast.',
  'info.term.visibility': 'Visibility',
  'info.text.visibility':
    'Never measured anywhere. The figure shown is inferred from chop, swell, wind and current with a simple published rule — judge it on the spot.',
  'info.term.fish': 'Fish activity',
  'info.text.fish':
    'A relative index from 1 (nothing moving) to 5 (peak feeding). It combines sun height (dawn and dusk peaks, 45 %), a slack-centred tide phase (35 %) and water temperature (20 %). The Mediterranean drops the tide term, where the tide is negligible. Deep-night values stay low but are not zeroed; the table marks rows outside the legal daylight window. Dawn and dusk can still peak just outside sunrise–sunset. It is not a count of fish.',
  'info.term.hunt': 'Hunt window',
  'info.text.hunt':
    'A daylight window around each high or low water, about an hour before and after the turn, narrowed at spring tides and lengthened at neaps. It blends the weather rating with the fish index. The “when to get in” card gives the best window of the day; it is guidance, not a guarantee.',

  // ---------- about data ----------
  'about.title': 'Where every number comes from',
  'about.lede': 'Nothing on this page is typed in by hand: the forecast is fetched live.',
  'about.liveHeading': 'Live data (Open-Meteo, no key)',
  'about.live1': 'Swell, chop, period, current, water temperature, sea level — Marine API.',
  'about.live2': 'Wind, gusts, air temperature, rain — Forecast API.',
  'about.live3':
    'Models: Météo-France MFWAM (waves), Météo-France SMOC (currents, tide, SST), DWD ICON (wind).',
  'about.dataBefore': 'Data by ',
  'about.dataAfter': ' (CC BY 4.0).',
  'about.computedHeading': 'Computed in your browser',
  'about.computed1': 'Tide heights and high/low water, from the 15-minute sea-level series.',
  'about.computed2': 'Sunrise, first light, sunset and day length from the solar position.',
  'about.computed3': 'Moon phase and illumination from the lunar age.',
  'about.computed4': 'Two-hour blocks, ratings and the best window.',
  'about.computed5':
    'Fish activity, a 1–5 index from sun height, slack-centred tide phase and water temperature.',
  'about.computed6':
    'Hunt windows around daylight high/low water, with spring/neap width and flood/ebb notes.',
  'about.computed7':
    'Swell trend from the last two days and a short clarity note; visibility remains a rule-of-thumb estimate.',
  'about.calibration': 'Calibration for {spot}',
  'about.calibrationText':
    'The tide model reports heights above mean sea level and runs slightly ahead of the official tables. Two constants per location correct that; they were fitted against the published high/low waters (4–12 events per port):',
  'about.chartDatum': 'Chart-datum offset',
  'about.timeCorrection': 'Time correction',
  'about.amplitudeScale': 'Amplitude scale',
  'about.coefUnit': 'Coefficient unit',
  'about.notPublished': 'not published here',
  'about.noteBefore': 'These are the only stored constants. The full list is in ',
  'about.noteBetween': ' and the fit quality in ',
  'about.noteAfter': '.',

  // ---------- footer ----------
  'footer.title': 'Sea conditions for {spot}.',
  'footer.dataBefore': 'Wave, wind, water and current data by ',
  'footer.dataAfter': ' (CC BY 4.0), from the Météo-France MFWAM / SMOC and DWD models.',
  'footer.disclaimer':
    'Sea conditions are a forecast, not a guarantee. Tides are computed from an open model and are not official predictions — never use this page for navigation. Fish activity is a computed index, not a measurement. Never dive alone.',
  'footer.guide': 'Fish guide — species, legal sizes and seasons',
  'footer.updated': 'Updated {date} UTC · forecasts refresh roughly every 30 minutes.',

  // ---------- spot picker ----------
  'picker.location': 'Location',
  'picker.choose': 'Choose a location',
  'picker.close': 'Close',
  'picker.search': 'Search for a location',
  'picker.noMatch': 'No location matches.',

  // ---------- coasts ----------
  'coast.Mediterranean': 'Mediterranean',
  'coast.North Atlantic': 'North Atlantic',
  'coast.Central Atlantic': 'Central Atlantic',
  'coast.South & Sahara': 'South & Sahara',
  'coast.Atlantic': 'Atlantic',

  // ---------- species status ----------
  'status.legal': 'Legal',
  'status.noMinimum': 'No minimum listed',
  'status.protected': 'Protected',
  'status.regulated': 'Regulated',
  'status.closedJulAug': 'Closed Jul–Aug',

  // ---------- species guide ----------
  'species.brandPage': 'Fish of Morocco',
  'species.heroEyebrow': 'Morocco · {n} species and groups',
  'species.title': 'The fish of the Moroccan coast',
  'species.lede':
    'What you may meet between the Strait and Dakhla: the names used on the quay and in Darija, the legal minimum, the depth and ground each fish holds, the months worth hunting and how to approach it.',
  'species.statSpecies': 'species and groups',
  'species.statSeas': 'seas — Atlantic and Mediterranean',
  'species.statMonths': 'months of season in every sheet',
  'species.warning':
    'The legal sizes are the 2010 official minima of decision 3083.09 of 29 December 2009 (BO 5822, 18 March 2010), which replaced the 1988 size table — not sensible sizes to shoot. Protected and regulated species are marked. This is not legal advice: the maritime fisheries delegation has the last word.',
  'species.warningLink': 'Official 2010 table',
  'species.explorerTitle': 'Browse the species',
  'species.searchSr': 'Search by name, Latin name or family',
  'species.searchPlaceholder': 'Search a name, Latin name or family…',
  'species.coastGroup': 'Coast',
  'species.bothCoasts': 'Both coasts',
  'species.family': 'Family',
  'species.allFamilies': 'All families',
  'species.month': 'Month',
  'species.allMonths': 'All months',
  'species.showing': 'Showing {shown} of {total} species',
  'species.empty': 'Nothing matches that. Try a shorter search, or clear the filters.',
  'species.readTitle': 'How to read a sheet',
  'species.legalTitle': 'Legal size',
  'species.legalText':
    'From decision 3083.09 of 29 December 2009 (BO 5822, 18 March 2010), which amended order no. 1154-88 and replaced its size table. It is a marketable size, set for the trade, and often still below the size at which the fish first spawns. The older 1988 figures (14 cm seabream, 15 cm gilthead, 12 cm dentex) still circulate in older guides and are lower. “No minimum listed” means the species is absent from the current table — a gap in the text, not permission.',
  'species.seasonTitle': 'Season',
  'species.seasonText':
    'The green months are when the species is worth targeting on the Moroccan coast; amber is its spawning period, when the fish is most vulnerable; red is a closure or a protected species. Spawning months differ between the Mediterranean, the Atlantic and the Sahara, so treat them as indications.',
  'species.depthTitle': 'Depth and ground',
  'species.depthText':
    'Depths are the working range for a spearo, not the species’ absolute limit. “Surge zone” means the white water where the swell breaks; “blue water” means open sea off the drop-off, where a boat and a float line are needed.',
  'species.notTitle': 'What this page is not',
  'species.notText':
    'Not a stock assessment and not a promise. The biology comes from published studies, mostly outside Morocco; the local seasons are practice, not measurements. Log your own water — it is the only data that knows your spot.',
  'species.namesTitle': 'Darija names, and where they belong',
  'species.namesIntro':
    'The names that cause the most confusion, with the species they actually describe. Usage changes from port to port — if your coast says it differently, that belongs in the sheet.',
  'species.sourcesBefore': 'Names and sizes were checked against the ',
  'species.sourcesTable': 'official 2010 size table (BO 5822)',
  'species.sourcesMiddle': ' and the ',
  'species.sourcesBook': 'El Mounjid fisheries book (p. 260)',
  'species.sourcesAfterBook': '; the ',
  'species.sourcesThesis': 'Jabal Moussa artisanal-fishery thesis',
  'species.sourcesAfter':
    ' is included for regional context. Where sources disagree, the 2010 table wins for size and the local name is kept with a note.',
  'species.footerTitle': 'Fish guide for the Moroccan coast.',
  'species.footerText':
    'Legal sizes from decision 3083.09 (2010), which amended order no. 1154-88. Biology and seasons are indications, not measurements.',
  'species.footerPhotos':
    'Photographs come from Wikimedia Commons and iNaturalist under the licence stated on each sheet, with the author credited. Fish data sources are linked on every sheet.',
  'species.footerLink': 'Sea conditions and the spearfishing forecast',
  'species.footerDisclaimer':
    'Never dive alone · Check the regulations with your delegation before you get in.',
  'species.cardMin': 'Min.',
  'species.cardDepth': 'Depth',
  'species.cardMore': 'Full sheet →',
  'species.noPhoto': 'No photo',
  'species.closeSheet': 'Close species sheet',
  'species.photosGroup': 'Photos of this species',
  'species.showPhoto': 'Show photo {i} of {n}',
  'species.photoCredit': 'Photo {i} of {n}:',
  'species.year': 'The year',
  'species.legendBest': 'Best months',
  'species.legendSpawn': 'Spawning — handle with care',
  'species.legendClosed': 'Closed or protected',
  'species.where': 'Where they hold',
  'species.bestConditions': 'Best conditions',
  'species.approach': 'How to approach',
  'species.identification': 'Telling it apart',
  'species.beforeShoot': 'Before you shoot',
  'species.names': 'Names',
  'species.english': 'English',
  'species.french': 'French',
  'species.darija': 'Darija',
  'species.sources': 'Sources',
  'species.minimum': 'Minimum',
  'species.depthBadge': 'Depth',
  'species.coastBadge': 'Coast',
  'species.iucn': 'IUCN',
  'species.monthBest': 'best',
  'species.monthSpawn': 'spawning',
  'species.monthClosed': 'closed',
  'species.monthNotPeak': 'not a peak month',
  'species.noSeason': 'No season data',
  'species.namesGuideTitle': 'Darija names, and where they belong',
  'species.namesGuideIntro':
    'The names that cause the most confusion, with the species they actually describe. Usage changes from port to port — if your coast says it differently, that belongs in the sheet.',
  'species.guide1Target': 'Grey triggerfish',
  'species.guide1Note':
    'The “wolf” name belongs to the triggerfish, not the seabass or the bluefish.',
  'species.guide2Target': 'Goldblotch grouper',
  'species.guide2Note':
    'Badiho is the Darija name; badèche is the French name used by divers.',
  'species.guide3Target': 'Leerfish',
  'species.guide3Note': 'Also liche and balomette; the fast silver runner of the surf.',
  'species.guide4Target': 'Zebra seabream',
  'species.guide4Note':
    'The broad-striped sar of deep walls, not the white seabream.',
  'species.guide5Target': 'Common pandora',
  'species.guide5Note': 'The slim red pageot of sand and seagrass edges.',
  'species.guide6Target': 'Red porgy',
  'species.guide6Note':
    'Regional usage varies: some ports use chama for the pandora and some for the porgy.',
  'species.guide7Target': 'Shi drum (and the other drums)',
  'species.guide7Note':
    'المعزة covers several drums: shi drum, Canary drum and brown meagre (the book also lists fusca drum). This opens the shi drum; the other two have their own sheets.',
  'species.guide8Target': 'Brown meagre',
  'species.guide8Note':
    'The 2010 official table uses القرب for meagre (Argyrosomus regius); on the coast it often means brown meagre (Sciaena umbra). Check the fish.',
  'species.guide9Target': 'Striped seabream',
  'species.guide9Note':
    'The striped sand seabream; 20 cm minimum under the 2010 table.',
  'species.guide10Target': 'Several seabreams (gilthead, red porgy, black seabream)',
  'species.guide10Note':
    'The 2010 table uses زريقة ملكية for gilthead, زريقة for red porgy and زريقة رمادية for black seabream; the bare name is ambiguous.',
  'species.guide11Target': 'Rays (Mobula, Myliobatis and others)',
  'species.guide11Note':
    'Not a spearfishing target; several species are protected. Identify and release.',
  'species.guide12Target': 'Electric ray (Torpedo spp.)',
  'species.guide12Note': 'Not a target, and it can give a serious shock. Leave it alone.',
} as const;

export type TranslationKey = keyof typeof en;
