import type { DaySummary } from '../types';
import { fmtLongDate } from '../lib/time';

interface Props {
  days: DaySummary[];
  selected: string;
  today: string;
  onSelect: (date: string) => void;
  className?: string;
  label?: string;
}

/** The seven day pills. One component so every selector stays in sync. */
export function DayTabs({ days, selected, today, onSelect, className = '', label = 'Choose a day' }: Props) {
  return (
    <div className={`day-nav ${className}`} role="tablist" aria-label={label}>
      {days.map((d) => (
        <button
          key={d.date}
          type="button"
          role="tab"
          aria-selected={d.date === selected}
          className={`day-tab ${d.date === selected ? 'is-active' : ''}`}
          onClick={() => onSelect(d.date)}
        >
          {d.date === today ? 'Today' : fmtLongDate(d.date).split(' ')[0]}
        </button>
      ))}
    </div>
  );
}
