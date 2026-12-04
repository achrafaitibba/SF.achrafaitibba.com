import type { DayView } from '../types';
import { m1, RANK_CLASS, RANK_CODE } from '../lib/format';
import { fmtLongDate, pad2 } from '../lib/time';

interface Props {
  day: DayView;
}

const ROWS = [
  { key: 'swell', label: 'Swell', unit: 'm', format: (v: number) => m1(v) },
  { key: 'wind', label: 'Wind', unit: 'km/h', format: (v: number) => String(Math.round(v)) },
  { key: 'chop', label: 'Chop', unit: 'm', format: (v: number) => m1(v) },
  { key: 'period', label: 'Period', unit: 's', format: (v: number) => String(Math.round(v)) },
  { key: 'current', label: 'Current', unit: 'km/h', format: (v: number) => m1(v) },
  { key: 'water', label: 'Water', unit: '°C', format: (v: number) => m1(v) },
  { key: 'tide', label: 'Tide', unit: 'm', format: (v: number) => m1(v) },
] as const;

export function AtAGlance({ day }: Props) {
  return (
    <section className="section" aria-labelledby="glance-title">
      <div className="section-head">
        <h2 id="glance-title">The day at a glance — {fmtLongDate(day.date)}</h2>
        <p className="muted">
          Twenty-four hours in blocks of two. Swell, chop, wind and current show the
          block's highest value; period, water and tide the average. The header gives the
          block's verdict.
        </p>
      </div>

      <div className="glance-scroll">
        <div className="glance">
          <div className="glance-hours">
            <span className="glance-label">Hour</span>
            <div className="glance-cells">
              {day.blocks.map((b) => (
                <span key={b.startHour} className="glance-hour">
                  <span className="glance-hh">{pad2(b.startHour)}:00</span>
                  <span className={`glance-tag rank-${RANK_CLASS[b.score]}`}>{RANK_CODE[b.score]}</span>
                </span>
              ))}
            </div>
          </div>

          {ROWS.map((row) => (
            <div className="glance-row" key={row.key}>
              <span className="glance-label">
                {row.label} <span className="unit">{row.unit}</span>
              </span>
              <div className="glance-cells">
                {day.blocks.map((b) => (
                  <span key={b.startHour} className="glance-cell">
                    {row.format(b[row.key] as number)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
