import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { PageTransition } from '../../../components/animation/PageTransition';
import { personal } from '../../../api/workspaceApi';
import { attendanceApi } from '../../../api/attendanceApi';
import { WeekControls, shiftText } from '../../operator/pages/RosterPage';
import { weekFrom, addDays } from '../../../utils/scheduling';
import {
  todaySydneyISO,
  formatSydneyDateTime,
  formatSydneyTime,
  formatSydneyDate,
  secondsToDisplay,
} from '../../../utils/dateTime';

async function loadWeek(start, userId) {
  // The reporting week spans two Monday-based rosters.
  const dates = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const [a, b, entries] = await Promise.all([
    personal.week(start, userId),
    personal.week(dates[6], userId),
    Promise.all(dates.map((day) => attendanceApi.day(day))),
  ]);
  return entries.map((entry, i) => {
    if (entry.date !== dates[i]) throw Error('Unexpected attendance date.');
    return { ...entry, shift: [...a, ...b].find((day) => day.date === entry.date) };
  });
}
export default function HistoryPage() {
  const { user } = useAuth();
  const { refreshSignal } = useOutletContext();
  const [start, setStart] = useState(() => weekFrom(todaySydneyISO(), 3));
  const [result, setResult] = useState({});
  const [detail, setDetail] = useState(null);
  const [version, retry] = useState(0);
  useEffect(() => {
    let current = true;
    setResult({});
    setDetail(null);
    loadWeek(start, user.id)
      .then((days) => {
        if (current) setResult({ days, start });
      })
      .catch((e) => {
        if (current) setResult({ error: e.message, start });
      });
    return () => {
      current = false;
    };
  }, [start, user.id, refreshSignal, version]);
  const days = result.days || [];
  const total = days.reduce((n, d) => n + d.total_worked_seconds, 0);
  const missing = days.reduce((n, d) => n + d.missing_clock_out_count, 0);
  return (
    <PageTransition className="page aw-attendance-page">
      <WeekControls start={start} setStart={setStart} pay />
      {result.start !== start ? (
        <p>Loading your timesheet…</p>
      ) : result.error ? (
        <p role="alert">
          {result.error} <Button onClick={() => retry((v) => v + 1)}>Retry</Button>
        </p>
      ) : (
        <section className="aw-sheet ws-sheet">
          <header className="ws-heading">
            <div>
              <span className="eyebrow">Weekly attendance</span>
              <h2>{user.full_name}</h2>
            </div>
            <strong>{secondsToDisplay(total)} worked</strong>
          </header>
          <div className="aw-sheet__table-wrap">
            <table className="ws-week" aria-label="My weekly attendance">
              <thead>
                <tr>
                  <th>Day</th>
                  {days.map((d) => (
                    <th key={d.date}>
                      {d.shift?.weekday.slice(0, 3)} {d.date.slice(-2)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['Scheduled', (d) => shiftText(d.shift)],
                  [
                    'Clock in',
                    (d) => d.sessions.map((s) => <div key={s.id}>{formatSydneyTime(s.check_in_at)}</div>),
                  ],
                  [
                    'Clock out',
                    (d) =>
                      d.sessions.map((s) => (
                        <div key={s.id}>
                          {s.is_missing_clock_out ? (
                            <b className="ws-warning">Missing clock-out</b>
                          ) : s.is_active ? (
                            'On site'
                          ) : (
                            formatSydneyTime(s.check_out_at)
                          )}
                        </div>
                      )),
                  ],
                  ['Worked', (d) => d.total_worked_display],
                  [
                    'Details',
                    (d) => (
                      <button
                        className="panel-link"
                        aria-label={'Details ' + d.date}
                        onClick={() => setDetail(d)}
                      >
                        View
                      </button>
                    ),
                  ],
                ].map(([label, render]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    {days.map((d) => (
                      <td key={d.date}>
                        {!d.sessions.length && label.startsWith('Clock') ? '—' : render(d)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ws-actions">
            <strong>
              {days.filter((d) => d.session_count > 0).length}{' '}
              {days.filter((d) => d.session_count > 0).length === 1 ? 'day' : 'days'} attended
            </strong>
            <span>{days.filter((d) => d.shift?.status === 'on').length} scheduled</span>
            <span>{days.filter((d) => d.shift?.status === 'leave').length} leave</span>
            <span className={missing ? 'ws-warning' : ''}>Missing clock-outs · {missing}</span>
          </div>
        </section>
      )}
      <Modal title={formatSydneyDate(detail?.date)} open={!!detail} onClose={() => setDetail(null)}>
        {detail && (
          <div className="form-stack">
            <strong>Schedule · {shiftText(detail.shift)}</strong>
            {detail.sessions.map((s) => (
              <div key={s.id} className="ws-row">
                <div>
                  {formatSydneyDateTime(s.check_in_at)}
                  <small>
                    {s.is_missing_clock_out
                      ? 'Missing clock-out'
                      : s.is_active
                        ? 'On site'
                        : formatSydneyDateTime(s.check_out_at)}
                  </small>
                </div>
                <strong>{s.duration_display}</strong>
              </div>
            ))}
            {!detail.session_count && <p>No attendance recorded.</p>}
            <b>Worked · {detail.total_worked_display}</b>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
