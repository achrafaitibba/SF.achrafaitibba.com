import type { Conditions } from '../types';
import { RANK_CLASS } from '../lib/format';
import { useI18n } from '../i18n';

interface Props {
  conditions: Conditions;
  selected: string;
  onSelect: (date: string) => void;
}

export function WeekCards({ conditions, selected, onSelect }: Props) {
  const { t, n1, formatLongDate, formatWeekdayShort, formatDayNum } = useI18n();
  const best = conditions.bestDay;
  const bestDay = conditions.days.find((d) => d.date === best);
  return (
    <section className="section" aria-labelledby="week-title">
      <div className="section-head">
        <h2 id="week-title">{t('week.title')}</h2>
        <p className="muted">
          {t('week.bestWindow', {
            date: formatLongDate(best),
            swell: n1(bestDay?.swell ?? 0),
            wind: Math.round(bestDay?.wind ?? 0),
          })}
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
              <span className="day-name">{formatWeekdayShort(d.date)}</span>
              <span className="day-num">{formatDayNum(d.date)}</span>
            </span>
            <span className="bar">
              <span
                className={`bar-fill bg-${RANK_CLASS[d.score]}`}
                style={{ width: `${d.barPct}%` }}
              />
            </span>
            <span className="day-values">
              <span className="v">{n1(d.swell)} {t('unit.m')}</span>
              <span className="v muted">
                {Math.round(d.period)} {t('unit.s')} · {Math.round(d.wind)} {t('unit.kmh')}
              </span>
              <span className="v muted" title={t('week.fishTitle')}>
                {t('week.fish', { value: d.fishAvg.toFixed(1) })}
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className="footnote">{t('week.footnote')}</p>
    </section>
  );
}
