import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from './IconButton';
import { formatSydneyDate, todaySydneyISO } from '../../utils/dateTime';
import { monthDays, selectDay, weekend } from '../../utils/calendar';

const monthFormat = new Intl.DateTimeFormat('en-AU', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
export function DateCalendar({ mode, value, onChange, workdays = false, disabled = false }) {
  const today = todaySydneyISO();
  const [month, setMonth] = useState(() => (value[0] || today).slice(0, 7));
  const days = monthDays(month);
  const offset = (new Date(days[0]).getUTCDay() + 6) % 7;
  const range = mode === 'range' && value.length === 2;
  function move(n) {
    const date = new Date(days[0]);
    date.setUTCMonth(date.getUTCMonth() + n);
    setMonth(date.toISOString().slice(0, 7));
  }
  return (
    <section className="date-calendar" aria-label="Calendar">
      <div className="dc-nav">
        <IconButton
          label="Previous month"
          disabled={disabled || month === '0001-01'}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={17} />
        </IconButton>
        <strong aria-live="polite">{monthFormat.format(new Date(days[0]))}</strong>
        <IconButton
          label="Next month"
          disabled={disabled || month === '9999-12'}
          onClick={() => move(1)}
        >
          <ChevronRight size={17} />
        </IconButton>
      </div>
      <div className="dc-grid">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {days.map((day, i) => {
          const excluded = workdays && weekend(day);
          const edge = value.includes(day);
          const inside = range && value[0] < day && day < value[1];
          return (
            <button
              type="button"
              key={day}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              disabled={disabled || excluded}
              aria-label={formatSydneyDate(day)}
              aria-current={day === today ? 'date' : undefined}
              aria-pressed={!excluded && (edge || inside)}
              className={edge ? 'dc-edge' : inside && !excluded ? 'dc-fill' : ''}
              onClick={() => onChange(selectDay(mode, value, day))}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="dc-foot">
        <button type="button" disabled={disabled} onClick={() => setMonth(today.slice(0, 7))}>
          This month
        </button>
        <button type="button" disabled={disabled || !value.length} onClick={() => onChange([])}>
          Clear
        </button>
      </div>
    </section>
  );
}
