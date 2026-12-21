import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AlertCircle, CalendarDays, Clock3, History, RefreshCw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { attendanceApi } from '../../../api/attendanceApi';
import { MotionCard } from '../../../components/animation/MotionCard';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { useAuth } from '../../../hooks/useAuth';
import { useGeolocation } from '../../../hooks/useGeolocation';
import { useSydneyClock } from '../../../hooks/useSydneyClock';
import { formatSydneyTime, todaySydneyISO, secondsToDisplay } from '../../../utils/dateTime';
import { AttendanceStats } from '../components/AttendanceStats';
import { HoldClockButton } from '../components/HoldClockButton';
import { LocationPanel } from '../components/LocationPanel';

export default function AttendancePage() {
  const { user } = useAuth();
  const { time, date, now } = useSydneyClock();
  const { location, loading: locationLoading, error: locationError, refresh: refreshLocation } = useGeolocation();
  const outlet = useOutletContext() || {};
  const [status, setStatus] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const today=todaySydneyISO();
  const generation = useRef(0);
  const load = useCallback(async () => {
    const request = ++generation.current;
    setLoading(true); setError('');
    try {
      const [statusData, historyData] = await Promise.all([attendanceApi.status(), attendanceApi.history({ limit: 1 })]);
      if (request !== generation.current) return;
      setStatus(statusData); setSummary({...historyData.items?.find(d=>d.date===today),loadedAt:Date.now()});
    } catch (err) {
      if (request === generation.current) setError(err.message || 'Unable to load your attendance.');
    } finally { if (request === generation.current) setLoading(false); }
  }, [today]);
  useEffect(() => { load(); return () => { generation.current += 1; }; }, [load, outlet.refreshSignal]);
  useEffect(() => { refreshLocation().catch(() => {}); }, [refreshLocation]);
  const checkedIn = Boolean(status?.checked_in ?? outlet.checkedIn);
  const active = status?.active_attendance || null;
  const liveWorked = useMemo(() => {
    const base = Number(summary?.total_worked_seconds || 0);
    if (!checkedIn || !active?.check_in_at) return summary?.total_worked_display || secondsToDisplay(base);
    // The API total already includes elapsed time on the open session.
    return secondsToDisplay(base + (summary?.currently_checked_in ? Math.max(0,Math.floor((now.getTime()-summary.loadedAt)/1000)):0));
  }, [summary, checkedIn, active, now]);
  const adjustedSummary = { ...(summary || {}), total_worked_display: liveWorked };
  function changed(next, message) {
    setStatus((current) => ({ ...(current || {}), checked_in: next }));
    if (outlet.attendanceChanged) outlet.attendanceChanged(next, message);
    else load();
  }
  return <PageTransition className="page page--attendance attendance-workspace-page">
    <div className="attendance-page-toolbar">
      <div><CalendarDays size={16} /><span>{date}</span></div>
      <div className="attendance-time"><span>Sydney</span><strong>{time}</strong></div>
    </div>
    {error && <div className="attendance-error" role="alert"><AlertCircle size={19} /><span>{error}</span>
      <Button variant="soft" size="sm" icon={RefreshCw} onClick={load} loading={loading}>Retry attendance</Button></div>}
    <div className="attendance-workspace-grid">
      <LocationPanel location={location} loading={locationLoading} error={locationError} onRefresh={() => refreshLocation().catch(() => {})} />
      <MotionCard className="attendance-session" hoverLift={false}>
        <div className="attendance-session__header"><span className="eyebrow"><Clock3 size={14} /> Attendance</span>
          <span className={`session-status ${checkedIn ? 'is-active' : ''}`}><i />{loading && !status ? 'Checking' : error ? 'Unavailable' : checkedIn ? 'Clocked in' : 'Clocked out'}</span>
        </div>
        <div className="attendance-session__intro"><p>Hello, {user?.full_name?.split(' ')[0] || user?.username || 'there'}</p>
          <h1>{loading && !status ? 'Checking your session' : checkedIn ? 'You are on the clock.' : 'Ready when you are.'}</h1>
          <p>{checkedIn ? 'Finish your session when your work is done.' : 'Start your next session with a quick location check.'}</p>
        </div>
        <div className="session-time"><span>{checkedIn ? 'Clocked in at' : 'First clock in today'}</span>
          <strong>{loading && !status ? <span className="skeleton-line" /> : formatSydneyTime(checkedIn ? active?.check_in_at : summary?.first_check_in)}</strong>
          <span className="session-time__timezone">Australia / Sydney</span>
        </div>
        <HoldClockButton checkedIn={checkedIn} onChanged={changed} disabled={!status || loading || Boolean(error)} />
        <div className="attendance-session__security"><ShieldCheck size={18} /><p>Your device location is checked securely each time you clock in or out.</p></div>
        <Link className="attendance-history-link" to="/employee/history"><History size={16} /> View attendance history<span aria-hidden="true">&rarr;</span></Link>
      </MotionCard>
    </div>
    <div className="attendance-section-heading"><h2>Today at a glance</h2><span>Your attendance summary</span></div>
    <AttendanceStats summary={adjustedSummary} active={active} loading={loading && !status} unavailable={!status && Boolean(error)} />
  </PageTransition>;
}
