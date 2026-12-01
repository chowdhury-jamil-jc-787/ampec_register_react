import { Fragment, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Printer, RefreshCw, Save } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { SearchBox } from '../../../components/common/SearchBox';
import { TextArea } from '../../../components/common/TextArea';
import { useToast } from '../../../hooks/useToast';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { ClockOutModal } from '../components/ClockOutModal';

const ZONE = 'Australia/Sydney';
const WORKDAYS = [0, 1, 2, 5, 6];
const WEEKEND = [3, 4];

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
});

const clockFormatter = new Intl.DateTimeFormat('en-AU', {
  timeZone: ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

const dayFormatters = new Map();

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function moveDate(value, days) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function sydneyDate(value = new Date()) {
  const parts = Object.fromEntries(
    dateFormatter.formatToParts(value).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function weekWednesday(value) {
  const day = isDate(value) ? value : sydneyDate();
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return moveDate(day, -((weekday + 4) % 7));
}

function dayLabel(value, options) {
  const key = JSON.stringify(options);
  if (!dayFormatters.has(key)) {
    dayFormatters.set(key, new Intl.DateTimeFormat('en-AU', {
      timeZone: 'UTC', ...options,
    }));
  }
  return dayFormatters.get(key).format(new Date(`${value}T12:00:00Z`));
}

function periodLabel(start, end) {
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  return `${dayLabel(start, options)} – ${dayLabel(end, options)}`;
}

function clockLabel(value) {
  const date = new Date(value || NaN);
  return Number.isNaN(date.getTime()) ? '—' : clockFormatter.format(date);
}

function hoursLabel(seconds) {
  const minutes = Math.round(Math.max(0, Number(seconds) || 0) / 60);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours}h${remainder ? ` ${String(remainder).padStart(2, '0')}m` : ''}`;
}

function distanceLabel(value) {
  if (value == null || value === '') return '—';
  const number = Number(value);
  return Number.isFinite(number) ? `${Number(number.toFixed(1))} m` : '—';
}

function employeeName(employee) {
  return employee.full_name || `Employee #${employee.user_id}`;
}

function sessionsFor(employee, day) {
  return employee.days?.[day]?.sessions || [];
}

function leavesFor(employee, day) {
  return employee.days?.[day]?.approved_leaves || [];
}

function leaveOnly(employee, day) {
  return leavesFor(employee, day).length > 0 && !sessionsFor(employee, day).length;
}

function missingLabel(session) {
  return session.status === 'checked_in' ? 'Open' : 'Missing';
}

function leaveDetails(leave) {
  const type = String(leave.leave_type || '').trim().toLowerCase();

  const known = {
    annual_leave: ['AL', 'Annual Leave', 'annual'],
    sick_leave: ['SL', 'Sick Leave', 'sick'],
    casual_leave: ['CL', 'Casual Leave', 'other'],
    unpaid_leave: ['UL', 'Unpaid Leave', 'other'],
    other: ['OL', leave.other_leave_type || 'Other Leave', 'other'],
    other_leave: ['OL', leave.other_leave_type || 'Other Leave', 'other'],
  };

  if (!type) return ['Leave', 'Approved Leave', 'other'];

  return known[type] || [
    'Leave',
    type.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    'other',
  ];
}

function LeaveContent({ employee, day, conflict = false }) {
  const leaves = leavesFor(employee, day);
  if (!leaves.length) return null;

  return (
    <div className="aw-leave-content">
      {leaves.map((leave, index) => {
        const [code, label, tone] = leaveDetails(leave);
        return (
          <span
            className={`aw-leave-badge aw-leave-badge--${tone}`}
            key={leave.leave_request_id ?? index}
          >
            <strong>{code}</strong>
            <small>{label}</small>
          </span>
        );
      })}
      {conflict && (
        <span className="aw-daily-alert aw-leave-conflict">
          Attendance + leave
        </span>
      )}
    </div>
  );
}

function SessionDetails({ session, direction, day, canClockOut, onClockOut }) {
  if (!session) return <span className="aw-no-entry">—</span>;

  const incoming = direction === 'in';
  const stamp = incoming ? session.check_in_at : session.check_out_at;
  const distance = incoming ? session.check_in_distance : session.check_out_distance;
  const missing = !incoming && !stamp;
  const date = stamp ? new Date(stamp) : null;
  const actualDay = date && !Number.isNaN(date.getTime()) ? sydneyDate(date) : null;

  return (
    <div className={`aw-session${missing ? ' aw-session--missing' : ''}`}>
      <strong>{missing ? missingLabel(session) : clockLabel(stamp)}</strong>
      <small>{distanceLabel(distance)}</small>
      {actualDay && actualDay !== day && (
        <small className="aw-session__next-day">
          {dayLabel(actualDay, { day: 'numeric', month: 'short' })}
        </small>
      )}
      {missing && canClockOut && (
        <button
          type="button"
          className="aw-remarks-edit aw-no-print"
          aria-label={`Correct clock-out for session ${session.id}`}
          onClick={() => onClockOut(session)}
        >
          <Pencil size={12} /> OUT
        </button>
      )}
    </div>
  );
}

function DailyTotal({ employee, day }) {
  const info = employee.days?.[day];

  return sessionsFor(employee, day).length ? (
    <>
      Total: <strong>{hoursLabel(info?.completed_seconds)}</strong>
      <LeaveContent
        employee={employee}
        day={day}
        conflict={Boolean(info?.leave_attendance_conflict || leavesFor(employee, day).length)}
      />
      {info?.incomplete_count > 0 && (
        <span className="aw-daily-alert">Check OUT</span>
      )}
    </>
  ) : (
    <span className="aw-muted">—</span>
  );
}

function WeeklyTotal({ employee, weekendDays, canClockOut, onClockOut }) {
  return (
    <div>
      <strong>{hoursLabel(employee.period_seconds)}</strong>
      {weekendDays
        .filter((day) => sessionsFor(employee, day).length || leavesFor(employee, day).length)
        .map((day) => (
          <div
            key={day}
            style={{ marginTop: 6, borderTop: '1px solid var(--line)', paddingTop: 4 }}
          >
            <small>
              {dayLabel(day, { weekday: 'short' })}: {hoursLabel(employee.days?.[day]?.completed_seconds)}
            </small>
            <LeaveContent
              employee={employee}
              day={day}
              conflict={Boolean(
                employee.days?.[day]?.leave_attendance_conflict ||
                sessionsFor(employee, day).length
              )}
            />
            {sessionsFor(employee, day).map((session) => (
              <div key={session.id} style={{ marginTop: 4 }}>
                <small>
                  {clockLabel(session.check_in_at)} / {session.check_out_at ? clockLabel(session.check_out_at) : missingLabel(session)}
                </small>
                <small>
                  {distanceLabel(session.check_in_distance)} / {distanceLabel(session.check_out_distance)}
                </small>
                {!session.check_out_at && canClockOut && (
                  <button
                    type="button"
                    className="aw-remarks-edit aw-no-print"
                    aria-label={`Correct clock-out for session ${session.id}`}
                    onClick={() => onClockOut(session)}
                  >
                    <Pencil size={12} /> OUT
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}

function RemarksContent({ employee, canEdit, onEdit }) {
  return (
    <div className="aw-remarks-content" style={{ alignItems: 'center' }}>
      <span className="aw-remarks-content__text">
        {employee.remarks?.trim() || '—'}
      </span>
      {employee.incomplete_count > 0 && (
        <span className="aw-flag">{employee.incomplete_count} incomplete</span>
      )}
      {canEdit && (
        <button
          type="button"
          className="aw-remarks-edit aw-no-print"
          onClick={() => onEdit(employee)}
          aria-label={`Edit remarks for ${employeeName(employee)}`}
        >
          <Pencil size={13} /> Edit
        </button>
      )}
    </div>
  );
}

function WeeklySheet({ report, employees, canEdit, onEdit, canClockOut, onClockOut }) {
  const workdays = WORKDAYS.map((offset) => moveDate(report.start_date, offset));
  const weekendDays = WEEKEND.map((offset) => moveDate(report.start_date, offset));
  const actions = { canClockOut, onClockOut };
  const remarks = { canEdit, onEdit };

  return (
    <div className="aw-sheet" id="aw-print-sheet">
      <header className="aw-sheet__heading">
        <div className="aw-sheet__brand">
          ampec <span>TECHNOLOGIES</span>
        </div>
        <div className="aw-sheet__heading-copy">
          <h2>Weekly Attendance Timesheet</h2>
          <p>{periodLabel(report.start_date, report.end_date)}</p>
          <small>Wednesday – Tuesday · Sydney time</small>
        </div>
      </header>

      <div className="aw-sheet__table-wrap">
        <table className="aw-weekly-table" aria-label="Weekly employee attendance timesheet">
          <thead>
            <tr>
              <th rowSpan={2} className="aw-th-number">No.</th>
              <th rowSpan={2} className="aw-th-name">Employee</th>
              {workdays.map((day) => (
                <th colSpan={2} key={day} className="aw-th-day">
                  {dayLabel(day, { weekday: 'long' })}
                  <small>{dayLabel(day, { day: 'numeric', month: 'short' })}</small>
                </th>
              ))}
              <th rowSpan={2} className="aw-th-total">Weekly total</th>
              <th rowSpan={2} className="aw-th-remarks">Remarks</th>
            </tr>
            <tr>
              {workdays.map((day) => (
                <Fragment key={day}>
                  <th className="aw-th-sub">IN</th>
                  <th className="aw-th-sub">OUT</th>
                </Fragment>
              ))}
            </tr>
          </thead>

          {employees.map((employee, index) => {
            const count = Math.max(
              1, ...workdays.map((day) => sessionsFor(employee, day).length),
            );
            const showDailyRow = workdays.some((day) => !leaveOnly(employee, day));
            const rowSpan = count + Number(showDailyRow);

            return (
              <tbody key={employee.user_id}>
                {Array.from({ length: count }, (_, row) => (
                  <tr className="aw-weekly-table__person-row" key={row}>
                    {row === 0 && (
                      <>
                        <td rowSpan={rowSpan}>{index + 1}</td>
                        <td rowSpan={rowSpan} className="aw-name-cell" style={{ textAlign: 'center' }}>
                          <strong>{employeeName(employee)}</strong>
                          <small>{employee.employee_no || `ID ${employee.user_id}`}</small>
                        </td>
                      </>
                    )}

                    {workdays.map((day) => {
                      // Approved leave occupies the complete day cell.
                      if (leaveOnly(employee, day)) {
                        return row === 0 ? (
                          <td
                            key={day}
                            colSpan={2}
                            rowSpan={rowSpan}
                            className="aw-leave-cell"
                          >
                            <LeaveContent employee={employee} day={day} />
                          </td>
                        ) : null;
                      }

                      // Actual attendance remains visible even on leave days.
                      const session = sessionsFor(employee, day)[row];

                      return (
                        <Fragment key={day}>
                          <td>
                            <SessionDetails session={session} direction="in" day={day} {...actions} />
                          </td>
                          <td>
                            <SessionDetails session={session} direction="out" day={day} {...actions} />
                          </td>
                        </Fragment>
                      );
                    })}

                    {row === 0 && (
                      <>
                        <td rowSpan={rowSpan} className="aw-total-cell">
                          <WeeklyTotal employee={employee} weekendDays={weekendDays} {...actions} />
                        </td>
                        <td rowSpan={rowSpan} className="aw-remarks-cell">
                          <RemarksContent employee={employee} {...remarks} />
                        </td>
                      </>
                    )}
                  </tr>
                ))}

                {showDailyRow && (
                  <tr className="aw-weekly-table__daily-row">
                    {workdays.filter((day) => !leaveOnly(employee, day)).map((day) => (
                      <td colSpan={2} key={day}>
                        <DailyTotal employee={employee} day={day} />
                      </td>
                    ))}
                  </tr>
                )}
              </tbody>
            );
          })}
        </table>
      </div>

      {!employees.length && (
        <div className="aw-report-empty">No employees found for this pay week.</div>
      )}
    </div>
  );
}

export default function AdminAttendancePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission(user, 'attendance.manage');
  const canClockOut = hasPermission(user, 'attendance.clock_out');
  const [params, setParams] = useSearchParams();

  const weekStart = weekWednesday(params.get('week'));
  const weekEnd = moveDate(weekStart, 6);

  const [query, setQuery] = useState('');
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(null);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);

  const current = result?.week === weekStart && result?.version === version;
  const report = current ? result.report : null;
  const loading = !current;
  const error = current ? result.error : null;
  const reload = () => setVersion((value) => value + 1);

  useEffect(() => {
    const next = new URLSearchParams(params);
    next.delete('view');
    next.delete('status');
    next.set('week', weekStart);

    if (next.toString() !== params.toString()) {
      setParams(next, { replace: true });
    }
  }, [params, setParams, weekStart]);

  useEffect(() => {
    let active = true;

    adminApi.weeklyAttendanceReport({ weekStart })
      .then((data) => {
        if (
          !isDate(data?.start_date) ||
          data.start_date !== weekStart ||
          data.end_date !== moveDate(weekStart, 6) ||
          !Array.isArray(data.employees)
        ) {
          throw new Error('Unexpected weekly report response.');
        }
        if (active) {
          setResult({ week: weekStart, version, report: data, error: null });
        }
      })
      .catch((error) => {
        if (active) {
          setResult({ week: weekStart, version, report: null, error });
        }
      });

    return () => { active = false; };
  }, [weekStart, version]);

  const employees = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (report?.employees || []).filter((person) =>
      [person.full_name, person.employee_no, person.department]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }, [report, query]);

  const suggestions = useMemo(() => {
    const seen = new Set();
    return (report?.employees || [])
      .flatMap((person) => [
        [person.full_name, person.employee_no || 'Employee'],
        [person.employee_no, 'Employee number'],
      ])
      .filter(([value]) => {
        const key = String(value || '').trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 50)
      .map(([title, subtitle], index) => ({
        id: `employee-${index}`, title, subtitle,
      }));
  }, [report]);

  function selectWeek(value) {
    const next = new URLSearchParams(params);
    next.delete('view');
    next.delete('status');
    next.set('week', weekWednesday(value));
    setParams(next);
  }

  function openRemarks(employee) {
    setEditing({ ...employee, weekStartDate: weekStart });
    setDraft(employee.remarks || '');
  }

  async function saveRemarks(clear = false) {
    if (!editing || saving || !canManage) return;
    const text = draft.trim();

    if (!clear && (!text || text.length > 5000)) {
      showToast('Enter 1–5,000 characters or use Clear remarks.', { type: 'error' });
      return;
    }

    setSaving(true);
    try {
      if (clear) {
        await adminApi.deleteWeeklyRemark(editing.user_id, editing.weekStartDate);
      } else {
        await adminApi.saveWeeklyRemark({
          userId: editing.user_id,
          weekStartDate: editing.weekStartDate,
          remarks: text,
        });
      }
      showToast(clear ? 'Remarks cleared.' : 'Remarks saved.', { type: 'success' });
      setEditing(null);
      reload();
    } catch (error) {
      showToast(error.message || 'Unable to save remarks.', { type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageTransition className="page aw-attendance-page">
      <style>{`
        @media screen {
          .aw-attendance-page .aw-sheet__heading {
            display: none !important;
          }
          .aw-attendance-page .aw-sheet__table-wrap {
            display: block !important;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            overflow-x: auto;
            overflow-y: hidden;
            overscroll-behavior-x: contain;
          }
          .aw-attendance-page .aw-weekly-table {
            display: table !important;
            width: 100%;
            min-width: 960px;
            table-layout: fixed;
          }
          .aw-attendance-page .aw-sheet {
            padding: clamp(10px, 1.4vw, 20px) !important;
          }
        }
      `}</style>

      <section className="aw-toolbar aw-no-print" aria-label="Weekly timesheet controls">
        <div className="aw-toolbar__period">
          <CalendarDays size={20} />
          <div>
            <small>Weekly attendance</small>
            <strong>{periodLabel(weekStart, weekEnd)}</strong>
            <span>Wednesday – Tuesday · Sydney time</span>
          </div>
        </div>

        <div className="aw-toolbar__controls">
          <button
            type="button"
            aria-label="Previous week"
            title="Previous week"
            onClick={() => selectWeek(moveDate(weekStart, -7))}
          >
            <ChevronLeft size={18} />
          </button>

          <label className="aw-date-picker">
            Select date
            <input
              type="date"
              value={weekStart}
              onChange={(event) => {
                if (isDate(event.target.value)) selectWeek(event.target.value);
              }}
            />
          </label>

          <button
            type="button"
            aria-label="Next week"
            title="Next week"
            onClick={() => selectWeek(moveDate(weekStart, 7))}
          >
            <ChevronRight size={18} />
          </button>

          <Button variant="soft" size="sm" onClick={() => selectWeek(sydneyDate())}>
            This week
          </Button>

          <button
            type="button"
            aria-label="Refresh report"
            title="Refresh report"
            disabled={loading}
            onClick={reload}
          >
            <RefreshCw size={16} />
          </button>

          <Button
            size="sm"
            icon={Printer}
            disabled={loading || !report || !!error}
            onClick={() => window.print()}
          >
            Print / Save PDF
          </Button>
        </div>

        <div style={{ flex: '1 1 100%', minWidth: 0 }}>
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search employee name or number…"
            suggestions={suggestions}
          />
        </div>
      </section>

      <div className="aw-report-region" aria-busy={loading}>
        {loading ? (
          <div className="aw-report-state" aria-busy="true" aria-label="Loading weekly timesheet">
            <div className="aw-report-skeleton" />
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="aw-report-skeleton aw-report-skeleton--row" />
            ))}
          </div>
        ) : error ? (
          <div className="aw-report-state" role="alert">
            <strong>Unable to load the weekly timesheet</strong>
            <p>
              {error.message || 'Request failed.'}
              {error.status === 404 ? ' Check that the API origin points to the updated backend.' : ''}
            </p>
            <Button size="sm" variant="soft" icon={RefreshCw} onClick={reload}>
              Retry
            </Button>
          </div>
        ) : report && (
          <WeeklySheet
            report={report}
            employees={employees}
            canEdit={canManage}
            onEdit={openRemarks}
            canClockOut={canClockOut}
            onClockOut={setSelected}
          />
        )}
      </div>

      <Modal
        open={!!editing}
        onClose={() => { if (!saving) setEditing(null); }}
        title="Weekly remarks"
        subtitle={editing
          ? `${employeeName(editing)} · ${periodLabel(editing.weekStartDate, moveDate(editing.weekStartDate, 6))}`
          : undefined}
        footer={
          <>
            {editing?.remarks && (
              <Button variant="ghost" disabled={saving} onClick={() => saveRemarks(true)}>
                Clear remarks
              </Button>
            )}
            <Button variant="soft" disabled={saving} onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button icon={Save} loading={saving} onClick={() => saveRemarks()}>
              Save remarks
            </Button>
          </>
        }
      >
        <TextArea
          label="Remarks"
          rows={5}
          maxLength={5000}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={saving}
          hint={`${draft.length}/5000 characters`}
        />
      </Modal>

      <ClockOutModal
        open={canClockOut && !!selected}
        record={selected}
        onClose={() => setSelected(null)}
        onSaved={reload}
      />
    </PageTransition>
  );
}