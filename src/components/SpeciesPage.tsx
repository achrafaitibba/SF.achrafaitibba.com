import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SpeciesEntry } from '../types-species';
import { COASTS, FAMILIES, MONTHS, MONTHS_LONG, SPECIES, statusClass } from '../data/species';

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

function monthLabel(month: number): string {
  return MONTHS_LONG[month - 1];
}

function MonthStrip({
  species,
  full = false,
}: {
  species: SpeciesEntry;
  full?: boolean;
}) {
  const { bestMonths, spawnMonths, closedMonths } = species;
  const label = [
    bestMonths.length ? `best ${bestMonths.map(monthLabel).join(', ')}` : '',
    spawnMonths.length ? `spawning ${spawnMonths.map(monthLabel).join(', ')}` : '',
    closedMonths.length ? `closed ${closedMonths.map(monthLabel).join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('; ');

  return (
    <span className={`months ${full ? 'is-full' : ''}`} role="img" aria-label={label || 'No season data'}>
      {MONTHS.map((month, i) => {
        const m = i + 1;
        const state = closedMonths.includes(m)
          ? 'is-closed'
          : spawnMonths.includes(m)
            ? 'is-spawn'
            : bestMonths.includes(m)
              ? 'is-best'
              : '';
        const stateLabel = closedMonths.includes(m)
          ? 'closed'
          : spawnMonths.includes(m)
            ? 'spawning'
            : bestMonths.includes(m)
              ? 'best'
              : 'not a peak month';
        return (
          <span key={month} className={`month ${state}`} title={`${monthLabel(m)} — ${stateLabel}`}>
            {month}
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

function SpeciesCard({ species, onOpen }: { species: SpeciesEntry; onOpen: (id: string) => void }) {
  const photo = species.photos[0];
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
            alt={`${species.english} (${species.scientific})`}
            loading="lazy"
            width={960}
            height={720}
          />
        ) : (
          <span className="species-photo-empty" aria-hidden="true">
            No photo
          </span>
        )}
        <span className={`species-status is-${statusClass(species.status)}`}>{species.status}</span>
      </span>

      <span className="species-card-body">
        <span className="species-family">{species.family}</span>
        <span className="species-name">{species.english}</span>
        <span className="species-sci">
          <i>{species.scientific}</i>
        </span>
        <span className="species-names">
          <span className="species-french">{species.french}</span>
          <span className="species-local" lang="ar" dir="rtl">
            {species.localNames.join(' · ')}
          </span>
        </span>

        <span className="species-facts">
          <span className="species-fact">
            <span className="fact-label">Min.</span>
            <span className="fact-value">{species.minSize}</span>
          </span>
          <span className="species-fact">
            <span className="fact-label">Depth</span>
            <span className="fact-value">{species.depth}</span>
          </span>
        </span>

        <MonthStrip species={species} />
        <span className="species-card-season">{species.season}</span>
        <span className="species-card-more">Full sheet →</span>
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
          aria-label="Close species sheet"
        >
          ×
        </button>

        <div className="species-modal-head">
          <div className="species-modal-photo">
            {photo ? (
              <img
                src={photo.photo}
                alt={`${species.english} (${species.scientific}) — photo ${photoIndex + 1} of ${photos.length}`}
              />
            ) : (
              <span className="species-photo-empty">No photo</span>
            )}

            {photos.length > 1 && (
              <div className="species-thumbs" role="group" aria-label="Photos of this species">
                {photos.map((p, i) => (
                  <button
                    key={p.photo}
                    type="button"
                    className={`species-thumb ${i === photoIndex ? 'is-active' : ''}`}
                    onClick={() => setPhotoIndex(i)}
                    aria-label={`Show photo ${i + 1} of ${photos.length}`}
                    aria-pressed={i === photoIndex}
                  >
                    <img src={p.photo} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            {photo && (
              <p className="photo-credit">
                Photo {photoIndex + 1} of {photos.length}:{' '}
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
            <h2 id="species-modal-title">{species.english}</h2>
            <p className="species-sci">
              <i>{species.scientific}</i>
            </p>
            <p className="species-modal-names">
              <span>{species.french}</span>
              <span lang="ar" dir="rtl">
                {species.localNames.join(' · ')}
              </span>
            </p>

            <div className="species-badges">
              <span className={`species-status is-${statusClass(species.status)}`}>{species.status}</span>
              <span className="species-badge">
                <span className="fact-label">Minimum</span> {species.minSize}
              </span>
              <span className="species-badge">
                <span className="fact-label">Depth</span> {species.depth}
              </span>
              <span className="species-badge">
                <span className="fact-label">Coast</span> {species.coasts.join(' · ')}
              </span>
              {species.iucn && (
                <span className="species-badge is-muted">
                  <span className="fact-label">IUCN</span> {species.iucn}
                </span>
              )}
            </div>

            <p className={`species-legal is-${statusClass(species.status)}`}>{species.legalNote}</p>
          </div>
        </div>

        <div className="species-season">
          <div className="species-season-head">
            <h3>The year</h3>
            <p className="season-legend">
              <span className="legend-key is-best" /> Best months
              <span className="legend-key is-spawn" /> Spawning — handle with care
              <span className="legend-key is-closed" /> Closed or protected
            </p>
          </div>
          <MonthStrip species={species} full />
          <p className="season-note">{species.season}</p>
        </div>

        <div className="species-details">
          <section>
            <h3>Where they hold</h3>
            <p>{species.habitat}</p>
          </section>
          <section>
            <h3>Best conditions</h3>
            <p>{species.conditions}</p>
          </section>
          <section>
            <h3>How to approach</h3>
            <p>{species.approach}</p>
          </section>
          <section>
            <h3>Telling it apart</h3>
            <p>{species.identification}</p>
          </section>
          <section>
            <h3>Before you shoot</h3>
            <p>{species.notes}</p>
          </section>
          <section>
            <h3>Names</h3>
            <p>
              English: {species.english} · French: {species.french} · Darija:{' '}
              <span lang="ar" dir="rtl">
                {species.localNames.join(' · ')}
              </span>
            </p>
          </section>
        </div>

        <p className="species-refs">
          Sources:{' '}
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
  target: string;
  slug?: string;
  note?: string;
}[] = [
  {
    names: 'الديب · الذيب',
    target: 'Grey triggerfish',
    slug: 'grey-triggerfish',
    note: 'The “wolf” name belongs to the triggerfish, not the seabass or the bluefish.',
  },
  {
    names: 'باديخو · باديشة · لاباديش',
    target: 'Goldblotch grouper',
    slug: 'goldblotch-grouper',
    note: 'Badiho is the Darija name; badèche is the French name used by divers.',
  },
  {
    names: 'اولاح · اولح · اولاغ',
    target: 'Leerfish',
    slug: 'leerfish',
    note: 'Also liche and balomette; the fast silver runner of the surf.',
  },
  {
    names: 'بولبرادع · بوبرادع · العسكري',
    target: 'Zebra seabream',
    slug: 'zebra-seabream',
    note: 'The broad-striped sar of deep walls, not the white seabream.',
  },
  {
    names: 'باجو · باجو أحمر',
    target: 'Common pandora',
    slug: 'common-pandora',
    note: 'The slim red pageot of sand and seagrass edges.',
  },
  {
    names: 'باجو روايال · شامة · الفريدي',
    target: 'Red porgy',
    slug: 'red-porgy',
    note: 'Regional usage varies: some ports use chama for the pandora and some for the porgy.',
  },
  {
    names: 'المعزة · معزة',
    target: 'Shi drum (and the other drums)',
    slug: 'shi-drum',
    note: 'المعزة covers several drums: shi drum, Canary drum and brown meagre (the book also lists fusca drum). This opens the shi drum; the other two have their own sheets.',
  },
  {
    names: 'القرب · القرب الأسود',
    target: 'Brown meagre',
    slug: 'brown-meagre',
    note: 'The 2010 official table uses القرب for meagre (Argyrosomus regius); on the coast it often means brown meagre (Sciaena umbra). Check the fish.',
  },
  {
    names: 'الحميل · تاقا',
    target: 'Striped seabream',
    slug: 'striped-seabream',
    note: 'The striped sand seabream; 20 cm minimum under the 2010 table.',
  },
  {
    names: 'زريقة',
    target: 'Several seabreams (gilthead, red porgy, black seabream)',
    note: 'The 2010 table uses زريقة ملكية for gilthead, زريقة for red porgy and زريقة رمادية for black seabream; the bare name is ambiguous.',
  },
  {
    names: 'راية',
    target: 'Rays (Mobula, Myliobatis and others)',
    note: 'Not a spearfishing target; several species are protected. Identify and release.',
  },
  {
    names: 'تريسينتي',
    target: 'Electric ray (Torpedo spp.)',
    note: 'Not a target, and it can give a serious shock. Leave it alone.',
  },
];

export function SpeciesPage() {
  const [query, setQuery] = useState('');
  const [coast, setCoast] = useState<'All' | 'Atlantic' | 'Mediterranean'>('All');
  const [family, setFamily] = useState('All');
  const [month, setMonth] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(() => readSpeciesParam());

  const selected = useMemo(
    () => SPECIES.find((s) => s.id === selectedId) ?? null,
    [selectedId],
  );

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
    return SPECIES.filter((s) => {
      if (coast !== 'All' && !s.coasts.includes(coast)) return false;
      if (family !== 'All' && s.family !== family) return false;
      if (month && !s.bestMonths.includes(month) && !s.spawnMonths.includes(month)) return false;
      if (!q) return true;
      const haystack = normalize(
        [
          s.english,
          s.french,
          s.scientific,
          s.family,
          ...s.localNames,
        ].join(' '),
      );
      return haystack.includes(q);
    });
  }, [query, coast, family, month]);

  return (
    <div className="app species-app">
      <header className="site-head">
        <div className="wrap head-inner">
          <a className="brand brand-link" href="/" aria-label="Back to sea conditions">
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
              <span className="brand-name">Sea conditions</span>
              <span className="brand-page">Fish of Morocco</span>
            </span>
          </a>
          <nav className="head-meta" aria-label="Sections">
            <a className="head-link" href="/">
              Forecast
            </a>
            <a className="head-link is-active" href="/species.html" aria-current="page">
              Fish guide
            </a>
          </nav>
        </div>
      </header>

      <main className="wrap species-main">
        <section className="species-hero">
          <p className="eyebrow">Morocco · {SPECIES.length} species and groups</p>
          <h1>The fish of the Moroccan coast</h1>
          <p className="species-lede">
            What you may meet between the Strait and Dakhla: the names used on the quay and in
            Darija, the legal minimum, the depth and ground each fish holds, the months worth
            hunting and how to approach it.
          </p>
          <div className="species-stats">
            <div>
              <strong>{SPECIES.length}</strong>
              <span>species and groups</span>
            </div>
            <div>
              <strong>2</strong>
              <span>seas — Atlantic and Mediterranean</span>
            </div>
            <div>
              <strong>12</strong>
              <span>months of season in every sheet</span>
            </div>
          </div>
          <p className="species-warning">
            The legal sizes are the 2010 official minima of decision 3083.09 of 29 December
            2009 (BO 5822, 18 March 2010), which replaced the 1988 size table — not sensible
            sizes to shoot. Protected and regulated species are marked. This is not legal
            advice: the maritime fisheries delegation has the last word.{' '}
            <a
              href="https://www.sgg.gov.ma/BO/bo_ar/2010/BO_5822_Ar.pdf"
              target="_blank"
              rel="noreferrer noopener"
            >
              Official 2010 table
            </a>
            .
          </p>
        </section>

        <section className="species-explorer" aria-labelledby="explorer-title">
          <h2 id="explorer-title" className="sr-only">
            Browse the species
          </h2>

          <div className="species-controls">
            <label className="species-search">
              <span className="sr-only">Search by name, Latin name or family</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a name, Latin name or family…"
              />
            </label>

            <div className="filter-chips" role="group" aria-label="Coast">
              {(['All', ...COASTS] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`filter-chip ${coast === c ? 'is-active' : ''}`}
                  aria-pressed={coast === c}
                  onClick={() => setCoast(c)}
                >
                  {c === 'All' ? 'Both coasts' : c}
                </button>
              ))}
            </div>

            <label className="species-select">
              <span>Family</span>
              <select value={family} onChange={(e) => setFamily(e.target.value)}>
                <option value="All">All families</option>
                {FAMILIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>

            <label className="species-select">
              <span>Month</span>
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                <option value={0}>All months</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {MONTHS_LONG[i]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="species-count" aria-live="polite">
            Showing <strong>{filtered.length}</strong> of {SPECIES.length} species
            {month > 0 && ` · ${MONTHS_LONG[month - 1]}`}
            {family !== 'All' && ` · ${family}`}
          </p>

          {filtered.length === 0 ? (
            <p className="species-empty">
              Nothing matches that. Try a shorter search, or clear the filters.
            </p>
          ) : (
            <div className="species-grid">
              {filtered.map((s) => (
                <SpeciesCard key={s.id} species={s} onOpen={open} />
              ))}
            </div>
          )}
        </section>

        <section className="species-notes">
          <h2>How to read a sheet</h2>
          <div className="species-notes-grid">
            <div>
              <h3>Legal size</h3>
              <p>
                From decision 3083.09 of 29 December 2009 (BO 5822, 18 March 2010), which
                amended order no. 1154-88 and replaced its size table. It is a marketable
                size, set for the trade, and often still below the size at which the fish
                first spawns. The older 1988 figures (14 cm seabream, 15 cm gilthead, 12 cm
                dentex) still circulate in older guides and are lower. “No minimum listed”
                means the species is absent from the current table — a gap in the text, not
                permission.
              </p>
            </div>
            <div>
              <h3>Season</h3>
              <p>
                The green months are when the species is worth targeting on the Moroccan
                coast; amber is its spawning period, when the fish is most vulnerable; red is
                a closure or a protected species. Spawning months differ between the
                Mediterranean, the Atlantic and the Sahara, so treat them as indications.
              </p>
            </div>
            <div>
              <h3>Depth and ground</h3>
              <p>
                Depths are the working range for a spearo, not the species' absolute limit.
                “Surge zone” means the white water where the swell breaks; “blue water” means
                open sea off the drop-off, where a boat and a float line are needed.
              </p>
            </div>
            <div>
              <h3>What this page is not</h3>
              <p>
                Not a stock assessment and not a promise. The biology comes from published
                studies, mostly outside Morocco; the local seasons are practice, not
                measurements. Log your own water — it is the only data that knows your spot.
              </p>
            </div>
          </div>
        </section>

        <section className="species-names-guide" aria-labelledby="names-title">
          <div className="section-head">
            <div>
              <h2 id="names-title">Darija names, and where they belong</h2>
              <p className="muted">
                The names that cause the most confusion, with the species they actually
                describe. Usage changes from port to port — if your coast says it
                differently, that belongs in the sheet.
              </p>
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
                      {row.target}
                    </button>
                  ) : (
                    <span>{row.target}</span>
                  )}
                  {row.note && <span className="name-note">{row.note}</span>}
                </p>
              </div>
            ))}
          </div>
          <p className="species-sources">
            Names and sizes were checked against the{' '}
            <a
              href="https://www.sgg.gov.ma/BO/bo_ar/2010/BO_5822_Ar.pdf"
              target="_blank"
              rel="noreferrer noopener"
            >
              official 2010 size table (BO 5822)
            </a>{' '}
            and the{' '}
            <a
              href="https://pecheurs.ma/livre_peche_Abdennasser_Elmounjid_01.pdf#page=260"
              target="_blank"
              rel="noreferrer noopener"
            >
              El Mounjid fisheries book (p. 260)
            </a>
            ; the{' '}
            <a
              href="https://medpan.org/sites/default/files/media/downloads/multifaceted_analysis_of_the_artisanal_fishery_within_the_future_mpa_jabal_moussa.pdf#page=64"
              target="_blank"
              rel="noreferrer noopener"
            >
              Jabal Moussa artisanal-fishery thesis
            </a>{' '}
            is included for regional context. Where sources disagree, the 2010 table wins
            for size and the local name is kept with a note.
          </p>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p>
            <strong>Fish guide for the Moroccan coast.</strong> Legal sizes from decision
            3083.09 (2010), which amended order no. 1154-88. Biology and seasons are
            indications, not measurements.
          </p>
          <p className="small">
            Photographs come from Wikimedia Commons and iNaturalist under the licence
            stated on each sheet, with the author credited. Fish data sources are linked on
            every sheet.
          </p>
          <p className="small muted">
            <a href="/">Sea conditions and the spearfishing forecast</a> · Never dive alone ·
            Check the regulations with your delegation before you get in.
          </p>
        </div>
      </footer>

      {selected && <SpeciesModal species={selected} onClose={close} />}
    </div>
  );
}
