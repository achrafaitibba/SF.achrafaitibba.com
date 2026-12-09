import type { Conditions } from '../types';
import { m1, RANK_CLASS } from '../lib/format';
import { fmtDayNum, fmtLongDate, fmtWeekdayShort } from '../lib/time';

interface Props {
  conditions: Conditions;
  selected: string;
  onSelect: (date: string) => void;
}

export function WeekCards({ conditions, selected, onSelect }: Props) {
  const best = conditions.bestDay;
  return (
    <section className="section" aria-labelledby="week-title">
      <div className="section-head">
        <h2 id="week-title">The next seven days</h2>
        <p className="muted">
          Best window: <strong>{fmtLongDate(best)}</strong> —{' '}
          {m1(conditions.days.find((d) => d.date === best)?.swell ?? 0)} m swell,{' '}
          {Math.round(conditions.days.find((d) => d.date === best)?.wind ?? 0)} km/h wind.
        </p>
      </div>

      <div className="week-grid">
        {conditions.days.map((d) => (
          <button
            key={d.date}
            type="button"
            onClick={() => onSelect(d.date)}
            aria-current={d.date === selected}
            className={`day-card ${d.date === selected ? 'is-selected' : ''}`}
          >
            <span className="day-top">
              <span className="day-name">{fmtWeekdayShort(d.date)}</span>
              <span className="day-num">{fmtDayNum(d.date)}</span>
            </span>
            <span className="bar">
              <span className={`bar-fill bg-${RANK_CLASS[d.score]}`} style={{ width: `${d.barPct}%` }} />
            </span>
            <span className="day-values">
              <span className="v">{m1(d.swell)} m</span>
              <span className="v muted">
                {Math.round(d.period)} s · {Math.round(d.wind)} km/h
              </span>
              <span className="v muted" title="Mean fish activity, 1 to 5">
                fish {d.fishAvg.toFixed(1)}/5
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className="footnote">
        Each day is judged on its worst moment between 5 am and 9 pm, not on its average.
        Bars share one scale: 0 to 3.0 m. The fish figure is a separate activity index
        (1–5), averaged over the 24 hours. Reliability drops sharply beyond three days.
      </p>
    </section>
  );
}
