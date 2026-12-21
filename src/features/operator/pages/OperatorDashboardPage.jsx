import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { personal } from '../../../api/workspaceApi';
import { useAuth } from '../../../hooks/useAuth';
import { MotionCard } from '../../../components/animation/MotionCard';
import AttendancePage from '../../employee/pages/AttendancePage';
import { Days, shiftText } from './RosterPage';
import { formatSydneyDate, todaySydneyISO } from '../../../utils/dateTime';
import { addDays, weekFrom } from '../../../utils/scheduling';

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const [days, setDays] = useState([]);
  const [error, setError] = useState('');
  const [today, setToday] = useState(todaySydneyISO);
  useEffect(() => {
    let version = 0;
    const start = weekFrom(today);
    function load() {
      if (document.hidden) return;
      setToday(todaySydneyISO());
      const n = ++version;
      Promise.all([personal.week(start, user.id), personal.week(addDays(start, 7), user.id)])
        .then(([week, next]) => {
          if (n === version) {
            setDays([...week, ...next]);
            setError('');
          }
        })
        .catch((e) => {
          if (n === version) setError(e.message);
        });
    }
    load();
    const id = setInterval(load, 60000);
    window.addEventListener('focus', load);
    return () => {
      version++;
      clearInterval(id);
      window.removeEventListener('focus', load);
    };
  }, [user.id, today]);
  const upcoming = days.filter((d) => d.date > today && d.status === 'on').slice(0, 3);
  return (
    <div className="page ws-home">
      <MotionCard className="ws-panel">
        <div className="ws-heading">
          <div>
            <span className="eyebrow">Today’s shift</span>
            <h2>{shiftText(days.find((d) => d.date === today))}</h2>
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
        {days.length > 0 && (
          <>
            <Days days={days.slice(0, 7)} />
            <div className="ws-heading">
              <div className="ws-actions">
                <strong>Upcoming</strong>
                {upcoming.map((d) => (
                  <span key={d.date}>
                    {formatSydneyDate(d.date)} · {shiftText(d)}
                  </span>
                ))}
                {!upcoming.length && 'No more shifts through next Sunday.'}
              </div>
              <Link to="/operator/roster">My Roster</Link>
            </div>
          </>
        )}
      </MotionCard>
      <AttendancePage />
    </div>
  );
}
