import type { DayView } from '../types';
import { m1, timeOf } from '../lib/format';
import { fmtDaylight } from '../lib/time';

interface Props {
  day: DayView;
}

export function Planning({ day }: Props) {
  const temps = day.hours.map((h) => h.air);
  const airMin = Math.min(...temps);
  const airMax = Math.max(...temps);

  return (
    <section className="section" aria-labelledby="planning-title">
      <div className="section-head">
        <h2 id="planning-title">Planning the session</h2>
        <p className="muted">Tides, light and moon of the day, to pick the hour.</p>
      </div>

      <div className="plan-grid">
        <div className="plan-card">
          <h3>
            Tides
            {day.coefficient != null && <span className="coef">coef. {day.coefficient}</span>}
          </h3>
          <p className="muted small">Range {m1(day.tideRange)} m</p>
          <ul className="tide-list">
            {day.tideEvents.map((e, i) => (
              <li key={i}>
                <span className={`tide-kind ${e.type}`}>{e.type === 'high' ? 'High water' : 'Low water'}</span>
                <span className="tide-time">{timeOf(e.t)}</span>
                <span className="tide-height">{m1(e.h)} m</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="plan-card">
          <h3>Light</h3>
          <dl className="kv">
            <div>
              <dt>First light</dt>
              <dd>{timeOf(day.astro.firstLight)}</dd>
            </div>
            <div>
              <dt>Sunrise</dt>
              <dd>{timeOf(day.astro.sunrise)}</dd>
            </div>
            <div>
              <dt>Sunset</dt>
              <dd>{timeOf(day.astro.sunset)}</dd>
            </div>
            <div>
              <dt>Daylight</dt>
              <dd>{fmtDaylight(day.astro.daylightMin)}</dd>
            </div>
          </dl>
        </div>

        <div className="plan-card">
          <h3>Moon</h3>
          <dl className="kv">
            <div>
              <dt>Phase</dt>
              <dd>{day.astro.moonPhase}</dd>
            </div>
            <div>
              <dt>Illumination</dt>
              <dd>{day.astro.moonIllumination} %</dd>
            </div>
          </dl>
          <h3 className="mt">Air</h3>
          <dl className="kv">
            <div>
              <dt>Temperature</dt>
              <dd>
                {Math.round(airMin)} to {Math.round(airMax)} °C
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
