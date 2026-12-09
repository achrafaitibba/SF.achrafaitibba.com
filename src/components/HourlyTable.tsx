import { useState } from 'react';
import type { DaySummary, DayView, HourPoint, Rank, TideSample } from '../types';
import { RANK_KEY } from '../types';
import { RANK_CLASS } from '../lib/format';
import { hourScore } from '../lib/conditions';
import { tideDirection } from '../lib/tide';
import { pad2 } from '../lib/time';
import { DayTabs } from './DayTabs';
import { useI18n, type TranslationKey } from '../i18n';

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
  const { t, n1, compass } = useI18n();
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
          <h2 id="hourly-title">{t('hourly.title')}</h2>
          <p className="muted">{t('hourly.desc')} {t('time.allTimesUtc')}</p>
        </div>

        <div className="hourly-tools">
          <p className="fish-avg" title={t('hourly.meanTitle')}>
            <span className="fish-avg-label">{t('hourly.fishActivity')}</span>
            <span className="fish-avg-value">
              {fishAvg}
              <span className="muted"> {t('hourly.mean')}</span>
            </span>
          </p>
          {highlight &&
            (best ? (
              <p className="hourly-legend">
                <span className="legend-item">
                  <span className="legend-dot is-go" aria-hidden="true" />
                  {t('hourly.hoursInWindow', { n: windowCount })}
                </span>
                <span className="legend-item">
                  <span className="legend-dot is-no" aria-hidden="true" />
                  {t('hourly.poorCount', { n: noCount })}
                </span>
              </p>
            ) : (
              <p className="hourly-legend">{t('hourly.noWindow')}</p>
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
            <span>{t('hourly.highlight')}</span>
          </button>
        </div>
      </div>

      <div className="hourly-daybar">
        <span className="hourly-daybar-label">{t('common.day')}</span>
        <DayTabs
          days={days}
          selected={day.date}
          today={today}
          onSelect={onSelectDay}
          className="hourly-days"
          label={t('common.chooseDayHourly')}
        />
      </div>

      <div className="table-scroll">
        <table id="hourly-table" className={`hourly ${highlight ? 'is-highlighted' : ''}`}>
          <thead>
            <tr>
              <th scope="col">{t('hourly.hourUtc')}</th>
              <th scope="col">{t('hourly.state')}</th>
              <th scope="col" title={t('hourly.fishTitle')}>
                {t('hourly.fish')} <span className="unit">{t('hourly.fishRange')}</span>
              </th>
              <th scope="col">{t('hourly.swell')}</th>
              <th scope="col">{t('hourly.period')}</th>
              <th scope="col">{t('hourly.chop')}</th>
              <th scope="col">{t('hourly.wind')}</th>
              <th scope="col">{t('hourly.current')}</th>
              <th scope="col">{t('hourly.tide')}</th>
              <th scope="col">{t('hourly.water')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ h, score, fish, night }) => {
              const direction = tideDirection(tideSamples, h.t);
              const inWindow = best ? h.t >= best.start && h.t < best.end : false;
              const tideTitle =
                direction === 'flood'
                  ? t('hourly.floodTitle')
                  : direction === 'ebb'
                    ? t('hourly.ebbTitle')
                    : t('hourly.slackTitle');
              return (
                <tr
                  key={h.t}
                  className={rowClass(h, score, night, inWindow, highlight)}
                  title={night ? t('hourly.nightTitle') : undefined}
                >
                  <th scope="row">
                    {pad2(h.hour)}:00
                    {night && (
                      <span
                        className="night-mark"
                        title={t('hourly.nightTitle')}
                        aria-hidden="true"
                      >
                        ☾
                      </span>
                    )}
                  </th>
                  <td>
                    <span className={`chip rank-${RANK_CLASS[score]}`}>
                      {t(`rank.${RANK_KEY[score]}` as TranslationKey)}
                    </span>
                  </td>
                  <td>
                    <span className={`act act-${fish}`} title={t('hourly.fishActivity')}>
                      {fish}
                      <span className="act-den">/5</span>
                    </span>
                  </td>
                  <td>{n1(h.swell)} {t('unit.m')}</td>
                  <td>
                    {Math.round(h.period)} {t('unit.s')}{' '}
                    <span className="muted">· {compass(h.swellDir)}</span>
                  </td>
                  <td>{n1(h.chop)} {t('unit.m')}</td>
                  <td>
                    {Math.round(h.wind)} {t('unit.kmh')}{' '}
                    <span className="muted">· {compass(h.windDir)}</span>
                  </td>
                  <td>{n1(h.current)} {t('unit.kmh')}</td>
                  <td title={tideTitle}>
                    {n1(h.tide)} {t('unit.m')}{' '}
                    <span className={`tide-dir is-${direction}`} aria-hidden="true">
                      {direction === 'flood' ? '↑' : direction === 'ebb' ? '↓' : '·'}
                    </span>
                  </td>
                  <td>{n1(h.sst)} {t('unit.c')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {highlight && <p className="footnote hourly-note">{t('hourly.highlightNote')}</p>}
      <p className="footnote">{t('hourly.footnote')}</p>
    </section>
  );
}
