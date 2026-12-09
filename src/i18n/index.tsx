import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ar } from './ar';
import { en, type TranslationKey } from './en';
import { fr } from './fr';
import { BCP47, type Locale } from './types';
import { compassName, coordsLabel, spotName } from './places';
import { timeOf } from '../lib/format';

export type { Locale, TranslationKey };
export { LOCALES } from './types';
export { compassName, coordsLabel, spotName } from './places';

const DICTS: Record<Locale, Record<TranslationKey, string>> = { en, fr, ar };
const STORAGE_KEY = 'sf:lang';

function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'fr' || value === 'ar';
}

/** The saved choice first, then the browser language. The URL is never used. */
export function getInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* storage disabled */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  for (const tag of nav) {
    if (!tag) continue;
    if (tag.toLowerCase().startsWith('fr')) return 'fr';
    if (tag.toLowerCase().startsWith('ar')) return 'ar';
  }
  return 'en';
}

/** Set <html lang> and <html dir> before the first paint. */
export function applyLocale(locale: Locale): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value == null ? match : String(value);
  });
}

function dayDate(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export interface I18nValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  formatLongDate: (date: string) => string;
  formatShortDate: (date: string) => string;
  formatWeekday: (date: string) => string;
  formatWeekdayShort: (date: string) => string;
  formatDayNum: (date: string) => string;
  formatMonthLong: (monthIndex: number) => string;
  formatMonthShort: (monthIndex: number) => string;
  formatDuration: (minutes: number) => string;
  formatDateTime: (ms: number) => string;
  /** HH:MM plus an explicit UTC label. */
  formatClock: (ms: number) => string;
  /** 07:00 – 08:30 UTC, with one label for the range. */
  formatClockRange: (start: number, end: number) => string;
  /** One decimal, with the French comma separator. */
  n1: (v: number) => string;
  /** Two decimals, with the French comma separator. */
  n2: (v: number) => string;
  spotName: (name: string, slug: string) => string;
  coastName: (coast: string) => string;
  compass: (deg: number) => string;
  coordsLabel: (lat: number, lon: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  /** Test/preview override; the app detects the locale from the URL and browser. */
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? getInitialLocale);

  useEffect(() => {
    applyLocale(locale);
  }, [locale]);

  // Old shared links may still carry ?lang=...; the dropdown is the only control
  // now, so drop the parameter instead of letting it linger in the address bar.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.delete('lang');
        window.history.replaceState(null, '', url);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    applyLocale(next);
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage disabled */
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      const dict = DICTS[locale] ?? en;
      return interpolate(dict[key] ?? en[key] ?? key, params);
    },
    [locale],
  );

  const value = useMemo<I18nValue>(() => {
    const tag = BCP47[locale];
    const base = { timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' } as const;
    const longDate = new Intl.DateTimeFormat(tag, {
      ...base,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    const shortDate = new Intl.DateTimeFormat(tag, {
      ...base,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    const weekday = new Intl.DateTimeFormat(tag, { ...base, weekday: 'long' });
    const weekdayShort = new Intl.DateTimeFormat(tag, { ...base, weekday: 'short' });
    const monthLong = new Intl.DateTimeFormat(tag, { ...base, month: 'long' });
    const monthShort = new Intl.DateTimeFormat(tag, { ...base, month: 'short' });
    const dayNum = new Intl.NumberFormat(tag, { useGrouping: false, numberingSystem: 'latn' });
    const dateTime = new Intl.DateTimeFormat(tag, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    });

    const formatDuration = (minutes: number) => {
      const h = Math.floor(minutes / 60);
      const m = Math.round(minutes % 60);
      return t('planning.duration', { h, m: pad2(m) });
    };

    const n1 = (v: number) => {
      const text = (Math.round(v * 10) / 10).toFixed(1);
      return locale === 'fr' ? text.replace('.', ',') : text;
    };

    const n2 = (v: number) => {
      const text = v.toFixed(2);
      return locale === 'fr' ? text.replace('.', ',') : text;
    };

    return {
      locale,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      setLocale,
      t,
      formatLongDate: (date) => longDate.format(dayDate(date)),
      formatShortDate: (date) => shortDate.format(dayDate(date)),
      formatWeekday: (date) => weekday.format(dayDate(date)),
      formatWeekdayShort: (date) => weekdayShort.format(dayDate(date)),
      formatDayNum: (date) => dayNum.format(dayDate(date).getUTCDate()),
      formatMonthLong: (monthIndex) => monthLong.format(new Date(Date.UTC(2026, monthIndex, 15))),
      formatMonthShort: (monthIndex) =>
        monthShort.format(new Date(Date.UTC(2026, monthIndex, 15))),
      formatDuration,
      formatDateTime: (ms) => dateTime.format(new Date(ms)),
      formatClock: (ms) => `${timeOf(ms)} ${t('time.utc')}`,
      formatClockRange: (start, end) => `${timeOf(start)} – ${timeOf(end)} ${t('time.utc')}`,
      n1,
      n2,
      spotName: (name, slug) => spotName(name, slug, locale),
      coastName: (coast) => t(`coast.${coast}` as TranslationKey),
      compass: (deg) => compassName(deg, locale),
      coordsLabel: (lat, lon) => coordsLabel(lat, lon, locale),
    };
  }, [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
