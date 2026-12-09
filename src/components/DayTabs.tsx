import type { DaySummary } from '../types';
import { useI18n } from '../i18n';

interface Props {
  days: DaySummary[];
  selected: string;
  today: string;
  onSelect: (date: string) => void;
  className?: string;
  label?: string;
}

/** The seven day pills. One component so every selector stays in sync. */
export function DayTabs({ days, selected, today, onSelect, className = '', label }: Props) {
  const { t, formatWeekday } = useI18n();
  return (
    <div className={`day-nav ${className}`} role="tablist" aria-label={label ?? t('common.chooseDay')}>
      {days.map((d) => (
        <button
          key={d.date}
          type="button"
          role="tab"
          aria-selected={d.date === selected}
          className={`day-tab ${d.date === selected ? 'is-active' : ''}`}
          onClick={() => onSelect(d.date)}
        >
          {d.date === today ? t('common.today') : formatWeekday(d.date)}
        </button>
      ))}
    </div>
  );
}
