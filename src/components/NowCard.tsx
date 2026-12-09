import type { Conditions } from '../types';
import type { SpotConfig } from '../config';
import { RANK_CLASS } from '../lib/format';
import { RANK_KEY } from '../types';
import {
  limitingNoteKey,
  scoreConditions,
  verdictAnswerKey,
  verdictNoteKey,
} from '../lib/score';
import { estimateVisibility } from '../lib/visibility';
import { useI18n, type TranslationKey } from '../i18n';

interface Props {
  conditions: Conditions;
  spot: SpotConfig;
}

export function NowCard({ conditions, spot }: Props) {
  const { t, n1, formatLongDate, formatClock, compass, spotName } = useI18n();
  const { now, today, tomorrow, readAt } = conditions;
  const block = today.blocks.find((b) => b.startHour === Math.floor(now.hour / 2) * 2);
  const { score, limiting } = block
    ? { score: block.score, limiting: block.limiting }
    : scoreConditions({ sea: now.wave, wind: now.wind, chop: now.chop, current: now.current });

  const visibility = estimateVisibility({ ...now, coast: spot.coast });
  const tidePreview = today.tideEvents.slice(0, 4);
  const localSpot = spotName(spot.name, spot.slug);
  const visKey = visibility.label.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
  const tideTypeLabel =
    today.hunt.tideType === 'spring'
      ? t('tide.springLong')
      : today.hunt.tideType === 'neap'
        ? t('tide.neapLong')
        : today.hunt.tideType === 'mid'
          ? t('tide.midLong')
          : null;

  return (
    <section className="now-card" aria-labelledby="now-title">
      <div className="now-head">
        <div>
          <p className="eyebrow">
            {t('now.rightNow')} · {formatLongDate(today.date)}
          </p>
          <h2 id="now-title" className="now-verdict">
            <span className={`dot dot-${RANK_CLASS[score]}`} aria-hidden="true" />
            {t(`rank.${RANK_KEY[score]}` as TranslationKey)}
          </h2>
          <p className="now-note">
            {t(verdictNoteKey(score))}
            {limiting ? ` ${t(limitingNoteKey(limiting))}` : ''}
          </p>
          <p className="visibility">
            <span className="vis-label">{t('now.visibility')}</span>
            <span className="vis-value">
              {t('now.visibilityRange', { min: n1(visibility.minM), max: n1(visibility.maxM) })}
            </span>
            <span className={`vis-tag vis-${visKey}`}>
              {t(`vis.${visibility.label}` as TranslationKey)}
            </span>
            <span className="vis-note">{t('now.visibilityNote')}</span>
          </p>
        </div>
        <div className="now-metrics" role="list">
          <Metric
            label={t('metric.swell')}
            value={`${n1(now.swell)} ${t('unit.m')}`}
            sub={`${Math.round(now.period)} ${t('unit.s')} · ${compass(now.swellDir)}`}
          />
          <Metric label={t('metric.chop')} value={`${n1(now.chop)} ${t('unit.m')}`} sub={t('metric.windWaves')} />
          <Metric
            label={t('metric.wind')}
            value={`${Math.round(now.wind)} ${t('unit.kmh')}`}
            sub={compass(now.windDir)}
          />
          <Metric
            label={t('metric.current')}
            value={`${n1(now.current)} ${t('unit.kmh')}`}
            sub={now.current < 0.1 ? t('metric.none') : t('metric.flow')}
          />
          <Metric label={t('metric.water')} value={`${n1(now.sst)} ${t('unit.c')}`} sub={t('metric.surface')} />
          <Metric
            label={t('metric.tide')}
            value={`${n1(conditions.nowTide)} ${t('unit.m')}`}
            sub={t('metric.atTime', { time: formatClock(readAt) })}
          />
        </div>
      </div>

      <div className="now-body">
        <div className="qa">
          <h3>{t('now.question', { spot: localSpot })}</h3>
          <p>
            {t(verdictAnswerKey(score), {
              swell: `${n1(now.swell)} ${t('unit.m')}`,
              wind: `${Math.round(now.wind)} ${t('unit.kmh')}`,
            })}
          </p>
          <p className="qa-best">
            {t('now.bestDay', { date: formatLongDate(conditions.bestDay) })}
          </p>
        </div>

        <div className="today-tides">
          <h3>
            {t('now.tidesTitle', { spot: localSpot })}
            {today.coefficient != null && (
              <span className={`coef ${today.hunt.tideType ? `is-${today.hunt.tideType}` : ''}`}>
                {t('common.coef')} {today.coefficient}
              </span>
            )}
          </h3>
          {tideTypeLabel && <p className="tide-class">{tideTypeLabel}</p>}
          <div className="tide-events">
            {tidePreview.map((e, i) => (
              <div key={i} className={`tide-event tide-${e.type}`}>
                <span className="tide-kind">
                  {e.type === 'high' ? t('tide.highWater') : t('tide.lowWater')}
                </span>
                <span className="tide-time">{formatClock(e.t)}</span>
                <span className="tide-height">{n1(e.h)} {t('unit.m')}</span>
              </div>
            ))}
          </div>
          {tomorrow && tomorrow.tideEvents.length > 0 && (
            <p className="tomorrow-line">
              {t('common.tomorrow')}{' '}
              {tomorrow.tideEvents.slice(0, 3).map((e, i) => (
                <span key={i}>
                  {i > 0 && ' · '}
                  {e.type === 'high' ? t('common.high') : t('common.low')} {formatClock(e.t)}
                </span>
              ))}
            </p>
          )}
          <p className="tide-note">
            {t('now.tideNote')}
            {spot.tideQuality === 'indicative' && ` ${t('now.tideIndicative')}`}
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
