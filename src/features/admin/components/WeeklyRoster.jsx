import { useReducedMotionPreference as useReducedMotion } from '../../../hooks/useMotionPreferences';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  MoreHorizontal,
  Plus,
  Radio,
  Settings2,
  XCircle,
} from 'lucide-react';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { Button } from '../../../components/common/Button';
import { MotionCard } from '../../../components/animation/MotionCard';
import { IconButton } from '../../../components/common/IconButton';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { todaySydneyISO } from '../../../utils/dateTime';
import { useResponsiveTable } from '../../../hooks/useResponsiveTable';
import { titleCase } from '../../../utils/formatters';

function normaliseStatus(value) {
  return String(value || '').trim().toLowerCase();
}

function getScheduleType(day) {
  const status = normaliseStatus(day?.status);
  if (status === 'on') return 'on';
  if (status === 'leave') return 'leave';
  if (status === 'off') return 'off';
  return status || 'off';
}

function getScheduleLabel(day) {
  return day?.display || titleCase(day?.status || 'Off');
}

function getAttendanceStatus(item) {
  return normaliseStatus(item?.status || item?.attendance_status);
}

function buildAttendanceMap(items = []) {
  const map = new Map();
  items.forEach((item) => {
    if (item?.user_id == null) return;
    const status = getAttendanceStatus(item);
    const active = status === 'checked_in' && !item?.check_out_at;
    const present = Boolean(item?.check_in_at) || ['checked_in', 'checked_out', 'missing_clock_out'].includes(status);
    if (!present) return;
    const key = String(item.user_id);
    const current = map.get(key);
    map.set(key, { present: true, active: Boolean(current?.active) || active });
  });
  return map;
}

function getOperatorDay(operator, headerDay, index) {
  const days = operator?.days || [];
  return days.find((day) => day?.date && headerDay?.date && day.date === headerDay.date)
    || days[index]
    || { ...headerDay, status: 'off', display: 'Off' };
}

function employeeName(operator) {
  return operator?.full_name || operator?.username || operator?.employee_no || `Employee #${operator?.user_id ?? '—'}`;
}

function employeeMeta(operator) {
  return [operator?.position, operator?.department, operator?.employee_no].filter(Boolean).join(' · ') || 'Employee';
}

function ScheduleBadge({ day }) {
  const type = getScheduleType(day);
  return (
    <span className={`roster-schedule-badge roster-schedule-badge--${type}`}>
      <span className="roster-schedule-badge__dot" />
      <span>{getScheduleLabel(day)}</span>
    </span>
  );
}

function AttendanceBadge({ active }) {
  return (
    <span className={`roster-attendance-badge ${active ? 'roster-attendance-badge--onsite' : 'roster-attendance-badge--present'}`}>
      {active ? <Radio size={11} /> : <CheckCircle2 size={11} />}
      <span>{active ? 'On Site' : 'Present'}</span>
    </span>
  );
}

