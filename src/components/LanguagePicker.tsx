import { LOCALES, useI18n, type Locale } from '../i18n';

/** Compact three-language selector, shared by the forecast and species pages. */
export function LanguagePicker({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  return (
    <label className={`lang-picker ${className}`}>
      <span className="sr-only">{t('header.language')}</span>
      <select
        className="lang-select"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={t('header.language')}
      >
        {LOCALES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
