import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SpeciesEntry } from '../types-species';
import {
  COASTS,
  FAMILIES,
  SPECIES,
  familyLabel,
  localizeSpecies,
  statusClass,
  statusKey,
} from '../data/species';
import { useI18n, type TranslationKey } from '../i18n';
import { LanguagePicker } from './LanguagePicker';

function readSpeciesParam(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get('fish');
  } catch {
    return null;
  }
}

function writeSpeciesParam(id: string | null) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('fish', id);
    else url.searchParams.delete('fish');
    window.history.replaceState(null, '', url);
  } catch {
    /* ignore */
  }
}

function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const MONTH_INDEXES = Array.from({ length: 12 }, (_, i) => i + 1);

function MonthStrip({ species, full = false }: { species: SpeciesEntry; full?: boolean }) {
  const { t, formatMonthLong } = useI18n();
  const { bestMonths, spawnMonths, closedMonths } = species;
  const label = [
    bestMonths.length
      ? `${t('species.monthBest')} ${bestMonths.map((m) => formatMonthLong(m - 1)).join(', ')}`
      : '',
    spawnMonths.length
      ? `${t('species.monthSpawn')} ${spawnMonths.map((m) => formatMonthLong(m - 1)).join(', ')}`
      : '',
    closedMonths.length
      ? `${t('species.monthClosed')} ${closedMonths.map((m) => formatMonthLong(m - 1)).join(', ')}`
      : '',
  ]
    .filter(Boolean)
    .join('; ');

  return (
    <span
      className={`months ${full ? 'is-full' : ''}`}
      role="img"
      aria-label={label || t('species.noSeason')}
    >
      {MONTH_INDEXES.map((m) => {
        const state = closedMonths.includes(m)
          ? 'is-closed'
          : spawnMonths.includes(m)
            ? 'is-spawn'
            : bestMonths.includes(m)
              ? 'is-best'
              : '';
        const stateLabel = closedMonths.includes(m)
          ? t('species.monthClosed')
          : spawnMonths.includes(m)
            ? t('species.monthSpawn')
            : bestMonths.includes(m)
              ? t('species.monthBest')
              : t('species.monthNotPeak');
        return (
          <span
            key={m}
            className={`month ${state}`}
            title={`${formatMonthLong(m - 1)} — ${stateLabel}`}
          >
            {m}
          </span>
        );
      })}
    </span>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function SpeciesCard({
  species,
  onOpen,
}: {
  species: SpeciesEntry;
  onOpen: (id: string) => void;
}) {
  const { t, locale } = useI18n();
  const photo = species.photos[0];
  const localNames = locale === 'ar' ? species.localNames.slice(1) : species.localNames;
  return (
    <button
      type="button"
      className="species-card"
      onClick={() => onOpen(species.id)}
      aria-haspopup="dialog"
    >
      <span className="species-photo">
        {photo ? (
          <img
            src={photo.photo}
            alt={`${species.displayName} (${species.scientific})`}
            loading="lazy"
            width={960}
            height={720}
          />
        ) : (
          <span className="species-photo-empty" aria-hidden="true">
            {t('species.noPhoto')}
          </span>
        )}
        <span className={`species-status is-${statusClass(species.status)}`}>
          {t(statusKey(species.status))}
        </span>
      </span>

      <span className="species-card-body">
        <span className="species-family">{species.family}</span>
        <span className="species-name">{species.displayName}</span>
        <span className="species-sci">
          <i dir="ltr">{species.scientific}</i>
        </span>
        <span className="species-names">
          <span className="species-french">{species.secondaryName}</span>
          {localNames.length > 0 && (
            <span className="species-local" lang="ar" dir="rtl">
              {localNames.join(' · ')}
            </span>
          )}
        </span>

        <span className="species-facts">
          <span className="species-fact">
            <span className="fact-label">{t('species.cardMin')}</span>
            <span className="fact-value">{species.minSize}</span>
          </span>
          <span className="species-fact">
            <span className="fact-label">{t('species.cardDepth')}</span>
            <span className="fact-value">{species.depth}</span>
          </span>
        </span>

        <MonthStrip species={species} />
        <span className="species-card-season">{species.season}</span>
        <span className="species-card-more">{t('species.cardMore')}</span>
      </span>
    </button>
  );
}

function SpeciesModal({
  species,
  onClose,
}: {
  species: SpeciesEntry;
  onClose: () => void;
}) {
  const { t, locale, coastName } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    setPhotoIndex(0);
  }, [species.id]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const photos = species.photos;
  const photo = photos[photoIndex] ?? photos[0] ?? null;
  const localNames = locale === 'ar' ? species.localNames.slice(1) : species.localNames;

  return (
    <div className="species-modal-backdrop" onMouseDown={onClose}>
      <div
        className="species-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="species-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="species-modal-close"
          onClick={onClose}
          aria-label={t('species.closeSheet')}
        >
          ×
        </button>

        <div className="species-modal-head">
          <div className="species-modal-photo">
            {photo ? (
              <img
                src={photo.photo}
                alt={`${species.displayName} (${species.scientific}) — ${t('species.photoCredit', {
                  i: photoIndex + 1,
                  n: photos.length,
                })}`}
              />
            ) : (
              <span className="species-photo-empty">{t('species.noPhoto')}</span>
            )}

            {photos.length > 1 && (
              <div className="species-thumbs" role="group" aria-label={t('species.photosGroup')}>
                {photos.map((p, i) => (
                  <button
                    key={p.photo}
                    type="button"
                    className={`species-thumb ${i === photoIndex ? 'is-active' : ''}`}
                    onClick={() => setPhotoIndex(i)}
                    aria-label={t('species.showPhoto', { i: i + 1, n: photos.length })}
                    aria-pressed={i === photoIndex}
                  >
                    <img src={p.photo} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            {photo && (
              <p className="photo-credit">
                {t('species.photoCredit', { i: photoIndex + 1, n: photos.length })}{' '}
                <a href={photo.sourceUrl} target="_blank" rel="noreferrer noopener">
                  {photo.author}
                </a>{' '}
                ·{' '}
                {photo.licenseUrl ? (
                  <a href={photo.licenseUrl} target="_blank" rel="noreferrer noopener">
                    {photo.license}
                  </a>
                ) : (
                  photo.license
                )}
              </p>
            )}
          </div>

          <div className="species-modal-intro">
            <p className="eyebrow">{species.family}</p>
            <h2 id="species-modal-title">{species.displayName}</h2>
            <p className="species-sci">
              <i dir="ltr">{species.scientific}</i>
            </p>
            <p className="species-modal-names">
              <span>{species.secondaryName}</span>
              {localNames.length > 0 && (
                <span lang="ar" dir="rtl">
                  {localNames.join(' · ')}
                </span>
              )}
            </p>

            <div className="species-badges">
              <span className={`species-status is-${statusClass(species.status)}`}>
                {t(statusKey(species.status))}
              </span>
              <span className="species-badge">
                <span className="fact-label">{t('species.minimum')}</span> {species.minSize}
              </span>
              <span className="species-badge">
                <span className="fact-label">{t('species.depthBadge')}</span> {species.depth}
              </span>
              <span className="species-badge">
                <span className="fact-label">{t('species.coastBadge')}</span>{' '}
                {species.coasts.map((c) => coastName(c)).join(' · ')}
              </span>
              {species.iucn && (
                <span className="species-badge is-muted">
                  <span className="fact-label">{t('species.iucn')}</span> {species.iucn}
                </span>
              )}
            </div>

            <p className={`species-legal is-${statusClass(species.status)}`}>{species.legalNote}</p>
          </div>
        </div>

        <div className="species-season">
          <div className="species-season-head">
            <h3>{t('species.year')}</h3>
            <p className="season-legend">
              <span className="legend-key is-best" /> {t('species.legendBest')}
              <span className="legend-key is-spawn" /> {t('species.legendSpawn')}
              <span className="legend-key is-closed" /> {t('species.legendClosed')}
            </p>
          </div>
          <MonthStrip species={species} full />
          <p className="season-note">{species.season}</p>
        </div>

        <div className="species-details">
          <section>
            <h3>{t('species.where')}</h3>
            <p>{species.habitat}</p>
          </section>
          <section>
            <h3>{t('species.bestConditions')}</h3>
            <p>{species.conditions}</p>
          </section>
          <section>
            <h3>{t('species.approach')}</h3>
            <p>{species.approach}</p>
          </section>
          <section>
            <h3>{t('species.identification')}</h3>
            <p>{species.identification}</p>
          </section>
          <section>
            <h3>{t('species.beforeShoot')}</h3>
            <p>{species.notes}</p>
          </section>
          <section>
            <h3>{t('species.names')}</h3>
            <p>
              {t('species.english')}: {species.english} · {t('species.french')}: {species.french}{' '}
              · {t('species.darija')}:{' '}
              {localNames.length > 0 && (
                <span lang="ar" dir="rtl">
                  {localNames.join(' · ')}
                </span>
              )}
            </p>
          </section>
        </div>

        <p className="species-refs">
          {t('species.sources')}:{' '}
          {species.refs.map((ref, i) => (
            <span key={ref}>
              {i > 0 && ' · '}
              <a href={ref} target="_blank" rel="noreferrer noopener">
                {hostOf(ref)}
              </a>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

const NAME_GUIDE: {
  names: string;
  targetKey: TranslationKey;
  noteKey: TranslationKey;
  slug?: string;
}[] = [
  {
    names: 'الديب · الذيب',
    targetKey: 'species.guide1Target',
    noteKey: 'species.guide1Note',
    slug: 'grey-triggerfish',
  },
  {
    names: 'باديخو · باديشة · لاباديش',
    targetKey: 'species.guide2Target',
    noteKey: 'species.guide2Note',
    slug: 'goldblotch-grouper',
  },
  {
    names: 'اولاح · اولح · اولاغ',
    targetKey: 'species.guide3Target',
    noteKey: 'species.guide3Note',
    slug: 'leerfish',
  },
  {
    names: 'بولبرادع · بوبرادع · العسكري',
    targetKey: 'species.guide4Target',
    noteKey: 'species.guide4Note',
    slug: 'zebra-seabream',
  },
  {
    names: 'باجو · باجو أحمر',
    targetKey: 'species.guide5Target',
    noteKey: 'species.guide5Note',
    slug: 'common-pandora',
  },
  {
    names: 'باجو روايال · شامة · الفريدي',
    targetKey: 'species.guide6Target',
    noteKey: 'species.guide6Note',
    slug: 'red-porgy',
  },
  {
    names: 'المعزة · معزة',
    targetKey: 'species.guide7Target',
    noteKey: 'species.guide7Note',
    slug: 'shi-drum',
  },
  {
    names: 'القرب · القرب الأسود',
    targetKey: 'species.guide8Target',
    noteKey: 'species.guide8Note',
    slug: 'brown-meagre',
  },
  {
    names: 'الحميل · تاقا',
    targetKey: 'species.guide9Target',
    noteKey: 'species.guide9Note',
    slug: 'striped-seabream',
  },
  {
    names: 'زريقة',
    targetKey: 'species.guide10Target',
    noteKey: 'species.guide10Note',
  },
  {
    names: 'راية',
    targetKey: 'species.guide11Target',
    noteKey: 'species.guide11Note',
  },
  {
    names: 'تريسينتي',
    targetKey: 'species.guide12Target',
    noteKey: 'species.guide12Note',
  },
];

export function SpeciesPage() {
  const { locale, t, formatMonthLong, coastName } = useI18n();
  const [query, setQuery] = useState('');
  const [coast, setCoast] = useState<'All' | 'Atlantic' | 'Mediterranean'>('All');
  const [family, setFamily] = useState('All');
  const [month, setMonth] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(() => readSpeciesParam());

  const collator = useMemo(
    () => new Intl.Collator(locale === 'ar' ? 'ar' : locale === 'fr' ? 'fr' : 'en', { sensitivity: 'base' }),
    [locale],
  );

  const localized = useMemo(
    () =>
      SPECIES.map((s) => localizeSpecies(s, locale)).sort((a, b) =>
        collator.compare(a.displayName, b.displayName),
      ),
    [locale, collator],
  );

  const familyOptions = useMemo(
    () =>
      FAMILIES.map((f) => ({ value: f, label: familyLabel(f, locale) })).sort((a, b) =>
        collator.compare(a.label, b.label),
      ),
    [locale, collator],
  );

  const selected = useMemo(
    () => localized.find((s) => s.id === selectedId) ?? null,
    [localized, selectedId],
  );

  useEffect(() => {
    document.title = t('meta.speciesTitle');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('meta.speciesDescription'));
  }, [t]);

  const open = (id: string) => {
    setSelectedId(id);
    writeSpeciesParam(id);
  };

  const close = useCallback(() => {
    setSelectedId(null);
    writeSpeciesParam(null);
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return localized.filter((s) => {
      if (coast !== 'All' && !s.coasts.includes(coast)) return false;
      if (family !== 'All' && s.familyKey !== family) return false;
      if (month && !s.bestMonths.includes(month) && !s.spawnMonths.includes(month)) return false;
      if (!q) return true;
      const haystack = normalize(
        [
          s.displayName,
          s.secondaryName,
          s.english,
          s.french,
          s.scientific,
          s.family,
          ...s.localNames,
        ].join(' '),
      );
      return haystack.includes(q);
    });
  }, [query, coast, family, month, localized]);

  const familyValueLabel =
    family === 'All'
      ? t('species.allFamilies')
      : familyOptions.find((o) => o.value === family)?.label ?? family;

  return (
    <div className="app species-app">
      <header className="site-head">
        <div className="wrap head-inner">
          <a className="brand brand-link" href="/" aria-label={t('header.backToSea')}>
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="28" height="28">
                <path
                  d="M3 21c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="23" cy="10" r="3.4" fill="currentColor" />
              </svg>
            </span>
            <span>
              <span className="brand-name">{t('header.brand')}</span>
              <span className="brand-page">{t('species.brandPage')}</span>
            </span>
          </a>
          <nav className="head-meta" aria-label={t('header.sections')}>
            <a className="head-link" href="/">
              {t('header.forecast')}
            </a>
            <a className="head-link is-active" href="/species.html" aria-current="page">
              {t('header.fishGuide')}
            </a>
            <LanguagePicker />
          </nav>
        </div>
      </header>

      <main className="wrap species-main">
        <section className="species-hero">
          <p className="eyebrow">{t('species.heroEyebrow', { n: SPECIES.length })}</p>
          <h1>{t('species.title')}</h1>
          <p className="species-lede">{t('species.lede')}</p>
          <div className="species-stats">
            <div>
              <strong>{SPECIES.length}</strong>
              <span>{t('species.statSpecies')}</span>
            </div>
            <div>
              <strong>2</strong>
              <span>{t('species.statSeas')}</span>
            </div>
            <div>
              <strong>12</strong>
              <span>{t('species.statMonths')}</span>
            </div>
          </div>
          <p className="species-warning">
            {t('species.warning')}{' '}
            <a
              href="https://www.sgg.gov.ma/BO/bo_ar/2010/BO_5822_Ar.pdf"
              target="_blank"
              rel="noreferrer noopener"
            >
              {t('species.warningLink')}
            </a>
            .
          </p>
        </section>

        <section className="species-explorer" aria-labelledby="explorer-title">
          <h2 id="explorer-title" className="sr-only">
            {t('species.explorerTitle')}
          </h2>

          <div className="species-controls">
            <label className="species-search">
              <span className="sr-only">{t('species.searchSr')}</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('species.searchPlaceholder')}
              />
            </label>

            <div className="filter-chips" role="group" aria-label={t('species.coastGroup')}>
              {(['All', ...COASTS] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`filter-chip ${coast === c ? 'is-active' : ''}`}
                  aria-pressed={coast === c}
                  onClick={() => setCoast(c)}
                >
                  {c === 'All' ? t('species.bothCoasts') : coastName(c)}
                </button>
              ))}
            </div>

            <label className="species-select">
              <span>{t('species.family')}</span>
              <select value={family} onChange={(e) => setFamily(e.target.value)}>
                <option value="All">{t('species.allFamilies')}</option>
                {familyOptions.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="species-select">
              <span>{t('species.month')}</span>
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                <option value={0}>{t('species.allMonths')}</option>
                {MONTH_INDEXES.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLong(m - 1)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="species-count" aria-live="polite">
            {t('species.showing', { shown: filtered.length, total: SPECIES.length })}
            {month > 0 && ` · ${formatMonthLong(month - 1)}`}
            {family !== 'All' && ` · ${familyValueLabel}`}
          </p>

          {filtered.length === 0 ? (
            <p className="species-empty">{t('species.empty')}</p>
          ) : (
            <div className="species-grid">
              {filtered.map((s) => (
                <SpeciesCard key={s.id} species={s} onOpen={open} />
              ))}
            </div>
          )}
        </section>

        <section className="species-notes">
          <h2>{t('species.readTitle')}</h2>
          <div className="species-notes-grid">
            <div>
              <h3>{t('species.legalTitle')}</h3>
              <p>{t('species.legalText')}</p>
            </div>
            <div>
              <h3>{t('species.seasonTitle')}</h3>
              <p>{t('species.seasonText')}</p>
            </div>
            <div>
              <h3>{t('species.depthTitle')}</h3>
              <p>{t('species.depthText')}</p>
            </div>
            <div>
              <h3>{t('species.notTitle')}</h3>
              <p>{t('species.notText')}</p>
            </div>
          </div>
        </section>

        <section className="species-names-guide" aria-labelledby="names-title">
          <div className="section-head">
            <div>
              <h2 id="names-title">{t('species.namesTitle')}</h2>
              <p className="muted">{t('species.namesIntro')}</p>
            </div>
          </div>
          <div className="name-grid">
            {NAME_GUIDE.map((row) => (
              <div className="name-row" key={row.names}>
                <p className="name-ar" lang="ar" dir="rtl">
                  {row.names}
                </p>
                <p className="name-target">
                  {row.slug ? (
                    <button type="button" onClick={() => open(row.slug!)}>
                      {t(row.targetKey)}
                    </button>
                  ) : (
                    <span>{t(row.targetKey)}</span>
                  )}
                  <span className="name-note">{t(row.noteKey)}</span>
                </p>
              </div>
            ))}
          </div>
          <p className="species-sources">
            {t('species.sourcesBefore')}
            <a
              href="https://www.sgg.gov.ma/BO/bo_ar/2010/BO_5822_Ar.pdf"
              target="_blank"
              rel="noreferrer noopener"
            >
              {t('species.sourcesTable')}
            </a>
            {t('species.sourcesMiddle')}
            <a
              href="https://pecheurs.ma/livre_peche_Abdennasser_Elmounjid_01.pdf#page=260"
              target="_blank"
              rel="noreferrer noopener"
            >
              {t('species.sourcesBook')}
            </a>
            {t('species.sourcesAfterBook')}
            <a
              href="https://medpan.org/sites/default/files/media/downloads/multifaceted_analysis_of_the_artisanal_fishery_within_the_future_mpa_jabal_moussa.pdf#page=64"
              target="_blank"
              rel="noreferrer noopener"
            >
              {t('species.sourcesThesis')}
            </a>
            {t('species.sourcesAfter')}
          </p>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p>
            <strong>{t('species.footerTitle')}</strong> {t('species.footerText')}
          </p>
          <p className="small">{t('species.footerPhotos')}</p>
          <p className="small muted">
            <a href="/">{t('species.footerLink')}</a> ·{' '}
            {t('species.footerDisclaimer')}
          </p>
        </div>
      </footer>

      {selected && <SpeciesModal species={selected} onClose={close} />}
    </div>
  );
}
