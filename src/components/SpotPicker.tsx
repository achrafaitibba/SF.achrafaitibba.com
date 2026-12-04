import { useEffect, useMemo, useRef, useState } from 'react';
import { spotsByCoast, type SpotConfig } from '../config';

interface Props {
  current: SpotConfig;
  onSelect: (slug: string) => void;
}

export function SpotPicker({ current, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const groups = useMemo(() => spotsByCoast(), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const id = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(id);
    };
  }, [open]);

  const q = query.trim().toLowerCase();
  const filtered = groups
    .map((g) => ({
      coast: g.coast,
      spots: q ? g.spots.filter((s) => s.name.toLowerCase().includes(q) || s.slug.includes(q)) : g.spots,
    }))
    .filter((g) => g.spots.length > 0);

  return (
    <>
      <button type="button" className="spot-button" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="spot-button-label">Location</span>
        <span className="spot-button-name">{current.name}</span>
        <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Choose a location"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2>Choose a location</h2>
              <button type="button" className="modal-close" onClick={() => setOpen(false)} aria-label="Close">
                ×
              </button>
            </div>
            <input
              ref={inputRef}
              className="modal-search"
              type="search"
              placeholder="Search for a location"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="modal-list">
              {filtered.map((g) => (
                <div key={g.coast} className="modal-group">
                  <p className="modal-coast">{g.coast}</p>
                  <div className="modal-spots">
                    {g.spots.map((s) => (
                      <button
                        key={s.slug}
                        type="button"
                        className={`modal-spot ${s.slug === current.slug ? 'is-active' : ''}`}
                        onClick={() => {
                          onSelect(s.slug);
                          setOpen(false);
                          setQuery('');
                        }}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {filtered.length === 0 && <p className="muted">No location matches.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
