import type { DayView, TideType } from '../types';
import { m1, timeOf } from '../lib/format';
import { RANK_LABEL } from '../types';
import { fmtDaylight } from '../lib/time';

interface Props {
  day: DayView;
}

const TIDE_LABEL: Record<TideType, string> = {
  spring: 'Spring tides · strong currents',
  mid: 'Mid tides · moderate range',
  neap: 'Neap tides · longer slack',
};

export function Planning({ day }: Props) {
  const temps = day.hours.map((h) => h.air);
  const airMin = Math.min(...temps);
  const airMax = Math.max(...temps);
  const { hunt } = day;
  const best = hunt.best;
  const tideLabel = hunt.tideType ? TIDE_LABEL[hunt.tideType] : 'Tide negligible here';

  return (
    <section className="section" aria-labelledby="planning-title">
      <div className="section-head">
        <h2 id="planning-title">Planning the session</h2>
        <p className="muted">Tides, light and moon of the day, to pick the hour.</p>
      </div>

      <div className={`hunt-card ${best ? '' : 'is-empty'}`}>
        <div className="hunt-main">
          <p className="eyebrow">When to get in</p>
          <h3 className="hunt-time">
            {best ? `${timeOf(best.start)} – ${timeOf(best.end)}` : 'No workable window today'}
          </h3>
          {best ? (
            <p className="hunt-sub">
              {best.fallback ? 'Best daylight block' : `Slack at ${timeOf(best.event)}`} ·{' '}
              {RANK_LABEL[best.seaRank]} sea · fish {best.fishMean}/5
              {best.fallback ? '' : ` · ${best.slackMinutes} min of slack`}
            </p>
          ) : (
            <p className="hunt-sub">
              The sea is Poor through the daylight hours, or there is no usable daylight
              slack. Stay ashore.
            </p>
          )}
          {hunt.notes.length > 0 && (
            <ul className="hunt-notes">
              {hunt.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="hunt-side">
          <span className={`hunt-badge is-${hunt.tideType ?? 'na'}`}>{tideLabel}</span>
          {best && !best.fallback && (
            <span className="hunt-badge is-dir">
              {best.direction === 'flood' ? 'Flood after the turn' : 'Ebb after the turn'}
            </span>
          )}
          <span className="hunt-badge">
            Coef. {day.coefficient != null ? day.coefficient : '—'}
          </span>
          {hunt.cloudPct != null && (
            <span className="hunt-badge is-muted">Cloud {hunt.cloudPct}%</span>
          )}
          {hunt.rainMm > 0 && <span className="hunt-badge is-muted">Rain {hunt.rainMm} mm</span>}
        </div>
      </div>

      <div className="plan-grid">
        <div className="plan-card">
          <h3>
            Tides
            {day.coefficient != null && <span className="coef">coef. {day.coefficient}</span>}
          </h3>
          <p className="muted small">{tideLabel} · range {m1(day.tideRange)} m</p>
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
