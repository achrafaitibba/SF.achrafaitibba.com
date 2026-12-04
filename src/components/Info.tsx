import type { SpotConfig } from '../config';

export function HowToRead({ spot }: { spot: SpotConfig }) {
  return (
    <section className="section info" aria-labelledby="read-title">
      <div className="section-head">
        <h2 id="read-title">How to read these numbers</h2>
      </div>
      <dl className="info-grid">
        <div>
          <dt>Swell</dt>
          <dd>
            Significant height of the ground swell: the average of the highest third of the
            waves. The biggest ones run well above it.
          </dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>
            Seconds between two crests. A long period means clean, readable swell; a short
            one means a confused sea.
          </dd>
        </div>
        <div>
          <dt>Chop</dt>
          <dd>
            The waves raised by the local wind. This is what stirs the bottom and destroys
            visibility — far more than the swell does.
          </dd>
        </div>
        <div>
          <dt>Current</dt>
          <dd>
            Surface drift. Beyond roughly 1 km/h it becomes real work to hold a position,
            even on a flat sea.
          </dd>
        </div>
        <div>
          <dt>Tide</dt>
          <dd>
            Height above chart datum, as in tide tables. Times and heights are computed
            from an open numerical model calibrated against the official predictions for
            the port of {spot.name}; treat them as indicative, not official.
          </dd>
        </div>
        <div>
          <dt>Visibility</dt>
          <dd>
            Never measured anywhere. It is inferred here from chop, swell and wind — judge
            it on the spot.
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function Footer({ spot }: { spot: SpotConfig }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>
          <strong>Sea conditions for {spot.name}.</strong> Wave, wind, water and current
          data by{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer noopener">
            Open-Meteo
          </a>{' '}
          (CC BY 4.0), from the Météo-France MFWAM / SMOC and DWD models.
        </p>
        <p className="small">
          Sea conditions are a forecast, not a guarantee. Tides are computed from an open
          model and are not official predictions — never use this page for navigation.
          Never dive alone.
        </p>
        <p className="small muted">
          Updated {new Date().toLocaleString('en-GB', { hour12: false })} · forecasts
          refresh roughly every 30 minutes.
        </p>
      </div>
    </footer>
  );
}
