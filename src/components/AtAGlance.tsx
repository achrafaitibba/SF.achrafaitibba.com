import type { DayView } from '../types';
import { RANK_KEY } from '../types';
import { RANK_CLASS } from '../lib/format';
import { pad2 } from '../lib/time';
import { useI18n, type TranslationKey } from '../i18n';

interface Props {
  day: DayView;
}

const ROWS = [
  { key: 'swell', label: 'row.swell', unit: 'unit.m', decimals: true },
  { key: 'wind', label: 'row.wind', unit: 'unit.kmh', decimals: false },
  { key: 'chop', label: 'row.chop', unit: 'unit.m', decimals: true },
  { key: 'period', label: 'row.period', unit: 'unit.s', decimals: false },
  { key: 'current', label: 'row.current', unit: 'unit.kmh', decimals: true },
  { key: 'water', label: 'row.water', unit: 'unit.c', decimals: true },
  { key: 'tide', label: 'row.tide', unit: 'unit.m', decimals: true },
] as const satisfies readonly {
  key: 'swell' | 'wind' | 'chop' | 'period' | 'current' | 'water' | 'tide';
  label: TranslationKey;
  unit: TranslationKey;
  decimals: boolean;
}[];

export function AtAGlance({ day }: Props) {
  const { t, n1, formatLongDate } = useI18n();
  return (
    <section className="section" aria-labelledby="glance-title">
      <div className="section-head">
        <h2 id="glance-title">{t('glance.title', { date: formatLongDate(day.date) })}</h2>
        <p className="muted">{t('glance.desc')} {t('time.allTimesUtc')}</p>
      </div>

      <div className="glance-scroll">
        <div className="glance">
          <div className="glance-hours">
            <span className="glance-label">{t('hourly.hourUtc')}</span>
            <div className="glance-cells">
              {day.blocks.map((b) => (
                <span key={b.startHour} className="glance-hour">
                  <span className="glance-hh">{pad2(b.startHour)}:00</span>
                  <span className={`glance-tag rank-${RANK_CLASS[b.score]}`}>
                    {t(`rankCode.${RANK_KEY[b.score]}` as TranslationKey)}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {ROWS.map((row) => (
            <div className="glance-row" key={row.key}>
              <span className="glance-label">
                {t(row.label)} <span className="unit">{t(row.unit)}</span>
              </span>
              <div className="glance-cells">
                {day.blocks.map((b) => (
                  <span key={b.startHour} className="glance-cell">
                    {row.decimals ? n1(b[row.key] as number) : Math.round(b[row.key] as number)}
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
