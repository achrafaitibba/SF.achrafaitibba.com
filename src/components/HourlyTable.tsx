import { useState } from 'react';
import type { DayView, Rank } from '../types';
import { compass, m1, RANK_CLASS } from '../lib/format';
import { hourScore } from '../lib/conditions';
import { RANK_LABEL } from '../types';
import { pad2 } from '../lib/time';

interface Props {
  day: DayView;
}

/** Excellent and Good hours are the ones worth going out; Poor is to avoid. */
function highlightClass(score: Rank): string | undefined {
  if (score >= 2) return 'is-go';
  if (score === 0) return 'is-no';
  return undefined;
}

export function HourlyTable({ day }: Props) {
  const [highlight, setHighlight] = useState(false);
  const rows = day.hours.map((h) => ({
    h,
    score: hourScore(h, day.blocks),
    fish: day.fish.byHour[h.hour] ?? 1,
  }));
  if (rows.length === 0) return null;

  const goCount = rows.filter((r) => r.score >= 2).length;
  const noCount = rows.filter((r) => r.score === 0).length;
  const fishAvg = day.fish.average.toFixed(1);

  return (
    <section className="section" aria-labelledby="hourly-title">
      <div className="section-head">
        <div>
          <h2 id="hourly-title">Hour by hour</h2>
          <p className="muted">All 24 hours — sea state and fish activity.</p>
        </div>

        <div className="hourly-tools">
          <p className="fish-avg" title="Mean fish activity over the 24 hours">
            <span className="fish-avg-label">Fish activity</span>
            <span className="fish-avg-value">
              {fishAvg}
              <span className="muted"> / 5</span>
            </span>
          </p>
          {highlight && (
            <p className="hourly-legend">
              <span className="legend-item">
                <span className="legend-dot is-go" aria-hidden="true" />
                {goCount} {goCount === 1 ? 'hour' : 'hours'} to go
              </span>
              <span className="legend-item">
                <span className="legend-dot is-no" aria-hidden="true" />
                {noCount} to avoid
              </span>
            </p>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={highlight}
            aria-controls="hourly-table"
            className={`toggle ${highlight ? 'is-on' : ''}`}
            onClick={() => setHighlight((on) => !on)}
          >
            <span className="toggle-track" aria-hidden="true">
              <span className="toggle-knob" />
            </span>
            <span>Highlight best hours</span>
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table id="hourly-table" className={`hourly ${highlight ? 'is-highlighted' : ''}`}>
          <thead>
            <tr>
              <th scope="col">Hour</th>
              <th scope="col">State</th>
              <th scope="col" title="Fish activity: 1 = nothing moving, 5 = peak">
                Fish <span className="unit">1–5</span>
              </th>
              <th scope="col">Swell</th>
              <th scope="col">Period</th>
              <th scope="col">Chop</th>
              <th scope="col">Wind</th>
              <th scope="col">Current</th>
              <th scope="col">Tide</th>
              <th scope="col">Water</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ h, score, fish }) => (
              <tr key={h.t} className={highlight ? highlightClass(score) : undefined}>
                <th scope="row">{pad2(h.hour)}:00</th>
                <td>
                  <span className={`chip rank-${RANK_CLASS[score]}`}>{RANK_LABEL[score]}</span>
                </td>
                <td>
                  <span
                    className={`act act-${fish}`}
                    title={`Fish activity ${fish} of 5`}
                  >
                    {fish}
                    <span className="act-den">/5</span>
                  </span>
                </td>
                <td>{m1(h.swell)} m</td>
                <td>
                  {Math.round(h.period)} s <span className="muted">· {compass(h.swellDir)}</span>
                </td>
                <td>{m1(h.chop)} m</td>
                <td>
                  {Math.round(h.wind)} km/h <span className="muted">· {compass(h.windDir)}</span>
                </td>
                <td>{m1(h.current)} km/h</td>
                <td>{m1(h.tide)} m</td>
                <td>{m1(h.sst)} °C</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {highlight && (
        <p className="footnote hourly-note">
          Green rows are rated Excellent or Good — the hours worth a dive. Red rows are
          Poor. Fair hours stay plain.
        </p>
      )}
      <p className="footnote">
        Fish activity is a computed 1–5 index, not a count: sun height (dawn and dusk
        peaks), tide flow, water temperature and the Moon's transit, rise and set,
        weighted 44 / 28 / 18 / 10 %. The day figure is the mean of the 24 hours.
      </p>
    </section>
  );
}
