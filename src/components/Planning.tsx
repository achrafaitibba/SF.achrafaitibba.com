import type { DayView, TideType } from '../types';
import { RANK_KEY } from '../types';
import { useI18n, type TranslationKey } from '../i18n';

interface Props {
  day: DayView;
}

const TIDE_LABEL: Record<TideType, TranslationKey> = {
  spring: 'tide.spring',
  mid: 'tide.mid',
  neap: 'tide.neap',
};

export function Planning({ day }: Props) {
  const { t, n1, formatDuration, formatClock, formatClockRange } = useI18n();
  const temps = day.hours.map((h) => h.air);
  const airMin = Math.min(...temps);
  const airMax = Math.max(...temps);
  const { hunt } = day;
  const best = hunt.best;
  const tideLabel = hunt.tideType ? t(TIDE_LABEL[hunt.tideType]) : t('tide.negligible');

  return (
    <section className="section" aria-labelledby="planning-title">
      <div className="section-head">
        <h2 id="planning-title">{t('planning.title')}</h2>
        <p className="muted">{t('planning.desc')}</p>
      </div>

      <div className={`hunt-card ${best ? '' : 'is-empty'}`}>
        <div className="hunt-main">
          <p className="eyebrow">{t('planning.when')}</p>
          <h3 className="hunt-time">
            {best
              ? formatClockRange(best.start, best.end)
              : t('planning.noWindow')}
          </h3>
          {best ? (
            <p className="hunt-sub">
              {best.fallback
                ? t('planning.bestBlock')
                : t('planning.slackAt', { time: formatClock(best.event) })}{' '}
              ·{' '}
              {t('planning.seaFish', {
                rank: t(`rank.${RANK_KEY[best.seaRank]}` as TranslationKey),
                fish: best.fishMean,
              })}
              {best.fallback ? '' : ` · ${t('planning.slackMinutes', { n: best.slackMinutes })}`}
            </p>
          ) : (
            <p className="hunt-sub">{t('planning.noWindowNote')}</p>
          )}
          {hunt.notes.length > 0 && (
            <ul className="hunt-notes">
              {hunt.notes.map((note) => (
                <li key={note}>{t(note as TranslationKey)}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="hunt-side">
          <span className={`hunt-badge is-${hunt.tideType ?? 'na'}`}>{tideLabel}</span>
          {best && !best.fallback && (
            <span className="hunt-badge is-dir">
              {best.direction === 'flood' ? t('planning.flood') : t('planning.ebb')}
            </span>
          )}
          <span className="hunt-badge">
            {t('planning.coef', { value: day.coefficient != null ? day.coefficient : '—' })}
          </span>
          {hunt.cloudPct != null && (
            <span className="hunt-badge is-muted">
              {t('planning.cloud', { pct: hunt.cloudPct })}
            </span>
          )}
          {hunt.rainMm > 0 && (
            <span className="hunt-badge is-muted">{t('planning.rain', { mm: hunt.rainMm })}</span>
          )}
        </div>
      </div>

      <div className="plan-grid">
        <div className="plan-card">
          <h3>
            {t('planning.tides')}
            {day.coefficient != null && (
              <span className="coef">
                {t('common.coef')} {day.coefficient}
              </span>
            )}
          </h3>
          <p className="muted small">
            {t('planning.tideMeta', { tide: tideLabel, range: n1(day.tideRange) })}
          </p>
          <ul className="tide-list">
            {day.tideEvents.map((e, i) => (
              <li key={i}>
                <span className={`tide-kind ${e.type}`}>
                  {e.type === 'high' ? t('tide.highWater') : t('tide.lowWater')}
                </span>
                <span className="tide-time">{formatClock(e.t)}</span>
                <span className="tide-height">{n1(e.h)} {t('unit.m')}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="plan-card">
          <h3>{t('planning.light')}</h3>
          <dl className="kv">
            <div>
              <dt>{t('planning.firstLight')}</dt>
              <dd>{formatClock(day.astro.firstLight)}</dd>
            </div>
            <div>
              <dt>{t('planning.sunrise')}</dt>
              <dd>{formatClock(day.astro.sunrise)}</dd>
            </div>
            <div>
              <dt>{t('planning.sunset')}</dt>
              <dd>{formatClock(day.astro.sunset)}</dd>
            </div>
            <div>
              <dt>{t('planning.daylight')}</dt>
              <dd>{formatDuration(day.astro.daylightMin)}</dd>
            </div>
          </dl>
        </div>

        <div className="plan-card">
          <h3>{t('planning.moon')}</h3>
          <dl className="kv">
            <div>
              <dt>{t('planning.phase')}</dt>
              <dd>{t(`moon.${day.astro.moonPhase}` as TranslationKey)}</dd>
            </div>
            <div>
              <dt>{t('planning.illumination')}</dt>
              <dd>{day.astro.moonIllumination} %</dd>
            </div>
          </dl>
          <h3 className="mt">{t('planning.air')}</h3>
          <dl className="kv">
            <div>
              <dt>{t('planning.temperature')}</dt>
              <dd>{t('planning.tempRange', { min: Math.round(airMin), max: Math.round(airMax) })}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
