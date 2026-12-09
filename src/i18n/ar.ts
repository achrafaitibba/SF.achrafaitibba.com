import type { TranslationKey } from './en';

/** Arabic UI strings. */
export const ar: Record<TranslationKey, string> = {
  // ---------- document metadata ----------
  'meta.homeTitle': '{spot} — أحوال البحر والمد والجزر',
  'meta.homeDescription':
    'مواعيد المد والجزر، والهيجان، والريح، وحرارة الماء، وأفضل ساعات الصيد بالغوص في {spot}، المغرب. توقعات مجانية من بيانات مفتوحة، تُحدَّث كل 30 دقيقة.',
  'meta.speciesTitle': 'أسماك الساحل المغربي — الأنواع والمواسم والأحجام القانونية | أحوال البحر',
  'meta.speciesDescription':
    'أسماك الساحل المغربي: الأسماء بالإنجليزية والفرنسية واللاتينية والدارجة، والحد الأدنى القانوني، والعمق، والموطن، وأفضل الأشهر، وكيفية صيد كل نوع، في الأطلسي والمتوسط.',

  // ---------- header ----------
  'header.brand': 'أحوال البحر',
  'header.fishGuide': 'دليل الأسماك',
  'header.forecast': 'التوقعات',
  'header.fishOfMorocco': 'أسماك المغرب',
  'header.backToSea': 'العودة إلى أحوال البحر',
  'header.sections': 'الأقسام',
  'header.language': 'اللغة',
  'header.live': 'مباشر',
  'header.offline': 'نسخة دون اتصال',

  // ---------- loading / error ----------
  'status.loading': 'جارٍ تحميل التوقعات…',
  'status.errorTitle': 'تعذّر تحميل التوقعات',
  'status.retry': 'إعادة المحاولة',

  // ---------- shared ----------
  'common.tideCurve': 'منحنى المد',
  'common.today': 'اليوم',
  'common.day': 'اليوم',
  'common.chooseDay': 'اختر يومًا',
  'common.chooseDayHourly': 'اختر يومًا لجدول الساعات',
  'common.high': 'مد عالٍ',
  'common.low': 'مد منخفض',
  'common.tomorrow': 'غدًا:',
  'common.coef': 'معامل',
  'common.close': 'إغلاق',
  'common.dash': '—',
  'unit.m': 'م',
  'unit.kmh': 'كم/س',
  'unit.s': 'ث',
  'unit.c': '°م',
  'unit.min': 'د',
  'unit.h': 'سا',

  // ---------- ranks ----------
  'rank.exc': 'ممتاز',
  'rank.good': 'جيد',
  'rank.fair': 'مقبول',
  'rank.poor': 'سيئ',
  'rankCode.exc': 'ممتاز',
  'rankCode.good': 'جيد',
  'rankCode.fair': 'مقبول',
  'rankCode.poor': 'سيئ',

  // ---------- visibility ----------
  'vis.clear': 'صافية',
  'vis.good': 'جيدة',
  'vis.moderate': 'متوسطة',
  'vis.poor': 'ضعيفة',
  'vis.veryPoor': 'ضعيفة جدًا',

  // ---------- tides ----------
  'tide.highWater': 'المد العالي',
  'tide.lowWater': 'المد المنخفض',
  'tide.springLong': 'مد قوي — مدى كبير وتيارات قوية',
  'tide.neapLong': 'مد ضعيف — مدى أصغر وسكون أطول',
  'tide.midLong': 'مد متوسط — مدى معتدل',
  'tide.spring': 'مد قوي · تيارات قوية',
  'tide.mid': 'مد متوسط · مدى معتدل',
  'tide.neap': 'مد ضعيف · سكون أطول',
  'tide.negligible': 'المد ضئيل هنا',

  // ---------- verdict / hunt notes ----------
  'note.exc': 'بحر هادئ، لا يكاد يوجد موج قصير — الماء يُفترض صافيًا.',
  'note.good': 'صالح للغوص. فضّل المواقع المحمية من الريح.',
  'note.fair': 'البحر يعلو أو الريح ثابتة — الرؤية غير مؤكدة.',
  'note.poor': 'ليس يومًا للنزول إلى الماء. ابقَ على البر.',
  'note.extra.chop': 'موج الريح يحرّك القاع.',
  'note.extra.current': 'تيار قوي — توقّع انجرافًا كبيرًا.',
  'verdict.exc': 'نعم — البحر ممتاز: الهيجان {swell}، والريح {wind}.',
  'verdict.good': 'نعم — البحر جيد: الهيجان {swell}، والريح {wind}.',
  'verdict.fair': 'مقبول: يمكنك الخروج بحذر — الهيجان {swell}، والريح {wind}.',
  'verdict.poor': 'لا — ابقَ على البر: الهيجان {swell}، والريح {wind}.',
  'hunt.note.swellEasing': 'الهيجان يخف — يُفترض أن يصفو الماء.',
  'hunt.note.swellBuilding': 'الهيجان يزداد — توقّع مزيدًا من العكارة.',
  'hunt.note.spring': 'مد قوي: سكون أقصر وتيار أقوى.',
  'hunt.note.neap': 'مد ضعيف: سكون أطول وماء أسهل.',
  'hunt.note.ebbTurbid': 'قد يكون الجزر عند مصب هذا النهر أو هذه البحيرة عكرًا.',
  'hunt.note.floodClear': 'المد يدفع ماءً بحريًا أصفى إلى الداخل.',
  'hunt.note.fallback': 'لا نافذة سكون نهارية: تُعرض أفضل فترة نهارية.',
  'hunt.note.mediterranean': 'مد البحر المتوسط ضئيل: الفجر والغروب وحال البحر هي التي تحدد.',
  'hunt.note.strait': 'تيار المضيق هو المسيطر هنا: السكون قصير.',
  'hunt.note.allPoor': 'كل النوافذ النهارية سيئة — ابقَ على البر.',
  'hunt.note.noWindow': 'لا توجد نافذة نهارية صالحة اليوم.',
  'hunt.note.rain': 'قد يحرّك المطر المياه الضحلة.',
  'hunt.note.overcast': 'غائم: ضوء مسطح، لكن الماء ليس بالضرورة أصفى.',

  // ---------- now card ----------
  'now.rightNow': 'الآن',
  'now.visibility': 'الرؤية',
  'now.visibilityRange': '≈ {min}–{max} م',
  'now.visibilityNote': 'تقدير من الموج القصير والهيجان — لا تُقاس أبدًا',
  'now.question': 'هل البحر جيد للصيد بالغوص في {spot} اليوم؟',
  'now.bestDay': 'أفضل يوم هذا الأسبوع: {date}.',
  'now.tidesTitle': 'المد والجزر في {spot} اليوم',
  'now.tideNote':
    'الارتفاعات فوق الصفر الخرائطي. تُحسب الأوقات والارتفاعات من نموذج عددي مفتوح، معايَر مقابل الجداول الرسمية للميناء.',
  'now.tideIndicative':
    'على هذا الساحل لا يتجاوز المد بضعة عشرات من السنتيمترات — اعتبر الأوقات إرشادية.',
  'metric.swell': 'الهيجان',
  'metric.chop': 'الموج القصير',
  'metric.wind': 'الريح',
  'metric.current': 'التيار',
  'metric.water': 'الماء',
  'metric.tide': 'المد',
  'metric.windWaves': 'أمواج الريح',
  'metric.surface': 'السطح',
  'metric.none': 'لا يوجد',
  'metric.flow': 'جريان',
  'metric.atTime': 'في {time}',

  // ---------- week ----------
  'week.title': 'الأيام السبعة القادمة',
  'week.bestWindow': 'أفضل نافذة: {date} — هيجان {swell} م، ريح {wind} كم/س.',
  'week.fishTitle': 'متوسط نشاط الأسماك من 1 إلى 5',
  'week.fish': 'أسماك {value}/5',
  'week.footnote':
    'يُحكم على كل يوم بأصعب لحظة فيه بين الخامسة صباحًا والتاسعة مساءً، لا بمتوسطه. تتقاسم الأشرطة مقياسًا واحدًا: من 0 إلى 3.0 م. رقم الأسماك مؤشر نشاط منفصل (1–5)، محسوب على متوسط 24 ساعة. تنخفض الموثوقية بشدة بعد ثلاثة أيام.',

  // ---------- day at a glance ----------
  'glance.title': 'اليوم في لمحة — {date}',
  'glance.desc':
    'أربع وعشرون ساعة في فترات من ساعتين. يعرض الهيجان والموج القصير والريح والتيار أعلى قيمة في الفترة؛ أما الدورة والماء والمد فالمتوسط. يمنح رأس الفترة الحكم عليها.',
  'glance.hour': 'الساعة',
  'row.swell': 'الهيجان',
  'row.wind': 'الريح',
  'row.chop': 'الموج القصير',
  'row.period': 'الدورة',
  'row.current': 'التيار',
  'row.water': 'الماء',
  'row.tide': 'المد',

  // ---------- planning ----------
  'planning.title': 'التخطيط للخروج',
  'planning.desc': 'مد وجزر اليوم والضوء والقمر، لاختيار الساعة.',
  'planning.when': 'متى تنزل',
  'planning.noWindow': 'لا توجد نافذة صالحة اليوم',
  'planning.bestBlock': 'أفضل فترة نهارية',
  'planning.slackAt': 'سكون المد في {time}',
  'planning.seaFish': 'بحر {rank} · أسماك {fish}/5',
  'planning.slackMinutes': '{n} دقيقة سكون',
  'planning.noWindowNote':
    'البحر سيئ طوال ساعات النهار، أو لا يوجد سكون نهاري صالح. ابقَ على البر.',
  'planning.flood': 'المد بعد الانقلاب',
  'planning.ebb': 'الجزر بعد الانقلاب',
  'planning.coef': 'المعامل {value}',
  'planning.cloud': 'سحاب {pct}%',
  'planning.rain': 'مطر {mm} مم',
  'planning.tides': 'المد والجزر',
  'planning.tideMeta': '{tide} · المدى {range} م',
  'planning.light': 'الضوء',
  'planning.firstLight': 'أول الضوء',
  'planning.sunrise': 'الشروق',
  'planning.sunset': 'الغروب',
  'planning.daylight': 'طول النهار',
  'planning.moon': 'القمر',
  'planning.phase': 'الطور',
  'planning.illumination': 'الإضاءة',
  'planning.air': 'الهواء',
  'planning.temperature': 'الحرارة',
  'planning.tempRange': 'من {min} إلى {max} °م',
  'planning.duration': '{h} سا {m}',

  // ---------- moon ----------
  'moon.newMoon': 'محاق',
  'moon.waxingCrescent': 'هلال متزايد',
  'moon.firstQuarter': 'التربيع الأول',
  'moon.waxingGibbous': 'أحدب متزايد',
  'moon.fullMoon': 'بدر',
  'moon.waningGibbous': 'أحدب متناقص',
  'moon.lastQuarter': 'التربيع الأخير',
  'moon.waningCrescent': 'هلال متناقص',

  // ---------- hourly table ----------
  'hourly.title': 'ساعة بساعة',
  'hourly.desc':
    'كل الساعات الأربع والعشرين — حال البحر واتجاه المد ونشاط الأسماك. صفوف الليل خارج نافذة النهار القانونية.',
  'hourly.fishActivity': 'نشاط الأسماك',
  'hourly.mean': '/ 5 · متوسط 24 سا',
  'hourly.meanTitle': 'متوسط نشاط الأسماك على مدى 24 ساعة',
  'hourly.hoursInWindow': '{n} سا داخل النافذة',
  'hourly.poorCount': '{n} سيئة',
  'hourly.noWindow': 'لا نافذة نهارية صالحة اليوم',
  'hourly.highlight': 'إبراز نافذة الصيد',
  'hourly.hour': 'الساعة',
  'hourly.state': 'الحال',
  'hourly.fish': 'الأسماك',
  'hourly.fishRange': '1–5',
  'hourly.fishTitle': 'نشاط الأسماك: 1 = لا شيء يتحرك، 5 = الذروة',
  'hourly.swell': 'الهيجان',
  'hourly.period': 'الدورة',
  'hourly.chop': 'الموج القصير',
  'hourly.wind': 'الريح',
  'hourly.current': 'التيار',
  'hourly.tide': 'المد',
  'hourly.water': 'الماء',
  'hourly.floodTitle': 'مد صاعد',
  'hourly.ebbTitle': 'مد هابط',
  'hourly.slackTitle': 'سكون المد',
  'hourly.nightTitle': 'خارج ضوء النهار القانوني (الشروق–الغروب)',
  'hourly.highlightNote':
    'الصفوف الخضراء داخل أفضل نافذة سكون نهارية. الصفوف الحمراء سيئة. صفوف الليل خارج نافذة النهار القانونية؛ وتبقى في الجدول لرؤية الأربع والعشرين ساعة كاملة.',
  'hourly.footnote':
    'نشاط الأسماك مؤشر محسوب من 1 إلى 5، وليس عددًا: الضوء 45 %، وطور المد المتمركز حول السكون 35 %، وحرارة الماء 20 %. تستغني مواقع المتوسط عن حد المد. رقم اليوم هو متوسط الأربع والعشرين ساعة. قد تبلغ ذروة الفجر والغروب خارج الشروق والغروب قليلًا؛ وتلك الصفوف معلَّمة كليل وليست نافذة صيد قانونية. ليس عددًا للأسماك ولا ضمانًا.',

  // ---------- tide curve ----------
  'curve.range': 'المدى {range} م',
  'curve.rangeCoef': 'المدى {range} م · معامل {coef}',
  'curve.aria': 'منحنى المد ليوم {date}',

  // ---------- how to read ----------
  'info.title': 'كيف تقرأ هذه الأرقام',
  'info.term.swell': 'الهيجان',
  'info.text.swell':
    'الارتفاع المعتبر للهيجان: متوسط الثلث الأعلى من الأمواج. أكبر الأمواج تتجاوز هذا الرقم بكثير.',
  'info.term.period': 'الدورة',
  'info.text.period':
    'الثواني بين قمتين متتاليتين. الدورة الطويلة تعني هيجانًا نظيفًا ومقروءًا، والقصيرة بحرًا مضطربًا.',
  'info.term.chop': 'الموج القصير',
  'info.text.chop':
    'الأمواج التي يثيرها الريح المحلي. هي التي تحرّك القاع وتُفسد الرؤية — أكثر بكثير من الهيجان.',
  'info.term.current': 'التيار',
  'info.text.current':
    'انجراف سطحي. فوق نحو 1 كم/س يصبح الحفاظ على الموضع جهدًا حقيقيًا، حتى في بحر هادئ.',
  'info.term.tide': 'المد',
  'info.text.tide':
    'الارتفاع فوق الصفر الخرائطي، كما في جداول المد. تُحسب الأوقات والارتفاعات من نموذج عددي مفتوح معايَر مقابل التوقعات الرسمية لميناء {spot}؛ اعتبرها إرشادية لا رسمية.',
  'info.term.visibility': 'الرؤية',
  'info.text.visibility':
    'لا تُقاس في أي مكان. الرقم المعروض مستنتج من الموج القصير والهيجان والريح والتيار وفق قاعدة منشورة بسيطة — احكم في المكان.',
  'info.term.fish': 'نشاط الأسماك',
  'info.text.fish':
    'مؤشر نسبي من 1 (لا شيء يتحرك) إلى 5 (ذروة التغذي). يجمع ارتفاع الشمس (ذروتان عند الفجر والغروب، 45 %) وطور المد المتمركز حول السكون (35 %) وحرارة الماء (20 %). يستغني البحر المتوسط عن حد المد لضآلته. تبقى قيم الليل العميق منخفضة دون أن تُصفَّر؛ ويشير الجدول إلى الصفوف خارج نافذة النهار القانونية. قد تبلغ ذروة الفجر والغروب خارج الشروق والغروب قليلًا. ليس عددًا للأسماك.',
  'info.term.hunt': 'نافذة الصيد',
  'info.text.hunt':
    'نافذة نهارية حول كل مد عالٍ أو منخفض، نحو ساعة قبل الانقلاب وبعده، تضيق في المد القوي وتتسع في المد الضعيف. تمزج تقييم البحر بمؤشر الأسماك. بطاقة «متى تنزل» تعطي أفضل نافذة في اليوم؛ هي إرشاد لا ضمان.',

  // ---------- about data ----------
  'about.title': 'من أين يأتي كل رقم',
  'about.lede': 'لا شيء في هذه الصفحة مكتوب يدويًا: التوقعات تُجلب مباشرة.',
  'about.liveHeading': 'بيانات مباشرة (Open-Meteo، دون مفتاح)',
  'about.live1':
    'الهيجان، الموج القصير، الدورة، التيار، حرارة الماء، منسوب البحر — واجهة Marine.',
  'about.live2': 'الريح، الهبّات، حرارة الهواء، المطر — واجهة Forecast.',
  'about.live3':
    'النماذج: Météo-France MFWAM (الأمواج)، Météo-France SMOC (التيارات، المد، حرارة سطح البحر)، DWD ICON (الريح).',
  'about.dataBefore': 'بيانات من ',
  'about.dataAfter': ' (CC BY 4.0).',
  'about.computedHeading': 'يُحسب في متصفحك',
  'about.computed1':
    'ارتفاعات المد والمدود العالية والمنخفضة، من سلسلة منسوب البحر كل ربع ساعة.',
  'about.computed2': 'الشروق، أول الضوء، الغروب وطول النهار من موضع الشمس.',
  'about.computed3': 'طور القمر وإضاءته من عمر القمر.',
  'about.computed4': 'فترات من ساعتين، والتقييمات، وأفضل نافذة.',
  'about.computed5':
    'نشاط الأسماك، مؤشر من 1 إلى 5 من ارتفاع الشمس وطور المد المتمركز حول السكون وحرارة الماء.',
  'about.computed6':
    'نوافذ الصيد حول المدود النهارية العالية والمنخفضة، مع عرض المد القوي/الضعيف وملاحظات المد والجزر.',
  'about.computed7':
    'اتجاه الهيجان من اليومين الماضيين وملاحظة قصيرة عن الصفاء؛ وتبقى الرؤية تقديرًا تقريبيًا.',
  'about.calibration': 'المعايرة في {spot}',
  'about.calibrationText':
    'يعطي نموذج المد ارتفاعات فوق متوسط مستوى سطح البحر ويسبق الجداول الرسمية قليلًا. ثابتان لكل موقع يصححان ذلك؛ وقد ضُبطا مقابل المدود العالية والمنخفضة المنشورة (4 إلى 12 حدثًا لكل ميناء):',
  'about.chartDatum': 'إزاحة الصفر الخرائطي',
  'about.timeCorrection': 'تصحيح الوقت',
  'about.amplitudeScale': 'مقياس السعة',
  'about.coefUnit': 'وحدة المعامل',
  'about.notPublished': 'غير منشورة هنا',
  'about.noteBefore': 'هذه هي الثوابت المخزنة الوحيدة. القائمة الكاملة في ',
  'about.noteBetween': ' وجودة المطابقة في ',
  'about.noteAfter': '.',

  // ---------- footer ----------
  'footer.title': 'أحوال البحر في {spot}.',
  'footer.dataBefore': 'بيانات الأمواج والريح والماء والتيار من ',
  'footer.dataAfter':
    ' (CC BY 4.0)، من نماذج Météo-France MFWAM / SMOC وDWD.',
  'footer.disclaimer':
    'أحوال البحر توقّع لا ضمان. تُحسب المدود من نموذج مفتوح وليست توقعات رسمية — لا تستخدم هذه الصفحة للملاحة أبدًا. نشاط الأسماك مؤشر محسوب لا قياس. لا تغص وحدك أبدًا.',
  'footer.guide': 'دليل الأسماك — الأنواع والأحجام القانونية والمواسم',
  'footer.updated':
    'آخر تحديث {date} · تُحدَّث التوقعات كل 30 دقيقة تقريبًا.',

  // ---------- spot picker ----------
  'picker.location': 'الموقع',
  'picker.choose': 'اختر موقعًا',
  'picker.close': 'إغلاق',
  'picker.search': 'ابحث عن موقع',
  'picker.noMatch': 'لا يوجد موقع مطابق.',

  // ---------- coasts ----------
  'coast.Mediterranean': 'البحر الأبيض المتوسط',
  'coast.North Atlantic': 'الأطلسي الشمالي',
  'coast.Central Atlantic': 'الأطلسي الأوسط',
  'coast.South & Sahara': 'الجنوب والصحراء',
  'coast.Atlantic': 'الأطلسي',

  // ---------- species status ----------
  'status.legal': 'مسموح',
  'status.noMinimum': 'لا يوجد حد أدنى',
  'status.protected': 'محمي',
  'status.regulated': 'منظّم',
  'status.closedJulAug': 'مغلق (يوليوز–غشت)',

  // ---------- species guide ----------
  'species.brandPage': 'أسماك المغرب',
  'species.heroEyebrow': 'المغرب · {n} نوعًا ومجموعة',
  'species.title': 'أسماك الساحل المغربي',
  'species.lede':
    'ما قد تصادفه بين المضيق والداخلة: الأسماء المستعملة في الميناء وبالدارجة، والحد الأدنى القانوني، والعمق والقاع الذي يرتاده كل نوع، وأشهر الصيد الجديرة، وكيفية الاقتراب منه.',
  'species.statSpecies': 'نوعًا ومجموعة',
  'species.statSeas': 'بحران — الأطلسي والمتوسط',
  'species.statMonths': 'شهرًا من الموسم في كل بطاقة',
  'species.warning':
    'الأحجام القانونية هي الحدود الدنيا الرسمية لسنة 2010 وفق القرار 3083.09 المؤرخ 29 دجنبر 2009 (الجريدة الرسمية 5822، 18 مارس 2010)، الذي حلّ محل جدول 1988 — وليست أحجامًا معقولة للصيد. الأنواع المحمية والمنظّمة معلَّمة. هذه ليست استشارة قانونية: للمندوبية السامية للصيد البحري الكلمة الأخيرة.',
  'species.warningLink': 'الجدول الرسمي لسنة 2010',
  'species.explorerTitle': 'تصفح الأنواع',
  'species.searchSr': 'ابحث بالاسم أو الاسم اللاتيني أو العائلة',
  'species.searchPlaceholder': 'ابحث عن اسم أو اسم علمي أو عائلة…',
  'species.coastGroup': 'الساحل',
  'species.bothCoasts': 'الساحلان',
  'species.family': 'العائلة',
  'species.allFamilies': 'كل العائلات',
  'species.month': 'الشهر',
  'species.allMonths': 'كل الأشهر',
  'species.showing': 'عرض {shown} من {total} نوعًا',
  'species.empty': 'لا نتائج. جرّب بحثًا أقصر أو امسح عوامل التصفية.',
  'species.readTitle': 'كيف تقرأ بطاقة',
  'species.legalTitle': 'الحجم القانوني',
  'species.legalText':
    'وفق القرار 3083.09 المؤرخ 29 دجنبر 2009 (الجريدة الرسمية 5822، 18 مارس 2010)، الذي عدّل القرار رقم 1154-88 وحلّ محل جدول أحجامه. هو حجم قابل للتسويق، حُدّد للتجارة، وغالبًا ما يبقى دون حجم أول تفريخ. لا تزال أرقام 1988 القديمة (14 سم للشرغو، 15 سم للدوراد، 12 سم للدنتي) تتداول في الأدلة القديمة وهي أدنى. «لا يوجد حد أدنى» يعني أن النوع غائب عن الجدول الحالي — ثغرة في النص لا إذن.',
  'species.seasonTitle': 'الموسم',
  'species.seasonText':
    'الأشهر الخضراء هي حين يستحق النوع الاستهداف على الساحل المغربي؛ الكهرماني فترة تفريخه، حين يكون أشد هشاشة؛ والأحمر إغلاق أو نوع محمي. تختلف أشهر التفريخ بين المتوسط والأطلسي والصحراء، فاعتبر ذلك إشارات.',
  'species.depthTitle': 'العمق والقاع',
  'species.depthText':
    'الأعماق هي نطاق العمل للغواص، لا الحد المطلق للنوع. «منطقة الأمواج المنكسرة» تعني الماء الأبيض حيث ينكسر الهيجان؛ و«الماء الأزرق» البحر المفتوح بعد المنحدر، حيث يلزم قارب وخيط عوّامة.',
  'species.notTitle': 'ما ليست هذه الصفحة',
  'species.notText':
    'ليست تقييمًا للمخزون ولا وعدًا. الأحياء مأخوذة من دراسات منشورة، معظمها خارج المغرب؛ والمواسم المحلية ممارسة لا قياس. سجّل خروجك إلى الماء — فهي البيانات الوحيدة التي تعرف موقعك.',
  'species.namesTitle': 'الأسماء الدارجة، وما تشير إليه',
  'species.namesIntro':
    'الأسماء الأكثر إثارة للالتباس، مع الأنواع التي تصفها فعلًا. يتغير الاستعمال من ميناء إلى آخر — وإن كان ساحلك يقولها بشكل آخر، فذلك مكانه في البطاقة.',
  'species.sourcesBefore': 'تم التحقق من الأسماء والأحجام مقابل ',
  'species.sourcesTable': 'جدول الأحجام الرسمي لسنة 2010 (الجريدة الرسمية 5822)',
  'species.sourcesMiddle': ' و',
  'species.sourcesBook': 'كتاب الصيد البحري لإلمنجد (ص. 260)',
  'species.sourcesAfterBook': '؛ وأُدرجت ',
  'species.sourcesThesis': 'أطروحة الصيد التقليدي في جبل موسى',
  'species.sourcesAfter':
    ' للسياق الإقليمي. وعند اختلاف المصادر، يفوز جدول 2010 في الحجم ويُحتفظ بالاسم المحلي مع ملاحظة.',
  'species.footerTitle': 'دليل أسماك الساحل المغربي.',
  'species.footerText':
    'الأحجام القانونية من القرار 3083.09 (2010) الذي عدّل القرار رقم 1154-88. الأحياء والمواسم إشارات لا قياسات.',
  'species.footerPhotos':
    'الصور من Wikimedia Commons وiNaturalist وفق الترخيص المذكور في كل بطاقة، مع ذكر المؤلف. ومصادر بيانات الأسماك مرتبطة في كل بطاقة.',
  'species.footerLink': 'أحوال البحر وتوقعات الصيد بالغوص',
  'species.footerDisclaimer':
    'لا تغص وحدك أبدًا · تحقق من الأنظمة لدى مندوبيتك قبل النزول إلى الماء.',
  'species.cardMin': 'الحد الأدنى',
  'species.cardDepth': 'العمق',
  'species.cardMore': 'البطاقة الكاملة ←',
  'species.noPhoto': 'لا صورة',
  'species.closeSheet': 'إغلاق بطاقة النوع',
  'species.photosGroup': 'صور هذا النوع',
  'species.showPhoto': 'عرض الصورة {i} من {n}',
  'species.photoCredit': 'الصورة {i} من {n}:',
  'species.year': 'السنة',
  'species.legendBest': 'أفضل الأشهر',
  'species.legendSpawn': 'التفريخ — تعامل بحذر',
  'species.legendClosed': 'مغلق أو محمي',
  'species.where': 'أين توجد',
  'species.bestConditions': 'أفضل الظروف',
  'species.approach': 'كيف تقترب',
  'species.identification': 'كيف تميّزه',
  'species.beforeShoot': 'قبل أن تطلق',
  'species.names': 'الأسماء',
  'species.english': 'الإنجليزية',
  'species.french': 'الفرنسية',
  'species.darija': 'الدارجة',
  'species.sources': 'المصادر',
  'species.minimum': 'الحد الأدنى',
  'species.depthBadge': 'العمق',
  'species.coastBadge': 'الساحل',
  'species.iucn': 'حالة الحفظ',
  'species.monthBest': 'أفضل شهر',
  'species.monthSpawn': 'تفريخ',
  'species.monthClosed': 'مغلق',
  'species.monthNotPeak': 'شهر غير ذروة',
  'species.noSeason': 'لا بيانات موسم',
  'species.namesGuideTitle': 'الأسماء الدارجة، وما تشير إليه',
  'species.namesGuideIntro':
    'الأسماء الأكثر إثارة للالتباس، مع الأنواع التي تصفها فعلًا. يتغير الاستعمال من ميناء إلى آخر — وإن كان ساحلك يقولها بشكل آخر، فذلك مكانه في البطاقة.',
  'species.guide1Target': 'سمكة الزناد الرمادية',
  'species.guide1Note':
    'اسم «الذيب» يخص سمكة الزناد، لا القاروص ولا التاسرغال.',
  'species.guide2Target': 'الهامور ذو البقع الذهبية',
  'species.guide2Note':
    'باديخو هو الاسم الدارجي؛ وباديشة هو الاسم الفرنسي الذي يستعمله الغواصون.',
  'species.guide3Target': 'الليش',
  'species.guide3Note':
    'يُعرف أيضًا بـ«ليش» و«بالوميت»؛ العدّاء الفضي السريع في الأمواج.',
  'species.guide4Target': 'الشرغو المخطط',
  'species.guide4Note':
    'الشرغو عريض الخطوط في الجدران العميقة، وليس الشرغو الشائع.',
  'species.guide5Target': 'البيجو',
  'species.guide5Note': 'البيجو الأحمر النحيف في الرمال وأطراف الأعشاب البحرية.',
  'species.guide6Target': 'البرغو الأحمر',
  'species.guide6Note':
    'يختلف الاستعمال الإقليمي: بعض المرافئ تستعمل «شامة» للبيجو وأخرى للبرغو.',
  'species.guide7Target': 'المعزة (وباقي أنواع الأومبرين)',
  'species.guide7Note':
    '«المعزة» تشمل عدة أنواع: أومبرين الساحل، والأومبرين البرونزي، والقرب (ويذكر الكتاب أيضًا أومبرين فوسكا). هذا يفتح أومبرين الساحل؛ والآخران لهما بطاقتاهما.',
  'species.guide8Target': 'القرب',
  'species.guide8Note':
    'يستعمل الجدول الرسمي لسنة 2010 «القرب» للمَيْغر (Argyrosomus regius)؛ وعلى الساحل غالبًا ما يعني القرب الأسود (Sciaena umbra). تحقق من السمكة.',
  'species.guide9Target': 'الحميل',
  'species.guide9Note': 'شرغو الرمال المخطط؛ الحد الأدنى 20 سم وفق جدول 2010.',
  'species.guide10Target': 'عدة أنواع من الشرغو والدوراد (الدوراد الملكي، البرغو، الدوراد الرمادي)',
  'species.guide10Note':
    'يستعمل جدول 2010 «زريقة ملكية» للدوراد الملكي، و«زريقة» للبرغو، و«زريقة رمادية» للدوراد الرمادي؛ والاسم المجرد غامض.',
  'species.guide11Target': 'الراي (Mobula وMyliobatis وغيرهما)',
  'species.guide11Note':
    'ليست هدفًا للصيد بالغوص؛ عدة أنواع محمية. تعرّف عليها وأطلقها.',
  'species.guide12Target': 'الراي الكهربائي (Torpedo spp.)',
  'species.guide12Note':
    'ليست هدفًا، وقد تصعق صعقًا قويًا. اتركها وشأنها.',
};
