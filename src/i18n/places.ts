import type { Locale } from './types';

/** Localised place names. English uses the name stored in the spot config. */
export const SPOT_NAMES_FR: Record<string, string> = {
  saidia: 'Saïdia',
  'ras-el-ma': 'Cap de l’Eau (Ras El Ma)',
  nador: 'Nador',
  'trois-fourches': 'Cap des Trois Fourches',
  'al-hoceima': 'Al Hoceima',
  'cala-iris': 'Cala Iris',
  jebha: 'Jebha',
  'oued-laou': 'Oued Laou',
  martil: 'Martil',
  mdiq: 'M’diq',
  fnideq: 'Fnideq',
  'ksar-sghir': 'Ksar Sghir',
  tanger: 'Tanger',
  'cap-spartel': 'Cap Spartel',
  asilah: 'Asilah',
  larache: 'Larache',
  'moulay-bousselham': 'Moulay Bousselham',
  mehdia: 'Mehdia',
  rabat: 'Rabat',
  temara: 'Témara',
  skhirat: 'Skhirat',
  bouznika: 'Bouznika',
  mohammedia: 'Mohammedia',
  casablanca: 'Casablanca',
  'dar-bouazza': 'Dar Bouazza',
  'el-jadida': 'El Jadida',
  'sidi-abed': 'Sidi Abed',
  oualidia: 'Oualidia',
  'cap-beddouza': 'Cap Beddouza',
  safi: 'Safi',
  'souira-kdima': 'Souira Kdima',
  essaouira: 'Essaouira',
  'sidi-kaouki': 'Sidi Kaouki',
  imsouane: 'Imsouane',
  tamri: 'Tamri',
  'cap-ghir': 'Cap Ghir',
  taghazout: 'Taghazout',
  anza: 'Anza',
  agadir: 'Agadir',
  tifnit: 'Tifnit',
  'sidi-rbat': 'Sidi Rbat',
  aglou: 'Aglou',
  mirleft: 'Mirleft',
  legzira: 'Legzira',
  'sidi-ifni': 'Sidi Ifni',
  'tan-tan': 'Tan-Tan',
  akhfennir: 'Akhfennir',
  tarfaya: 'Tarfaya',
  'foum-el-oued': 'Foum El Oued',
  boujdour: 'Boujdour',
  dakhla: 'Dakhla',
};

export const SPOT_NAMES_AR: Record<string, string> = {
  saidia: 'السعيدية',
  'ras-el-ma': 'رأس الماء',
  nador: 'الناظور',
  'trois-fourches': 'رأس تروا فورش',
  'al-hoceima': 'الحسيمة',
  'cala-iris': 'كالا إيريس',
  jebha: 'الجبهة',
  'oued-laou': 'واد لاو',
  martil: 'مرتيل',
  mdiq: 'المضيق',
  fnideq: 'الفنيدق',
  'ksar-sghir': 'القصر الصغير',
  tanger: 'طنجة',
  'cap-spartel': 'رأس سبارتيل',
  asilah: 'أصيلة',
  larache: 'العرائش',
  'moulay-bousselham': 'مولاي بوسلهام',
  mehdia: 'المهدية',
  rabat: 'الرباط',
  temara: 'تمارة',
  skhirat: 'الصخيرات',
  bouznika: 'بوزنيقة',
  mohammedia: 'المحمدية',
  casablanca: 'الدار البيضاء',
  'dar-bouazza': 'دار بوعزة',
  'el-jadida': 'الجديدة',
  'sidi-abed': 'سيدي عابد',
  oualidia: 'الوليدية',
  'cap-beddouza': 'رأس بدوزة',
  safi: 'آسفي',
  'souira-kdima': 'سويرة القديمة',
  essaouira: 'الصويرة',
  'sidi-kaouki': 'سيدي كاوكي',
  imsouane: 'إمسوان',
  tamri: 'تامري',
  'cap-ghir': 'رأس غير',
  taghazout: 'تغازوت',
  anza: 'أنزا',
  agadir: 'أكادير',
  tifnit: 'تيفنيت',
  'sidi-rbat': 'سيدي الرباط',
  aglou: 'أكلو',
  mirleft: 'ميرلفت',
  legzira: 'لكزيرة',
  'sidi-ifni': 'سيدي إفني',
  'tan-tan': 'طانطان',
  akhfennir: 'أخفنير',
  tarfaya: 'طرفاية',
  'foum-el-oued': 'فم الواد',
  boujdour: 'بوجدور',
  dakhla: 'الداخلة',
};

const COMPASS: Record<Locale, readonly string[]> = {
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  fr: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
  ar: ['ش', 'شج', 'ق', 'جق', 'ج', 'جغ', 'غ', 'شغ'],
};

const COORD_LETTERS: Record<Locale, { n: string; s: string; e: string; w: string }> = {
  en: { n: 'N', s: 'S', e: 'E', w: 'W' },
  fr: { n: 'N', s: 'S', e: 'E', w: 'O' },
  ar: { n: 'ش', s: 'ج', e: 'ق', w: 'غ' },
};

export function spotName(name: string, slug: string, locale: Locale): string {
  if (locale === 'fr') return SPOT_NAMES_FR[slug] ?? name;
  if (locale === 'ar') return SPOT_NAMES_AR[slug] ?? name;
  return name;
}

/** 8-point compass, "from" direction, localised. */
export function compassName(deg: number, locale: Locale): string {
  if (!Number.isFinite(deg)) return '—';
  const i = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return COMPASS[locale][i];
}

/** Coordinates label, e.g. 35.13°N 2.24°W / 35,13°N 2,24°O / 35.13°ش 2.24°غ */
export function coordsLabel(lat: number, lon: number, locale: Locale): string {
  const letters = COORD_LETTERS[locale];
  const fmt = (v: number) => {
    const text = Math.abs(v).toFixed(2);
    return locale === 'fr' ? text.replace('.', ',') : text;
  };
  return `${fmt(lat)}°${lat >= 0 ? letters.n : letters.s} ${fmt(lon)}°${lon >= 0 ? letters.e : letters.w}`;
}
