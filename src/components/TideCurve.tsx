import type { DayView } from '../types';
import { m1, timeOf } from '../lib/format';

interface Props {
  day: DayView;
}

const W = 320;
const H = 96;
const PAD = 6;

export function TideCurve({ day }: Props) {
  const points = day.hours.map((h) => ({ x: h.hour + 0.5, y: h.tide }));
  if (points.length < 2) return null;

  const values = [...points.map((p) => p.y), ...day.tideEvents.map((e) => e.h)];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.4, max - min);

  const xs = (hour: number) => PAD + (hour / 24) * (W - PAD * 2);
  const ys = (v: number) => H - PAD - ((v - min) / span) * (H - PAD * 2);

  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xs(p.x).toFixed(1)},${ys(p.y).toFixed(1)}`)
    .join(' ');

  const sunriseHour = (day.astro.sunrise % 86_400_000) / 3_600_000;
  const sunsetHour = (day.astro.sunset % 86_400_000) / 3_600_000;

  return (
    <div className="tide-curve">
      <div className="curve-head">
        <span className="eyebrow">Tide curve</span>
        <span className="muted">
          Range {m1(day.tideRange)} m · coef. {day.coefficient}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tide curve for the day">
        <rect
          x={xs(sunriseHour)}
          y={0}
          width={Math.max(0, xs(sunsetHour) - xs(sunriseHour))}
          height={H}
          className="curve-daylight"
        />
        <line x1={0} y1={H - PAD} x2={W} y2={H - PAD} className="curve-axis" />
        <path d={path} className="curve-line" />
        {day.tideEvents.map((e, i) => (
          <g key={i}>
            <circle cx={xs((e.t % 86_400_000) / 3_600_000)} cy={ys(e.h)} r={3} className={`curve-dot ${e.type}`} />
            <text
              x={xs((e.t % 86_400_000) / 3_600_000)}
              y={e.type === 'high' ? ys(e.h) - 7 : ys(e.h) + 13}
              className="curve-label"
              textAnchor="middle"
            >
              {timeOf(e.t)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