function DayActions({ operator, day, onEditSchedule, onDeleteSchedule }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    function close(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  if (!onEditSchedule && !onDeleteSchedule) return null;

  return (
    <div className={`roster-day-actions ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className="roster-day-actions__trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
      >
        <MoreHorizontal size={15} /><span>Manage</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="roster-day-action-menu"
            role="menu"
            initial={reduceMotion ? false : { opacity: 0, y: 5, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
          >
            {onEditSchedule && (
              <button type="button" role="menuitem" onClick={() => { setOpen(false); onEditSchedule({ operator, day }); }}>
                <span className="roster-day-action-menu__icon"><Settings2 size={14} /></span>
                <span><strong>Edit schedule</strong><small>Change this day</small></span>
              </button>
            )}
            {onEditSchedule && onDeleteSchedule && <i />}
            {onDeleteSchedule && (
              <button type="button" role="menuitem" className="is-danger" onClick={() => { setOpen(false); onDeleteSchedule({ operator, day }); }}>
                <span className="roster-day-action-menu__icon"><XCircle size={14} /></span>
                <span><strong>Remove override</strong><small>Keep recurring shift</small></span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function RosterSkeleton() {
  return (
    <div className="roster-skeleton" aria-label="Loading weekly roster">
      <div className="roster-skeleton__table">
        <div className="roster-skeleton__head">
          {Array.from({ length: 8 }, (_, index) => <span className="skeleton-line" key={index} />)}
        </div>
        {Array.from({ length: 4 }, (_, rowIndex) => (
          <div className="roster-skeleton__row" key={rowIndex}>
            {Array.from({ length: 8 }, (_, cellIndex) => <span className="skeleton-line" key={cellIndex} />)}
          </div>
        ))}
      </div>
      <div className="roster-skeleton__cards">
        {Array.from({ length: 3 }, (_, index) => (
          <div className="data-card data-card--skeleton" key={index}>
            <span className="skeleton-line skeleton-line--wide" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line--short" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function WeeklyRoster({
  data,
  loading,
  error = '',
  onRetry,
  todayAttendance = [],
  onPrevious,
  onNext,
  onToday,
  onCreateSchedule,
  onEditSchedule,
  onDeleteSchedule,
}) {
  const operators = data?.operators || [];
  const [renderLimit, setRenderLimit] = useState(20);
  const [appending, startTransition] = useTransition();
  useEffect(() => { setRenderLimit(20); }, [data]);
  const visibleOperators = operators.slice(0, renderLimit);
  const hasMore = renderLimit < operators.length;
  function appendOperators() {
    startTransition(() => setRenderLimit((current) => Math.min(current + 20, operators.length)));
  }
  const headers = operators[0]?.days || data?.days || [];
  const tableRef = useResponsiveTable(headers.length + 1);
  const today = todaySydneyISO();
  const attendanceMap = useMemo(() => buildAttendanceMap(todayAttendance), [todayAttendance]);

  return (
    <MotionCard className="dashboard-panel roster-card roster-card--management" delay={0.12} hoverLift={false}>
      <div className="panel-heading roster-card__header">
        <div className="panel-heading__title">
          <span className="panel-heading__icon"><CalendarDays size={18} /></span>
          <div><span className="eyebrow">Workforce schedule</span><h2>Weekly Shift &amp; Leave</h2><p>{data?.week_start || '—'} → {data?.week_end || '—'}</p></div>
        </div>
        <div className="roster-card__header-actions">
          {onCreateSchedule && <button type="button" className="roster-add-button" onClick={onCreateSchedule}><Plus size={15} />Add Schedule</button>}
          <div className="roster-card__controls">
            <IconButton label="Previous week" onClick={onPrevious}><ChevronLeft size={17} /></IconButton>
            <button type="button" className="today-button" onClick={onToday}>Today</button>
            <IconButton label="Next week" onClick={onNext}><ChevronRight size={17} /></IconButton>
          </div>
        </div>
      </div>

      <div className="roster-legend-bar">
        <div className="roster-legend">
          <span><i className="is-scheduled" />Scheduled</span>
          <span><i className="is-leave" />Leave</span>
          <span><i className="is-off" />Off</span>
          <span><CheckCircle2 size={12} />Present</span>
          <span><Radio size={12} />On Site</span>
        </div>
        {onEditSchedule && <small>Use Manage to edit a day or Add Schedule for a date range.</small>}
      </div>

      {error && <div className="data-error-state" role="alert">
        <div><strong>Unable to load the weekly roster</strong><span>{error}</span></div>
        {onRetry && <Button variant="soft" size="sm" onClick={onRetry}>Retry roster</Button>}
      </div>}
      {loading ? (
        <RosterSkeleton />
      ) : operators.length === 0 ? (
        <div className="empty-inline">No roster data is available for this week.</div>
      ) : (
        <div className="roster-table-shell" ref={tableRef}>
          <div className="roster-scroll">
            <table className="roster-table roster-table--bordered">
              <thead>
                <tr>
                  <th>Operator</th>
                  {headers.map((day, index) => {
                    const isToday = day?.date === today;
                    return (
                      <th key={day?.date || index} className={isToday ? 'is-today' : ''}>
                        <div className="roster-day-head"><span>{titleCase(day?.weekday || '').slice(0, 3)}</span><strong>{String(day?.date || '').slice(8, 10)}</strong>{isToday && <small>Today</small>}</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visibleOperators.map((operator, operatorIndex) => {
                  const attendance = attendanceMap.get(String(operator?.user_id));
                  return (
                    <tr key={operator?.user_id || operatorIndex}>
                      <td data-label="Operator">
                        <div className="roster-person"><UserAvatar name={employeeName(operator)} size="sm" /><div><strong>{employeeName(operator)}</strong><span>{employeeMeta(operator)}</span></div></div>
                      </td>
                      {headers.map((headerDay, dayIndex) => {
                        const day = getOperatorDay(operator, headerDay, dayIndex);
                        const isToday = headerDay?.date === today || day?.date === today;
                        const isPresent = isToday && Boolean(attendance?.present);
                        const isActive = isToday && Boolean(attendance?.active);
                        const type = getScheduleType(day);
                        return (
                          <td key={headerDay?.date || dayIndex} data-label={`${titleCase(headerDay?.weekday || '').slice(0, 3)} ${String(headerDay?.date || '').slice(8, 10)}`} className={`roster-day-cell roster-day-cell--${type} ${isToday ? 'is-today' : ''}`}>
                            <div className="roster-day">
                              {isPresent && <AttendanceBadge active={isActive} />}
                              <ScheduleBadge day={day} />
                              {day?.shift_name && <small className="roster-day__shift">{day.shift_name}</small>}
                              {isToday && !isPresent && type === 'on' && <span className="roster-day__note"><Clock3 size={10} />Not clocked in</span>}
                              {isToday && !isPresent && type === 'off' && <span className="roster-day__note"><Coffee size={10} />Rest day</span>}
                              <DayActions operator={operator} day={day} onEditSchedule={onEditSchedule} onDeleteSchedule={onDeleteSchedule} />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {!loading && !error && operators.length > 0 && <InfiniteLoadTrigger
        hasMore={hasMore} loading={appending} onLoadMore={appendOperators}
        loadingLabel="Rendering more operators..."
        endLabel={`${operators.length} operator${operators.length===1?'':'s'} shown for this week.`}
      />}
    </MotionCard>
  );
}
