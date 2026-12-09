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
            Height above chart datum, as in tide tables. Times and heights are computed from
            an open numerical model calibrated against the official predictions for the port
            of {spot.name}; treat them as indicative, not official.
          </dd>
        </div>
        <div>
          <dt>Visibility</dt>
          <dd>
            Never measured anywhere. The figure shown is inferred from chop, swell, wind and
            current with a simple published rule — judge it on the spot.
          </dd>
        </div>
        <div>
          <dt>Fish activity</dt>
          <dd>
            A relative index from 1 (nothing moving) to 5 (peak feeding). It combines sun
            height (dawn and dusk peaks, 45 %), a slack-centred tide phase (35 %) and water
            temperature (20 %). The Mediterranean drops the tide term, where the tide is
            negligible. Deep-night values stay low but are not zeroed; the table marks
            rows outside the legal daylight window. Dawn and dusk can still peak just
            outside sunrise–sunset. It is not a count of fish.
          </dd>
        </div>
        <div>
          <dt>Hunt window</dt>
          <dd>
            A daylight window around each high or low water, about an hour before and after
            the turn, narrowed at spring tides and lengthened at neaps. It blends the
            weather rating with the fish index. The “when to get in” card gives the best
            window of the day; it is guidance, not a guarantee.
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function AboutData({ spot }: { spot: SpotConfig }) {
  return (
    <section className="section info" aria-labelledby="about-title">
      <div className="section-head">
        <h2 id="about-title">Where every number comes from</h2>
        <p className="muted">Nothing on this page is typed in by hand: the forecast is fetched live.</p>
      </div>
      <div className="about-grid">
        <div>
          <h3>Live data (Open-Meteo, no key)</h3>
          <ul>
            <li>Swell, chop, period, current, water temperature, sea level — Marine API.</li>
            <li>Wind, gusts, air temperature, rain — Forecast API.</li>
            <li>Models: Météo-France MFWAM (waves), Météo-France SMOC (currents, tide, SST), DWD ICON (wind).</li>
          </ul>
          <p className="muted small">
            Data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer noopener">Open-Meteo.com</a>{' '}
            (CC BY 4.0).
          </p>
        </div>
        <div>
          <h3>Computed in your browser</h3>
          <ul>
            <li>Tide heights and high/low water, from the 15-minute sea-level series.</li>
            <li>Sunrise, first light, sunset and day length from the solar position.</li>
            <li>Moon phase and illumination from the lunar age.</li>
            <li>Two-hour blocks, ratings and the best window.</li>
            <li>
              Fish activity, a 1–5 index from sun height, slack-centred tide phase and
              water temperature.
            </li>
            <li>
              Hunt windows around daylight high/low water, with spring/neap width and
              flood/ebb notes.
            </li>
            <li>
              Swell trend from the last two days and a short clarity note; visibility remains
              a rule-of-thumb estimate.
            </li>
          </ul>
        </div>
        <div>
          <h3>Calibration for {spot.name}</h3>
          <p className="small">
            The tide model reports heights above mean sea level and runs slightly ahead of the
            official tables. Two constants per location correct that; they were fitted against
            the published high/low waters (4–12 events per port):
          </p>
          <dl className="kv compact">
            <div>
              <dt>Chart-datum offset</dt>
              <dd>{spot.datum.toFixed(2)} m</dd>
            </div>
            <div>
              <dt>Time correction</dt>
              <dd>+{spot.tideShiftMin} min</dd>
            </div>
            <div>
              <dt>Amplitude scale</dt>
              <dd>×{spot.tideScale.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Coefficient unit</dt>
              <dd>{spot.coefficientUnit != null ? `${spot.coefficientUnit.toFixed(2)} m` : 'not published here'}</dd>
            </div>
          </dl>
          <p className="muted small">
            These are the only stored constants. The full list is in{' '}
            <code>src/config.ts</code> and the fit quality in <code>PARITY.md</code>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer({ spot }: { spot: SpotConfig }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>
          <strong>Sea conditions for {spot.name}.</strong> Wave, wind, water and current data
          by{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer noopener">
            Open-Meteo
          </a>{' '}
          (CC BY 4.0), from the Météo-France MFWAM / SMOC and DWD models.
        </p>
        <p className="small">
          Sea conditions are a forecast, not a guarantee. Tides are computed from an open model
          and are not official predictions — never use this page for navigation. Fish activity
          is a computed index, not a measurement. Never dive alone.
        </p>
        <p className="small muted">
          <a href="/species.html">Fish guide — species, legal sizes and seasons</a> · Updated{' '}
          {new Date().toLocaleString('en-GB', { hour12: false })} · forecasts refresh roughly
          every 30 minutes.
        </p>
      </div>
    </footer>
  );
}
