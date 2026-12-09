import { useState } from 'react';
import type { DaySummary, DayView, HourPoint, Rank, TideSample } from '../types';
import { compass, m1, RANK_CLASS } from '../lib/format';
import { hourScore } from '../lib/conditions';
import { tideDirection } from '../lib/tide';
import { RANK_LABEL } from '../types';
import { pad2 } from '../lib/time';
import { DayTabs } from './DayTabs';

interface Props {
  day: DayView;
  days: DaySummary[];
  today: string;
  onSelectDay: (date: string) => void;
}

/** Hours inside the chosen window; Poor sea is the red signal. */
function rowClass(
  hour: HourPoint,
  score: Rank,
  night: boolean,
  inWindow: boolean,
  highlight: boolean,
): string | undefined {
  const classes: string[] = [];
  if (night) classes.push('is-night');
  if (highlight) {
    if (inWindow) classes.push('is-go');
    else if (score === 0) classes.push('is-no');
  }
  return classes.length ? classes.join(' ') : undefined;
}

export function HourlyTable({ day, days, today, onSelectDay }: Props) {
  const [highlight, setHighlight] = useState(false);
  const rows = day.hours.map((h) => ({
    h,
    score: hourScore(h, day.blocks),
    fish: day.fish.byHour[h.hour] ?? 1,
    night: h.t < day.astro.sunrise || h.t >= day.astro.sunset,
  }));
  if (rows.length === 0) return null;

  const best = day.hunt.best;
  const tideSamples: TideSample[] = day.hours.map((h) => ({ t: h.t, h: h.tide }));
  const windowCount = best
    ? rows.filter((r) => r.h.t >= best.start && r.h.t < best.end).length
    : 0;
  const noCount = rows.filter((r) => r.score === 0).length;
  const fishAvg = day.fish.average.toFixed(1);
  return (
    <section className="section" aria-labelledby="hourly-title">
      <div className="section-head">
        <div>
          <h2 id="hourly-title">Hour by hour</h2>
          <p className="muted">
            All 24 hours — sea state, tide direction and fish activity. Night rows are
            outside the legal daylight window.
          </p>
        </div>

        <div className="hourly-tools">
          <p className="fish-avg" title="Mean fish activity over the 24 hours">
            <span className="fish-avg-label">Fish activity</span>
            <span className="fish-avg-value">
              {fishAvg}
              <span className="muted"> / 5 · 24 h mean</span>
            </span>
          </p>
          {highlight &&
            (best ? (
              <p className="hourly-legend">
                <span className="legend-item">
                  <span className="legend-dot is-go" aria-hidden="true" />
                  {windowCount} {windowCount === 1 ? 'hour' : 'hours'} in the window
                </span>
                <span className="legend-item">
                  <span className="legend-dot is-no" aria-hidden="true" />
                  {noCount} poor
                </span>
              </p>
            ) : (
              <p className="hourly-legend">No workable daylight window today</p>
            ))}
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
            <span>Highlight hunt window</span>
          </button>
        </div>
      </div>

      <div className="hourly-daybar">
        <span className="hourly-daybar-label">Day</span>
        <DayTabs
          days={days}
          selected={day.date}
          today={today}
          onSelect={onSelectDay}
          className="hourly-days"
          label="Choose a day for the hourly table"
        />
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
            {rows.map(({ h, score, fish, night }) => {
              const direction = tideDirection(tideSamples, h.t);
              const inWindow = best ? h.t >= best.start && h.t < best.end : false;
              const tideTitle =
                direction === 'flood'
                  ? 'Flooding tide'
                  : direction === 'ebb'
                    ? 'Ebbing tide'
                    : 'Slack water';
              return (
                <tr
                  key={h.t}
                  className={rowClass(h, score, night, inWindow, highlight)}
                  title={night ? 'Outside legal daylight (sunrise–sunset)' : undefined}
                >
                  <th scope="row">
                    {pad2(h.hour)}:00
                    {night && (
                      <span className="night-mark" title="Outside legal daylight" aria-hidden="true">
                        ☾
                      </span>
                    )}
                  </th>
                  <td>
                    <span className={`chip rank-${RANK_CLASS[score]}`}>{RANK_LABEL[score]}</span>
                  </td>
                  <td>
                    <span className={`act act-${fish}`} title={`Fish activity ${fish} of 5`}>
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
                    {Math.round(h.wind)} km/h{' '}
                    <span className="muted">· {compass(h.windDir)}</span>
                  </td>
                  <td>{m1(h.current)} km/h</td>
                  <td title={tideTitle}>
                    {m1(h.tide)} m{' '}
                    <span className={`tide-dir is-${direction}`} aria-hidden="true">
                      {direction === 'flood' ? '↑' : direction === 'ebb' ? '↓' : '·'}
                    </span>
                  </td>
                  <td>{m1(h.sst)} °C</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {highlight && (
        <p className="footnote hourly-note">
          Green rows are inside the day's best daylight slack window. Red rows are rated
          Poor. Night rows are outside the legal daylight window; they stay in the table
          for the full 24-hour picture.
        </p>
      )}
      <p className="footnote">
        Fish activity is a computed 1–5 index, not a count: light 45 %, slack-centred tide
        phase 35 %, water temperature 20 %. The Mediterranean spots drop the tide term.
        The day figure is the mean of the 24 hours. Dawn and dusk can peak just
        outside sunrise–sunset; those rows are marked night and are not a legal hunt
        window. Not a fish count and not a guarantee.
      </p>
    </section>
  );
}
