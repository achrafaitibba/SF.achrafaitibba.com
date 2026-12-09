import type { TranslationKey } from './en';

/** French UI strings. */
export const fr: Record<TranslationKey, string> = {
  // ---------- document metadata ----------
  'meta.homeTitle': '{spot} — conditions de mer et marées',
  'meta.homeDescription':
    'Horaires de marée, houle, vent, température de l’eau et meilleures heures de chasse sous-marine à {spot}, au Maroc. Prévisions gratuites à partir de données ouvertes, mises à jour toutes les 30 minutes.',
  'meta.speciesTitle': 'Poissons de la côte marocaine — espèces, saisons, tailles légales | Conditions de mer',
  'meta.speciesDescription':
    'Les poissons de la côte marocaine : noms anglais, français, latin et darija, tailles minimales légales, profondeur, habitat, meilleurs mois et comment chasser chaque espèce, Atlantique et Méditerranée.',

  // ---------- header ----------
  'header.brand': 'Conditions de mer',
  'header.fishGuide': 'Guide des poissons',
  'header.forecast': 'Prévisions',
  'header.fishOfMorocco': 'Poissons du Maroc',
  'header.backToSea': 'Retour aux conditions de mer',
  'header.sections': 'Sections',
  'header.language': 'Langue',
  'header.live': 'En direct',
  'header.offline': 'Copie hors ligne',

  // ---------- loading / error ----------
  'status.loading': 'Chargement des prévisions…',
  'status.errorTitle': 'Impossible de charger les prévisions',
  'status.retry': 'Réessayer',

  // ---------- shared ----------
  'common.tideCurve': 'Courbe de marée',
  'common.today': 'Aujourd’hui',
  'common.day': 'Jour',
  'common.chooseDay': 'Choisir un jour',
  'common.chooseDayHourly': 'Choisir un jour pour le tableau horaire',
  'common.high': 'Haute',
  'common.low': 'Basse',
  'common.tomorrow': 'Demain :',
  'common.coef': 'coef.',
  'common.close': 'Fermer',
  'common.dash': '—',
  'unit.m': 'm',
  'unit.kmh': 'km/h',
  'unit.s': 's',
  'unit.c': '°C',
  'unit.min': 'min',
  'unit.h': 'h',
  'time.utc': 'UTC',
  'time.allTimesUtc': 'Toutes les heures sont en UTC.',
  'time.utcNote':
    'Toutes les heures sont en UTC — pas à l’heure locale marocaine. Le Maroc est à UTC+1 (UTC+0 pendant le Ramadan), et cette page ne change pas avec les changements d’heure locaux ou d’été.',

  // ---------- ranks ----------
  'rank.exc': 'Excellent',
  'rank.good': 'Bon',
  'rank.fair': 'Moyen',
  'rank.poor': 'Mauvais',
  'rankCode.exc': 'EXC',
  'rankCode.good': 'BON',
  'rankCode.fair': 'MOY',
  'rankCode.poor': 'FAU',

  // ---------- visibility ----------
  'vis.clear': 'Claire',
  'vis.good': 'Bonne',
  'vis.moderate': 'Moyenne',
  'vis.poor': 'Faible',
  'vis.veryPoor': 'Très faible',

  // ---------- tides ----------
  'tide.highWater': 'Pleine mer',
  'tide.lowWater': 'Basse mer',
  'tide.springLong': 'Vives-eaux — grande amplitude, courants forts',
  'tide.neapLong': 'Mortes-eaux — amplitude plus faible, étale plus longue',
  'tide.midLong': 'Marées intermédiaires — amplitude modérée',
  'tide.spring': 'Vives-eaux · courants forts',
  'tide.mid': 'Marées intermédiaires · amplitude modérée',
  'tide.neap': 'Mortes-eaux · étale plus longue',
  'tide.negligible': 'Marée négligeable ici',

  // ---------- verdict / hunt notes ----------
  'note.exc': 'Mer calme, presque pas de clapot — l’eau devrait être claire.',
  'note.good': 'Exploitable. Préférez les spots abrités du vent.',
  'note.fair': 'La mer se lève ou le vent est soutenu — visibilité incertaine.',
  'note.poor': 'Pas un jour pour l’eau. Restez à terre.',
  'note.extra.chop': 'Le clapot du vent remue le fond.',
  'note.extra.current': 'Courant fort — attendez-vous à une dérive sérieuse.',
  'verdict.exc': 'Oui — la mer est excellente : houle {swell}, vent {wind}.',
  'verdict.good': 'Oui — la mer est bonne : houle {swell}, vent {wind}.',
  'verdict.fair': 'Moyen : sortez prudemment — houle {swell}, vent {wind}.',
  'verdict.poor': 'Non — restez à terre : houle {swell}, vent {wind}.',
  'hunt.note.swellEasing': 'La houle faiblit — l’eau devrait s’éclaircir.',
  'hunt.note.swellBuilding': 'La houle se renforce — attendez-vous à plus de turbidité.',
  'hunt.note.spring': 'Vives-eaux : étale plus courte, courant plus fort.',
  'hunt.note.neap': 'Mortes-eaux : étale plus longue, eau plus facile.',
  'hunt.note.ebbTurbid': 'Le jusant à l’embouchure de ce fleuve ou de cette lagune peut être trouble.',
  'hunt.note.floodClear':
    'Le flot pousse une eau océanique plus claire vers l’intérieur.',
  'hunt.note.fallback':
    'Pas de fenêtre d’étale de jour : le meilleur créneau de jour est affiché.',
  'hunt.note.mediterranean':
    'La marée méditerranéenne est négligeable : l’aube, le crépuscule et l’état de la mer décident.',
  'hunt.note.strait': 'Le courant du Détroit domine ici : l’étale est brève.',
  'hunt.note.allPoor': 'Toutes les fenêtres de jour sont mauvaises — restez à terre.',
  'hunt.note.noWindow': 'Aucune fenêtre exploitable de jour aujourd’hui.',
  'hunt.note.rain': 'La pluie peut troubler les petits fonds.',
  'hunt.note.overcast':
    'Ciel couvert : lumière plate, mais l’eau n’est pas forcément plus claire.',

  // ---------- now card ----------
  'now.rightNow': 'En ce moment',
  'now.visibility': 'Visibilité',
  'now.visibilityRange': '≈ {min}–{max} m',
  'now.visibilityNote': 'estimée d’après le clapot et la houle — jamais mesurée',
  'now.question': 'La mer est-elle bonne pour la chasse sous-marine à {spot} aujourd’hui ?',
  'now.bestDay': 'Meilleur jour de la semaine : {date}.',
  'now.tidesTitle': 'Marées à {spot} aujourd’hui',
  'now.tideNote':
    'Hauteurs au-dessus du zéro des cartes. Heures et hauteurs calculées à partir d’un modèle numérique ouvert, calibré sur les tables officielles du port.',
  'now.tideIndicative':
    'Sur cette côte, la marée ne fait que quelques dizaines de centimètres — considérez les horaires comme indicatifs.',
  'metric.swell': 'Houle',
  'metric.chop': 'Clapot',
  'metric.wind': 'Vent',
  'metric.current': 'Courant',
  'metric.water': 'Eau',
  'metric.tide': 'Marée',
  'metric.windWaves': 'vagues de vent',
  'metric.surface': 'surface',
  'metric.none': 'nul',
  'metric.flow': 'flux',
  'metric.atTime': 'à {time}',

  // ---------- week ----------
  'week.title': 'Les sept prochains jours',
  'week.bestWindow': 'Meilleure fenêtre : {date} — houle {swell} m, vent {wind} km/h.',
  'week.fishTitle': 'Activité moyenne des poissons, de 1 à 5',
  'week.fish': 'poissons {value}/5',
  'week.footnote':
    'Chaque jour est jugé sur son pire moment entre 5 h et 21 h, pas sur sa moyenne. Les barres partagent une même échelle : 0 à 3,0 m. Le chiffre des poissons est un indice d’activité distinct (1–5), moyenné sur les 24 heures. La fiabilité chute nettement au-delà de trois jours.',

  // ---------- day at a glance ----------
  'glance.title': 'La journée en un coup d’œil — {date}',
  'glance.desc':
    'Vingt-quatre heures par tranches de deux. Houle, clapot, vent et courant affichent la valeur la plus haute du créneau ; période, eau et marée la moyenne. L’en-tête donne le verdict du créneau.',
  'glance.hour': 'Heure',
  'row.swell': 'Houle',
  'row.wind': 'Vent',
  'row.chop': 'Clapot',
  'row.period': 'Période',
  'row.current': 'Courant',
  'row.water': 'Eau',
  'row.tide': 'Marée',

  // ---------- planning ----------
  'planning.title': 'Préparer la sortie',
  'planning.desc': 'Marées, lumière et lune du jour, pour choisir l’heure.',
  'planning.when': 'Quand entrer à l’eau',
  'planning.noWindow': 'Aucune fenêtre exploitable aujourd’hui',
  'planning.bestBlock': 'Meilleur créneau de jour',
  'planning.slackAt': 'Étale à {time}',
  'planning.seaFish': 'Mer {rank} · poissons {fish}/5',
  'planning.slackMinutes': '{n} min d’étale',
  'planning.noWindowNote':
    'La mer est mauvaise pendant les heures de jour, ou il n’y a pas d’étale exploitable de jour. Restez à terre.',
  'planning.flood': 'Flot après le renversement',
  'planning.ebb': 'Jusant après le renversement',
  'planning.coef': 'Coef. {value}',
  'planning.cloud': 'Nuages {pct} %',
  'planning.rain': 'Pluie {mm} mm',
  'planning.tides': 'Marées',
  'planning.tideMeta': '{tide} · marnage {range} m',
  'planning.light': 'Lumière',
  'planning.firstLight': 'Première lueur',
  'planning.sunrise': 'Lever du soleil',
  'planning.sunset': 'Coucher du soleil',
  'planning.daylight': 'Durée du jour',
  'planning.moon': 'Lune',
  'planning.phase': 'Phase',
  'planning.illumination': 'Éclairement',
  'planning.air': 'Air',
  'planning.temperature': 'Température',
  'planning.tempRange': '{min} à {max} °C',
  'planning.duration': '{h} h {m}',

  // ---------- moon ----------
  'moon.newMoon': 'Nouvelle lune',
  'moon.waxingCrescent': 'Premier croissant',
  'moon.firstQuarter': 'Premier quartier',
  'moon.waxingGibbous': 'Lune gibbeuse croissante',
  'moon.fullMoon': 'Pleine lune',
  'moon.waningGibbous': 'Lune gibbeuse décroissante',
  'moon.lastQuarter': 'Dernier quartier',
  'moon.waningCrescent': 'Dernier croissant',

  // ---------- hourly table ----------
  'hourly.title': 'Heure par heure',
  'hourly.desc':
    'Les 24 heures — état de la mer, sens de la marée et activité des poissons. Les lignes de nuit sortent de la fenêtre légale de jour.',
  'hourly.fishActivity': 'Activité des poissons',
  'hourly.mean': '/ 5 · moyenne sur 24 h',
  'hourly.meanTitle': 'Activité moyenne des poissons sur les 24 heures',
  'hourly.hoursInWindow': '{n} h dans la fenêtre',
  'hourly.poorCount': '{n} mauvaises',
  'hourly.noWindow': 'Aucune fenêtre exploitable de jour aujourd’hui',
  'hourly.highlight': 'Surligner la fenêtre de chasse',
  'hourly.hour': 'Heure',
  'hourly.hourUtc': 'Heure (UTC)',
  'hourly.state': 'État',
  'hourly.fish': 'Poissons',
  'hourly.fishRange': '1–5',
  'hourly.fishTitle': 'Activité des poissons : 1 = rien ne bouge, 5 = pic',
  'hourly.swell': 'Houle',
  'hourly.period': 'Période',
  'hourly.chop': 'Clapot',
  'hourly.wind': 'Vent',
  'hourly.current': 'Courant',
  'hourly.tide': 'Marée',
  'hourly.water': 'Eau',
  'hourly.floodTitle': 'Marée montante',
  'hourly.ebbTitle': 'Marée descendante',
  'hourly.slackTitle': 'Étale',
  'hourly.nightTitle': 'Hors lumière légale (lever–coucher du soleil)',
  'hourly.highlightNote':
    'Les lignes vertes sont dans la meilleure fenêtre d’étale de jour. Les lignes rouges sont mauvaises. Les lignes de nuit sortent de la fenêtre légale de jour ; elles restent dans le tableau pour la vue complète sur 24 heures.',
  'hourly.footnote':
    'L’activité des poissons est un indice calculé de 1 à 5, pas un comptage : lumière 45 %, phase de marée centrée sur l’étale 35 %, température de l’eau 20 %. Les spots méditerranéens retirent le terme de marée. Le chiffre du jour est la moyenne des 24 heures. L’aube et le crépuscule peuvent culminer juste avant le lever ou après le coucher du soleil ; ces lignes sont marquées nuit et ne constituent pas une fenêtre légale de chasse. Ni comptage de poissons ni garantie.',

  // ---------- tide curve ----------
  'curve.range': 'Marnage {range} m',
  'curve.rangeCoef': 'Marnage {range} m · coef. {coef}',
  'curve.aria': 'Courbe de marée du {date}',

  // ---------- how to read ----------
  'info.title': 'Comment lire ces chiffres',
  'info.term.swell': 'Houle',
  'info.text.swell':
    'Hauteur significative de la houle : la moyenne du tiers le plus haut des vagues. Les plus grosses montent bien au-dessus.',
  'info.term.period': 'Période',
  'info.text.period':
    'Secondes entre deux crêtes. Une période longue donne une houle propre et lisible ; une période courte, une mer confuse.',
  'info.term.chop': 'Clapot',
  'info.text.chop':
    'Les vagues levées par le vent local. C’est ce qui remue le fond et détruit la visibilité — bien plus que la houle.',
  'info.term.current': 'Courant',
  'info.text.current':
    'Dérive de surface. Au-delà d’environ 1 km/h, tenir sa position devient un vrai effort, même par mer plate.',
  'info.term.tide': 'Marée',
  'info.term.time': 'Heures',
  'info.text.tide':
    'Hauteur au-dessus du zéro des cartes, comme dans les annuaires de marée. Heures et hauteurs sont calculées à partir d’un modèle numérique ouvert, calibré sur les prédictions officielles du port de {spot} ; à considérer comme indicatives, non officielles.',
  'info.text.time':
    'Les heures de marée, de lever et coucher du soleil et de fenêtre de chasse sont en UTC. Le Maroc est à UTC+1 (UTC+0 pendant le Ramadan) ; la page reste en UTC pour qu’un futur changement d’heure ne décale pas les prévisions.',
  'info.term.visibility': 'Visibilité',
  'info.text.visibility':
    'Jamais mesurée nulle part. Le chiffre affiché est déduit du clapot, de la houle, du vent et du courant par une règle simple publiée — jugez sur place.',
  'info.term.fish': 'Activité des poissons',
  'info.text.fish':
    'Indice relatif de 1 (rien ne bouge) à 5 (activité maximale). Il combine la hauteur du soleil (pics à l’aube et au crépuscule, 45 %), une phase de marée centrée sur l’étale (35 %) et la température de l’eau (20 %). La Méditerranée retire le terme de marée, négligeable. Les valeurs de pleine nuit restent basses sans être nulles ; le tableau signale les lignes hors de la fenêtre légale de jour. L’aube et le crépuscule peuvent encore culminer juste avant le lever ou après le coucher du soleil. Ce n’est pas un comptage de poissons.',
  'info.term.hunt': 'Fenêtre de chasse',
  'info.text.hunt':
    'Fenêtre de jour autour de chaque pleine ou basse mer, environ une heure avant et après le renversement, plus étroite en vives-eaux et plus large en mortes-eaux. Elle combine la note météo et l’indice poisson. La carte « quand entrer à l’eau » donne la meilleure fenêtre du jour ; c’est un repère, pas une garantie.',

  // ---------- about data ----------
  'about.title': 'D’où vient chaque chiffre',
  'about.lede':
    'Rien sur cette page n’est saisi à la main : la prévision est récupérée en direct.',
  'about.liveHeading': 'Données en direct (Open-Meteo, sans clé)',
  'about.live1':
    'Houle, clapot, période, courant, température de l’eau, niveau de la mer — API Marine.',
  'about.live2': 'Vent, rafales, température de l’air, pluie — API Forecast.',
  'about.live3':
    'Modèles : Météo-France MFWAM (vagues), Météo-France SMOC (courants, marée, SST), DWD ICON (vent).',
  'about.dataBefore': 'Données par ',
  'about.dataAfter': ' (CC BY 4.0).',
  'about.computedHeading': 'Calculé dans votre navigateur',
  'about.computed1':
    'Hauteurs de marée et pleines/basses mers, à partir de la série de niveau de la mer au quart d’heure.',
  'about.computed2':
    'Lever du soleil, première lueur, coucher et durée du jour à partir de la position solaire.',
  'about.computed3': 'Phase et éclairement de la lune à partir de l’âge lunaire.',
  'about.computed4': 'Tranches de deux heures, notes et meilleure fenêtre.',
  'about.computed5':
    'Activité des poissons, un indice de 1 à 5 à partir de la hauteur du soleil, de la phase de marée centrée sur l’étale et de la température de l’eau.',
  'about.computed6':
    'Fenêtres de chasse autour des pleines/basses mers de jour, avec largeur vives-eaux/mortes-eaux et notes de flot/jusant.',
  'about.computed7':
    'Tendance de la houle sur les deux derniers jours et courte note de clarté ; la visibilité reste une estimation empirique.',
  'about.calibration': 'Calibration pour {spot}',
  'about.calibrationText':
    'Le modèle de marée donne des hauteurs au-dessus du niveau moyen de la mer et devance légèrement les tables officielles. Deux constantes par lieu corrigent cela ; elles ont été ajustées sur les pleines et basses mers publiées (4 à 12 événements par port) :',
  'about.chartDatum': 'Décalage du zéro des cartes',
  'about.timeCorrection': 'Correction de temps',
  'about.amplitudeScale': 'Échelle d’amplitude',
  'about.coefUnit': 'Unité du coefficient',
  'about.notPublished': 'non publiée ici',
  'about.noteBefore': 'Ce sont les seules constantes stockées. La liste complète est dans ',
  'about.noteBetween': ' et la qualité de l’ajustement dans ',
  'about.noteAfter': '.',

  // ---------- footer ----------
  'footer.title': 'Conditions de mer à {spot}.',
  'footer.dataBefore': 'Données de vagues, de vent, d’eau et de courant par ',
  'footer.dataAfter':
    ' (CC BY 4.0), issues des modèles Météo-France MFWAM / SMOC et DWD.',
  'footer.disclaimer':
    'Les conditions de mer sont une prévision, pas une garantie. Les marées sont calculées à partir d’un modèle ouvert et ne sont pas des prédictions officielles — n’utilisez jamais cette page pour la navigation. L’activité des poissons est un indice calculé, pas une mesure. Ne plongez jamais seul.',
  'footer.guide': 'Guide des poissons — espèces, tailles légales et saisons',
  'footer.updated':
    'Mis à jour le {date} UTC · les prévisions sont rafraîchies environ toutes les 30 minutes.',

  // ---------- spot picker ----------
  'picker.location': 'Lieu',
  'picker.choose': 'Choisir un lieu',
  'picker.close': 'Fermer',
  'picker.search': 'Rechercher un lieu',
  'picker.noMatch': 'Aucun lieu ne correspond.',

  // ---------- coasts ----------
  'coast.Mediterranean': 'Méditerranée',
  'coast.North Atlantic': 'Atlantique Nord',
  'coast.Central Atlantic': 'Atlantique central',
  'coast.South & Sahara': 'Sud et Sahara',
  'coast.Atlantic': 'Atlantique',

  // ---------- species status ----------
  'status.legal': 'Autorisé',
  'status.noMinimum': 'Aucun minimum indiqué',
  'status.protected': 'Protégé',
  'status.regulated': 'Réglementé',
  'status.closedJulAug': 'Fermé juil.–août',

  // ---------- species guide ----------
  'species.brandPage': 'Poissons du Maroc',
  'species.heroEyebrow': 'Maroc · {n} espèces et groupes',
  'species.title': 'Les poissons de la côte marocaine',
  'species.lede':
    'Ce que vous pouvez rencontrer entre le Détroit et Dakhla : les noms employés sur le quai et en darija, la taille minimale légale, la profondeur et le fond de chaque poisson, les mois qui valent la chasse et comment l’aborder.',
  'species.statSpecies': 'espèces et groupes',
  'species.statSeas': 'mers — Atlantique et Méditerranée',
  'species.statMonths': 'mois de saison dans chaque fiche',
  'species.warning':
    'Les tailles légales sont les minima officiels de 2010 de la décision 3083.09 du 29 décembre 2009 (BO 5822, 18 mars 2010), qui a remplacé la table de 1988 — pas des tailles raisonnables de prélèvement. Les espèces protégées et réglementées sont signalées. Ceci n’est pas un avis juridique : la délégation des pêches maritimes a le dernier mot.',
  'species.warningLink': 'Table officielle de 2010',
  'species.explorerTitle': 'Parcourir les espèces',
  'species.searchSr': 'Rechercher par nom, nom latin ou famille',
  'species.searchPlaceholder': 'Rechercher un nom, un nom latin ou une famille…',
  'species.coastGroup': 'Côte',
  'species.bothCoasts': 'Les deux côtes',
  'species.family': 'Famille',
  'species.allFamilies': 'Toutes les familles',
  'species.month': 'Mois',
  'species.allMonths': 'Tous les mois',
  'species.showing': 'Affichage de {shown} sur {total} espèces',
  'species.empty':
    'Aucun résultat. Essayez une recherche plus courte ou effacez les filtres.',
  'species.readTitle': 'Comment lire une fiche',
  'species.legalTitle': 'Taille légale',
  'species.legalText':
    'D’après la décision 3083.09 du 29 décembre 2009 (BO 5822, 18 mars 2010), qui a modifié l’arrêté n° 1154-88 et remplacé sa table de tailles. C’est une taille commercialisable, fixée pour le commerce, souvent encore inférieure à la taille de première reproduction. Les anciens chiffres de 1988 (14 cm pour le sar, 15 cm pour la daurade royale, 12 cm pour le denté) circulent encore dans les vieux guides et sont plus bas. « Aucun minimum indiqué » signifie que l’espèce est absente de la table actuelle — une lacune du texte, pas une autorisation.',
  'species.seasonTitle': 'Saison',
  'species.seasonText':
    'Les mois verts indiquent quand l’espèce vaut la peine d’être ciblée sur la côte marocaine ; l’ambre est sa période de frai, quand le poisson est le plus vulnérable ; le rouge est une fermeture ou une espèce protégée. Les mois de frai diffèrent entre la Méditerranée, l’Atlantique et le Sahara : à considérer comme des indications.',
  'species.depthTitle': 'Profondeur et fond',
  'species.depthText':
    'Les profondeurs sont la plage de travail d’un chasseur sous-marin, pas la limite absolue de l’espèce. « Zone de ressac » désigne l’eau blanche où la houle déferle ; « eau bleue » la pleine mer au-delà de la tombée, où il faut un bateau et une ligne de bouée.',
  'species.notTitle': 'Ce que cette page n’est pas',
  'species.notText':
    'Ni une évaluation de stock ni une promesse. La biologie vient d’études publiées, surtout hors du Maroc ; les saisons locales sont une pratique, pas des mesures. Notez vos propres sorties — c’est la seule donnée qui connaît votre spot.',
  'species.namesTitle': 'Les noms darija, et à quoi ils correspondent',
  'species.namesIntro':
    'Les noms qui prêtent le plus à confusion, avec les espèces qu’ils décrivent réellement. L’usage change d’un port à l’autre — si votre côte le dit autrement, cela a sa place dans la fiche.',
  'species.sourcesBefore': 'Les noms et les tailles ont été vérifiés auprès de la ',
  'species.sourcesTable': 'table officielle des tailles de 2010 (BO 5822)',
  'species.sourcesMiddle': ' et du ',
  'species.sourcesBook': 'livre des pêches d’El Mounjid (p. 260)',
  'species.sourcesAfterBook': ' ; la ',
  'species.sourcesThesis': 'thèse sur la pêche artisanale de Jabal Moussa',
  'species.sourcesAfter':
    ' est incluse pour le contexte régional. En cas de désaccord entre sources, la table de 2010 l’emporte pour la taille et le nom local est conservé avec une note.',
  'species.footerTitle': 'Guide des poissons de la côte marocaine.',
  'species.footerText':
    'Tailles légales issues de la décision 3083.09 (2010), qui a modifié l’arrêté n° 1154-88. Biologie et saisons sont des indications, pas des mesures.',
  'species.footerPhotos':
    'Les photographies viennent de Wikimedia Commons et d’iNaturalist sous la licence indiquée sur chaque fiche, avec l’auteur crédité. Les sources des données sur les poissons sont liées sur chaque fiche.',
  'species.footerLink': 'Conditions de mer et prévisions de chasse sous-marine',
  'species.footerDisclaimer':
    'Ne plongez jamais seul · Vérifiez la réglementation auprès de votre délégation avant d’entrer à l’eau.',
  'species.cardMin': 'Min.',
  'species.cardDepth': 'Prof.',
  'species.cardMore': 'Fiche complète →',
  'species.noPhoto': 'Sans photo',
  'species.closeSheet': 'Fermer la fiche de l’espèce',
  'species.photosGroup': 'Photos de cette espèce',
  'species.showPhoto': 'Afficher la photo {i} sur {n}',
  'species.photoCredit': 'Photo {i} sur {n} :',
  'species.year': 'L’année',
  'species.legendBest': 'Meilleurs mois',
  'species.legendSpawn': 'Frai — à manipuler avec soin',
  'species.legendClosed': 'Fermé ou protégé',
  'species.where': 'Où ils se tiennent',
  'species.bestConditions': 'Conditions idéales',
  'species.approach': 'Comment l’approcher',
  'species.identification': 'Comment le distinguer',
  'species.beforeShoot': 'Avant de tirer',
  'species.names': 'Noms',
  'species.english': 'Anglais',
  'species.french': 'Français',
  'species.darija': 'Darija',
  'species.sources': 'Sources',
  'species.minimum': 'Minimum',
  'species.depthBadge': 'Profondeur',
  'species.coastBadge': 'Côte',
  'species.iucn': 'UICN',
  'species.monthBest': 'meilleur',
  'species.monthSpawn': 'frai',
  'species.monthClosed': 'fermé',
  'species.monthNotPeak': 'mois hors pic',
  'species.noSeason': 'Pas de données de saison',
  'species.namesGuideTitle': 'Les noms darija, et à quoi ils correspondent',
  'species.namesGuideIntro':
    'Les noms qui prêtent le plus à confusion, avec les espèces qu’ils décrivent réellement. L’usage change d’un port à l’autre — si votre côte le dit autrement, cela a sa place dans la fiche.',
  'species.guide1Target': 'Baliste commun',
  'species.guide1Note':
    'Le nom « loup » désigne le baliste, pas le bar ni le tassergal.',
  'species.guide2Target': 'Badèche',
  'species.guide2Note':
    'Badiho est le nom darija ; badèche est le nom français employé par les plongeurs.',
  'species.guide3Target': 'Liche',
  'species.guide3Note':
    'Aussi liche et balomette ; le coureur argenté rapide du ressac.',
  'species.guide4Target': 'Sar tambour',
  'species.guide4Note':
    'Le sar à larges rayures des parois profondes, pas le sar commun.',
  'species.guide5Target': 'Pageot commun',
  'species.guide5Note':
    'Le pageot rouge et fin des sables et des herbiers.',
  'species.guide6Target': 'Pagre commun',
  'species.guide6Note':
    'L’usage régional varie : certains ports emploient chama pour le pageot, d’autres pour le pagre.',
  'species.guide7Target': 'Ombrine côtière (et les autres ombrines)',
  'species.guide7Note':
    'المعزة couvre plusieurs ombrines : l’ombrine côtière, l’ombrine bronze et le corb (l’ouvrage cite aussi l’ombrine fusca). Ceci ouvre l’ombrine côtière ; les deux autres ont leur fiche.',
  'species.guide8Target': 'Corb',
  'species.guide8Note':
    'La table officielle de 2010 emploie القرب pour le maigre (Argyrosomus regius) ; sur la côte, il désigne souvent le corb (Sciaena umbra). Vérifiez le poisson.',
  'species.guide9Target': 'Marbré',
  'species.guide9Note':
    'Le sar des sables rayé ; 20 cm minimum selon la table de 2010.',
  'species.guide10Target':
    'Plusieurs sars et daurades (daurade royale, pagre, dorade grise)',
  'species.guide10Note':
    'La table de 2010 emploie زريقة ملكية pour la daurade royale, زريقة pour le pagre et زريقة رمادية pour la dorade grise ; le nom seul est ambigu.',
  'species.guide11Target': 'Raies (Mobula, Myliobatis et autres)',
  'species.guide11Note':
    'Pas une cible de chasse sous-marine ; plusieurs espèces sont protégées. Identifiez et relâchez.',
  'species.guide12Target': 'Raie électrique (Torpedo spp.)',
  'species.guide12Note':
    'Pas une cible, et elle peut donner une décharge sérieuse. Laissez-la tranquille.',
};
