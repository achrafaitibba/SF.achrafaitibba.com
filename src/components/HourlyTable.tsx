import type { DayView } from '../types';
import { compass, m1, RANK_CLASS } from '../lib/format';
import { hourScore } from '../lib/conditions';
import { RANK_LABEL } from '../types';
import { pad2 } from '../lib/time';

interface Props {
  day: DayView;
}

export function HourlyTable({ day }: Props) {
  const rows = day.hours.filter((h) => h.hour >= 5 && h.hour <= 21);
  if (rows.length === 0) return null;

  return (
    <section className="section" aria-labelledby="hourly-title">
      <div className="section-head">
        <h2 id="hourly-title">Hour by hour</h2>
        <p className="muted">From 5 am to 9 pm.</p>
      </div>

      <div className="table-scroll">
        <table className="hourly">
          <thead>
            <tr>
              <th scope="col">Hour</th>
              <th scope="col">State</th>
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
            {rows.map((h) => {
              const score = hourScore(h, day.blocks);
              return (
                <tr key={h.t}>
                  <th scope="row">{pad2(h.hour)}:00</th>
                  <td>
                    <span className={`chip rank-${RANK_CLASS[score]}`}>{RANK_LABEL[score]}</span>
                  </td>
                  <td>{m1(h.swell)} m</td>
                  <td>
                    {Math.round(h.period)} s <span className="muted">· {compass(h.swellDir)}</span>
                  </td>
                  <td>{m1(h.chop)} m</td>
                  <td>
                    {Math.round(h.wind)} km/h <span className="muted">· {compass(h.windDir)}</span>
                  </td>
                  <td>{m1(h.current)} km/h</td>
                  <td>{m1(h.tide)} m</td>
                  <td>{m1(h.sst)} °C</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
