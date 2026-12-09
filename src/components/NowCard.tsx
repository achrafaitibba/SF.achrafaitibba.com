import type { Conditions } from '../types';
import type { SpotConfig } from '../config';
import { compass, m1, timeOf, RANK_CLASS } from '../lib/format';
import { RANK_LABEL } from '../types';
import { scoreConditions, verdictAnswer, verdictNote } from '../lib/score';
import { estimateVisibility } from '../lib/visibility';
import { fmtLongDate } from '../lib/time';

interface Props {
  conditions: Conditions;
  spot: SpotConfig;
}

export function NowCard({ conditions, spot }: Props) {
  const { now, today, tomorrow, readAt } = conditions;
  const block = today.blocks.find((b) => b.startHour === Math.floor(now.hour / 2) * 2);
  const { score, limiting } = block
    ? { score: block.score, limiting: block.limiting }
    : scoreConditions({ sea: now.wave, wind: now.wind, chop: now.chop, current: now.current });

  const visibility = estimateVisibility({ ...now, coast: spot.coast });
  const tidePreview = today.tideEvents.slice(0, 4);

  return (
    <section className="now-card" aria-labelledby="now-title">
      <div className="now-head">
        <div>
          <p className="eyebrow">Right now · {fmtLongDate(today.date)}</p>
          <h2 id="now-title" className="now-verdict">
            <span className={`dot dot-${RANK_CLASS[score]}`} aria-hidden="true" />
            {RANK_LABEL[score]}
          </h2>
          <p className="now-note">{verdictNote(score, limiting)}</p>
          <p className="visibility">
            <span className="vis-label">Visibility</span>
            <span className="vis-value">
              ≈ {visibility.minM}–{visibility.maxM} m
            </span>
            <span className={`vis-tag vis-${visibility.label.toLowerCase().replace(' ', '-')}`}>
              {visibility.label}
            </span>
            <span className="vis-note">estimated from chop and swell — never measured</span>
          </p>
        </div>
        <div className="now-metrics" role="list">
          <Metric label="Swell" value={`${m1(now.swell)} m`} sub={`${Math.round(now.period)} s · ${compass(now.swellDir)}`} />
          <Metric label="Chop" value={`${m1(now.chop)} m`} sub="wind waves" />
          <Metric label="Wind" value={`${Math.round(now.wind)} km/h`} sub={compass(now.windDir)} />
          <Metric label="Current" value={`${m1(now.current)} km/h`} sub={now.current < 0.1 ? 'none' : 'flow'} />
          <Metric label="Water" value={`${m1(now.sst)} °C`} sub="surface" />
          <Metric label="Tide" value={`${m1(conditions.nowTide)} m`} sub={`at ${timeOf(readAt)}`} />
        </div>
      </div>

      <div className="now-body">
        <div className="qa">
          <h3>Is the sea good for fishing at {spot.name} today?</h3>
          <p>{verdictAnswer(score, now.swell, now.wind)}</p>
          <p className="qa-best">
            Best day this week: <strong>{fmtLongDate(conditions.bestDay)}</strong>.
          </p>
        </div>

        <div className="today-tides">
          <h3>
            Tides at {spot.name} today
            {today.coefficient != null && (
              <span className={`coef ${today.hunt.tideType ? `is-${today.hunt.tideType}` : ''}`}>
                coef. {today.coefficient}
              </span>
            )}
          </h3>
          {today.hunt.tideType && (
            <p className="tide-class">
              {today.hunt.tideType === 'spring'
                ? 'Spring tides — big range, strong currents'
                : today.hunt.tideType === 'neap'
                  ? 'Neap tides — smaller range, longer slack'
                  : 'Mid tides — moderate range'}
            </p>
          )}
          <div className="tide-events">
            {tidePreview.map((e, i) => (
              <div key={i} className={`tide-event tide-${e.type}`}>
                <span className="tide-kind">{e.type === 'high' ? 'High water' : 'Low water'}</span>
                <span className="tide-time">{timeOf(e.t)}</span>
                <span className="tide-height">{m1(e.h)} m</span>
              </div>
            ))}
          </div>
          {tomorrow && tomorrow.tideEvents.length > 0 && (
            <p className="tomorrow-line">
              Tomorrow:{' '}
              {tomorrow.tideEvents.slice(0, 3).map((e, i) => (
                <span key={i}>
                  {i > 0 && ' · '}
                  {e.type === 'high' ? 'High' : 'Low'} {timeOf(e.t)}
                </span>
              ))}
            </p>
          )}
          <p className="tide-note">
            Heights above chart datum. Times and heights computed from an open numerical model,
            calibrated against the official tables for the port.
            {spot.tideQuality === 'indicative' &&
              ' On this coast the tide is only a few tens of centimetres — treat the times as indicative.'}
          </p>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="metric" role="listitem">
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}
