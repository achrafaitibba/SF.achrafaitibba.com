import { useEffect, useMemo, useRef, useState } from 'react';
import type { DayView } from '../types';
import { timeOf } from '../lib/format';
import { DAY_MS, MINUTE_MS } from '../lib/consts';
import { useI18n } from '../i18n';

interface Props {
  day: DayView;
}

const PAD_L = 36;
const PAD_R = 12;
const PAD_T = 20;
const PAD_B = 24;

/** Smooth the 24 hourly samples to 96 points (cosine interpolation). */
function samples(day: DayView, dayStart: number): { t: number; h: number }[] {
  const hours = day.hours;
  const out: { t: number; h: number }[] = [];
  for (let i = 0; i < hours.length - 1; i++) {
    const a = hours[i];
    const b = hours[i + 1];
    for (let k = 0; k < 4; k++) {
      const f = k / 4;
      const eased = (1 - Math.cos(Math.PI * f)) / 2;
      out.push({ t: a.t + f * MINUTE_MS * 60, h: a.tide + (b.tide - a.tide) * eased });
    }
  }
  if (hours.length) out.push({ t: hours[hours.length - 1].t, h: hours[hours.length - 1].tide });
  void dayStart;
  return out;
}

export function TideCurve({ day }: Props) {
  const { t, n1, formatLongDate } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof ResizeObserver === 'undefined') {
      setWidth(Math.max(240, el.clientWidth || window.innerWidth - 80));
      return;
    }
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w > 0) setWidth(Math.max(240, Math.round(w)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const height = width < 420 ? 170 : 210;

  const { path, ticks, band, points, huntBand } = useMemo(() => {
    const dayStart = day.hours.length ? day.hours[0].t : 0;
    const data = samples(day, dayStart);
    const values = [...data.map((p) => p.h), ...day.tideEvents.map((e) => e.h)];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(0.3, max - min);
    const innerW = width - PAD_L - PAD_R;
    const innerH = height - PAD_T - PAD_B;

    const x = (t: number) => PAD_L + ((t - dayStart) / DAY_MS) * innerW;
    const y = (h: number) => PAD_T + (1 - (h - min) / span) * innerH;

    const path = data
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.h).toFixed(1)}`)
      .join(' ');

    const tickCount = width < 420 ? 3 : 4;
    const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
      const h = min + (span * i) / tickCount;
      return { y: y(h), label: n1(h) };
    });

    const band = { x1: x(day.astro.sunrise), x2: x(day.astro.sunset) };
    const best = day.hunt.best;
    const huntBand = best ? { x1: x(best.start), x2: x(best.end) } : null;
    const points = day.tideEvents.map((e) => ({ x: x(e.t), y: y(e.h), e }));

    return { path, ticks, band, points, huntBand };
  }, [day, width, height]);

  const rangeText =
    day.coefficient != null
      ? t('curve.rangeCoef', { range: n1(day.tideRange), coef: day.coefficient })
      : t('curve.range', { range: n1(day.tideRange) });

  return (
    <div className="tide-curve" ref={ref}>
      <div className="curve-head">
        <span className="eyebrow">{t('common.tideCurve')} · {t('time.utc')}</span>
        <span className="muted">{rangeText}</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={`${t('curve.aria', { date: formatLongDate(day.date) })} — ${t('time.utc')}`}
        style={{ maxWidth: '100%', display: 'block' }}
      >
        <rect
          x={band.x1}
          y={PAD_T}
          width={Math.max(0, band.x2 - band.x1)}
          height={height - PAD_T - PAD_B}
          className="curve-daylight"
        />
        {huntBand && (
          <rect
            x={huntBand.x1}
            y={PAD_T}
            width={Math.max(0, huntBand.x2 - huntBand.x1)}
            height={height - PAD_T - PAD_B}
            className="curve-window"
          />
        )}
        {ticks.map((tick, i) => (
          <g key={i}>
            <line x1={PAD_L} y1={tick.y} x2={width - PAD_R} y2={tick.y} className="curve-grid" />
            <text x={PAD_L - 6} y={tick.y + 3.5} textAnchor="end" className="curve-axis-label">
              {tick.label}
            </text>
          </g>
        ))}
        <path d={path} className="curve-line" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => {
          const isHigh = p.e.type === 'high';
          const labelY = isHigh
            ? Math.max(PAD_T + 10, p.y - 8)
            : Math.min(height - PAD_B - 2, p.y + 16);
          const labelX = Math.min(Math.max(p.x, PAD_L + 18), width - PAD_R - 18);
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={3.2} className={`curve-dot ${p.e.type}`} />
              <text x={labelX} y={labelY} textAnchor="middle" className={`curve-label ${p.e.type}`}>
                {timeOf(p.e.t)}
              </text>
            </g>
          );
        })}
        {[0, 6, 12, 18, 24].map((h) => (
          <text
            key={h}
            x={PAD_L + (h / 24) * (width - PAD_L - PAD_R)}
            y={height - 6}
            textAnchor="middle"
            className="curve-hour-label"
          >
            {h === 24 ? '24' : `${h}`.padStart(2, '0')}
          </text>
        ))}
      </svg>
    </div>
  );
}
