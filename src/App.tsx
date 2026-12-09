import { useCallback, useEffect, useMemo, useState } from 'react';
import { CACHE_TTL_MS, fetchRaw, readCache, writeCache, type RawConditions } from './api';
import { resolveSpot } from './config';
import { buildConditions } from './lib/conditions';
import { fmtLongDate } from './lib/time';
import { NowCard } from './components/NowCard';
import { WeekCards } from './components/WeekCards';
import { AtAGlance } from './components/AtAGlance';
import { Planning } from './components/Planning';
import { TideCurve } from './components/TideCurve';
import { HourlyTable } from './components/HourlyTable';
import { SpotPicker } from './components/SpotPicker';
import { AboutData, Footer, HowToRead } from './components/Info';

type Status = 'loading' | 'ready' | 'error';

function readParam(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

function writeParam(name: string, value: string | null) {
  try {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
    window.history.replaceState(null, '', url);
  } catch {
    /* ignore */
  }
}

function coordsLabel(lat: number, lon: number): string {
  const la = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
  const lo = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
  return `${la} ${lo}`;
}

export default function App() {
  const [spotSlug, setSpotSlug] = useState<string>(() => readParam('spot') ?? 'casablanca');
  const spot = useMemo(() => resolveSpot(spotSlug), [spotSlug]);
  const [raw, setRaw] = useState<RawConditions | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [stale, setStale] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState<string>(() => readParam('day') ?? '');

  const load = useCallback(
    (isRefresh = false) => {
      let cancelled = false;
      const cached = readCache(spot);
      setStatus((s) => (cached ? s : 'loading'));
      if (cached && cached.ageMs < CACHE_TTL_MS) {
        setRaw(cached);
        setStatus('ready');
      }
      fetchRaw(spot)
        .then((r) => {
          if (cancelled) return;
          writeCache(spot, r);
          setRaw(r);
          setStale(false);
          setError(null);
          setStatus('ready');
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          if (isRefresh) return; // keep showing what we have
          if (cached) {
            setRaw(cached);
            setStale(Boolean(cached.ageMs >= CACHE_TTL_MS));
            setStatus('ready');
          } else {
            setError(err instanceof Error ? err.message : String(err));
            setStatus('error');
          }
        });
      return () => {
        cancelled = true;
      };
    },
    [spot],
  );

  useEffect(() => {
    setRaw(null);
    setDate(readParam('day') ?? '');
    return load(false);
  }, [load, spot]);

  useEffect(() => {
    const tick = () => {
      const cached = readCache(spot);
      if (!cached || cached.ageMs > CACHE_TTL_MS) load(true);
    };
    const id = window.setInterval(tick, CACHE_TTL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load, spot]);

  const conditions = useMemo(
    () => (raw ? buildConditions(raw, spot, date || undefined) : null),
    [raw, spot, date],
  );

  useEffect(() => {
    if (!conditions) return;
    document.title = `${spot.name} — sea conditions and tides`;
  }, [conditions, spot.name]);

  const selectDay = (next: string) => {
    setDate(next);
    writeParam('day', next);
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      /* ignore */
    }
  };

  const selectSpot = (slug: string) => {
    setSpotSlug(slug);
    writeParam('spot', slug);
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="app">
      <header className="site-head">
        <div className="wrap head-inner">
          <div className="brand">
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
            <div>
              <p className="brand-name">Sea conditions</p>
              <h1>
                {spot.name} <span className="coords">{spot.coast} · {coordsLabel(spot.lat, spot.lon)}</span>
              </h1>
            </div>
          </div>
          <div className="head-meta">
            <a className="head-link" href="/species.html">
              Fish guide
            </a>
            {conditions && (
              <span className={`status ${stale ? 'is-stale' : ''}`}>
                {stale ? 'Offline copy' : 'Live'} ·{' '}
                {new Date(conditions.fetchedAt).toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
              </span>
            )}
            <SpotPicker current={spot} onSelect={selectSpot} />
          </div>
        </div>
      </header>

      <main className="wrap">
        {status === 'loading' && (
          <div className="loading">
            <span className="spinner" aria-hidden="true" />
            <p>Loading the forecast…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="error">
            <h2>Could not load the forecast</h2>
            <p>{error}</p>
            <button type="button" onClick={() => load(false)}>
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && conditions && (
          <>
            <div className="day-nav" role="tablist" aria-label="Choose a day">
              {conditions.days.map((d) => (
                <button
                  key={d.date}
                  type="button"
                  role="tab"
                  aria-selected={d.date === conditions.selected.date}
                  className={`day-tab ${d.date === conditions.selected.date ? 'is-active' : ''}`}
                  onClick={() => selectDay(d.date)}
                >
                  {d.date === conditions.today.date ? 'Today' : fmtLongDate(d.date).split(' ')[0]}
                </button>
              ))}
            </div>

            <NowCard conditions={conditions} spot={spot} />

            <WeekCards
              conditions={conditions}
              selected={conditions.selected.date}
              onSelect={selectDay}
            />

            <AtAGlance day={conditions.selected} />

            <section className="section" aria-labelledby="curve-title">
              <div className="section-head">
                <h2 id="curve-title" className="sr-only">
                  Tide curve
                </h2>
              </div>
              <TideCurve day={conditions.selected} />
            </section>

            <Planning day={conditions.selected} />

            <HourlyTable day={conditions.selected} />

            <HowToRead spot={spot} />

            <AboutData spot={spot} />
          </>
        )}
      </main>

      <Footer spot={spot} />
    </div>
  );
}
