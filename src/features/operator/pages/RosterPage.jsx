import { DateCalendar } from '../../../components/common/DateCalendar';
import { Modal } from '../../../components/common/Modal';
import { loadRoster, validDay } from '../../../utils/calendar';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { personal } from '../../../api/workspaceApi';
import { useAuth } from '../../../hooks/useAuth';
import { MotionCard } from '../../../components/animation/MotionCard';
import { Button } from '../../../components/common/Button';
import { IconButton } from '../../../components/common/IconButton';
import { formatSydneyDate, todaySydneyISO } from '../../../utils/dateTime';
import { addDays, weekFrom } from '../../../utils/scheduling';

export function shiftText(day) {
  if (!day) return '—';
  if (day.status === 'leave') return 'Leave';
  if (day.status === 'off') return 'Off';
  return day.start_time && day.end_time
    ? day.start_time.slice(0, 5) + ' – ' + day.end_time.slice(0, 5) + (day.is_overnight ? ' (+1)' : '')
    : day.display;
}
export function WeekControls({ start, setStart, pay = false, end, onPick }) {
  return (
    <section className="aw-toolbar ws-heading">
      <div className="aw-toolbar__period">
        <CalendarDays size={20} />
        <div>
          <strong>
            {formatSydneyDate(start)} – {formatSydneyDate(end || addDays(start, 6))}
          </strong>
          <small>
            {end ? 'Custom dates' : pay ? 'Wednesday – Tuesday' : 'Monday – Sunday'} · Sydney time
          </small>
        </div>
      </div>
      <div className="ws-actions">
        {onPick && (
          <Button size="sm" variant="soft" icon={CalendarDays} onClick={onPick}>
            Date range
          </Button>
        )}
        <IconButton label="Previous week" onClick={() => setStart(addDays(start, -7))}>
          <ChevronLeft size={18} />
        </IconButton>
        <Button
          size="sm"
          variant="soft"
          onClick={() => setStart(weekFrom(todaySydneyISO(), pay ? 3 : 1))}
        >
          Today
        </Button>
        <IconButton label="Next week" onClick={() => setStart(addDays(start, 7))}>
          <ChevronRight size={18} />
        </IconButton>
      </div>
    </section>
  );
}
export function Days({ days, longDates = false }) {
  return (
    <div className="ws-days">
      {days.map((day) => (
        <div
          key={day.date}
          className={'ws-day ' + day.status}
          aria-current={day.date === todaySydneyISO() ? 'date' : undefined}
        >
          <small>
            {day.weekday.slice(0, 3)} ·{' '}
            {longDates ? formatSydneyDate(day.date).slice(0, 6) : day.date.slice(8)}
          </small>
          <strong>{shiftText(day)}</strong>
        </div>
      ))}
    </div>
  );
}
export default function RosterPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();

  const from = params.get('from'),
    to = params.get('to'),
    week = params.get('week');
  const custom = validDay(from) && validDay(to) && from <= to;
  const start = custom ? from : weekFrom(validDay(week) ? week : todaySydneyISO());
  const end = custom ? to : addDays(start, 6);
  const [draft, setDraft] = useState(null);
  const [result, setResult] = useState({});
  const [version, retry] = useState(0);
  const key = user.id + '-' + start + '-' + end;
  // Long ranges are paged so a single selection never sends hundreds of simultaneous requests.
  const urlPage = Number(params.get('page'));
  const pages = Math.ceil(((Date.parse(end) - Date.parse(start)) / 86400000 + 1) / 42);
  const page = Number.isInteger(urlPage) && urlPage > 0 && urlPage <= pages ? urlPage : 1;
  const first = addDays(start, (page - 1) * 42);
  const last = (Date.parse(end) - Date.parse(first)) / 86400000 > 41 ? addDays(first, 41) : end;
  useEffect(() => {
    let live = true;
    setResult({});
    loadRoster(
      first,
      last,
      (week) => personal.week(week, user.id),
      () => live,
    )
      .then((days) => {
        if (live) setResult({ key, page, days });
      })
      .catch((error) => {
        if (live) setResult({ key, page, error: error.message });
      });
    return () => {
      live = false;
    };
  }, [key, page, user.id, first, last, version]);
  return (
    <main className="page">
      <WeekControls
        start={start}
        end={custom ? end : null}
        onPick={() => setDraft([start, end])}
        setStart={(date) => setParams({ week: weekFrom(date) })}
      />
      <MotionCard className="ws-panel" hoverLift={false}>
        <div className="ws-heading">
          <h2>My Roster</h2>
          {pages > 1 && (
            <div className="ws-actions">
              <Button
                variant="soft"
                size="sm"
                disabled={page === 1}
                onClick={() => setParams({ from, to, page: String(page - 1) })}
              >
                Earlier dates
              </Button>
              <span>
                {formatSydneyDate(first)} – {formatSydneyDate(last)}
              </span>
              <Button
                variant="soft"
                size="sm"
                disabled={page === pages}
                onClick={() => setParams({ from, to, page: String(page + 1) })}
              >
                Later dates
              </Button>
            </div>
          )}
        </div>
        {result.key !== key || result.page !== page ? (
          'Loading roster…'
        ) : result.error ? (
          <div role="alert">
            {result.error} <Button onClick={() => retry((v) => v + 1)}>Retry</Button>
          </div>
        ) : (
          <>
            <Days days={result.days} longDates={custom} />
            <p>
              {result.days.filter((d) => d.status === 'on').length} scheduled{' '}
              {result.days.filter((d) => d.status === 'on').length === 1 ? 'day' : 'days'} shown
              {result.days.some((d) => d.is_overnight) &&
                ' · +1 means the shift ends the following day.'}
            </p>
          </>
        )}
      </MotionCard>
      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        size="sm"
        title="Roster dates"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button
              disabled={!draft?.length}
              onClick={() => {
                setParams({ from: draft[0], to: draft[1] || draft[0] });
                setDraft(null);
              }}
            >
              Apply dates
            </Button>
          </>
        }
      >
        {draft && (
          <div className="roster-calendar">
            <DateCalendar mode="range" value={draft} onChange={setDraft} />
            <div className="dc-summary" aria-live="polite">
              <strong>
                {draft.length
                  ? draft.map((d) => formatSydneyDate(d)).join(' – ')
                  : 'Select a start date'}
              </strong>
              <small>
                {draft.length === 1
                  ? 'Choose an end date or apply for one day.'
                  : 'Select the first and last dates to view.'}
              </small>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
