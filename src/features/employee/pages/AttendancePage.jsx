import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Activity, Clock3, ShieldCheck, Sparkles } from 'lucide-react';
import { attendanceApi } from '../../../api/attendanceApi';
import { LiveOrb } from '../../../components/animation/LiveOrb';
import { MotionCard } from '../../../components/animation/MotionCard';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Reveal } from '../../../components/animation/Reveal';
import { PageHeader } from '../../../components/common/PageHeader';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useAuth } from '../../../hooks/useAuth';
import { useGeolocation } from '../../../hooks/useGeolocation';
import { useSydneyClock } from '../../../hooks/useSydneyClock';
import { useToast } from '../../../hooks/useToast';
import { formatSydneyTime, parseApiDate, secondsToDisplay } from '../../../utils/dateTime';
import { AttendanceStats } from '../components/AttendanceStats';
import { HoldClockButton } from '../components/HoldClockButton';
import { LocationPanel } from '../components/LocationPanel';

export default function AttendancePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { time, date, now } = useSydneyClock();
  const { location, loading: locationLoading, error: locationError, refresh: refreshLocation } = useGeolocation();
  const outlet = useOutletContext() || {};
  const [status, setStatus] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [statusData, historyData] = await Promise.all([
        attendanceApi.status(),
        attendanceApi.history({ limit: 1 }),
      ]);
      setStatus(statusData);
      setSummary(historyData.items?.[0] || null);
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { load(); }, [load, outlet.refreshSignal]);
  useEffect(() => { refreshLocation().catch(() => {}); }, [refreshLocation]);

  const checkedIn = Boolean(status?.checked_in ?? outlet.checkedIn);
  const active = status?.active_attendance || null;
  const liveWorked = useMemo(() => {
    const base = Number(summary?.total_worked_seconds || 0);
    if (!checkedIn || !active?.check_in_at) return summary?.total_worked_display || secondsToDisplay(base);
    const start = parseApiDate(active.check_in_at);
    if (!start) return secondsToDisplay(base);
    return secondsToDisplay(base + Math.max(0, Math.floor((now.getTime() - start.getTime()) / 1000)));
  }, [summary, checkedIn, active, now]);

  const adjustedSummary = summary ? { ...summary, total_worked_display: liveWorked } : { total_worked_display: liveWorked };

  function changed(next, message) {
    outlet.attendanceChanged?.(next, message);
    setStatus((current) => ({ ...(current || {}), checked_in: next }));
    load();
  }

  return (
    <PageTransition className="page page--attendance">
      <PageHeader
        eyebrow="Employee experience"
        title={`Hi, ${user?.full_name?.split(' ')[0] || user?.username || 'there'}`}
        subtitle={date}
        actions={<div className="sydney-clock"><LiveOrb label="Sydney" /><strong>{time}</strong></div>}
      />

      <section className="hero-grid">
        <MotionCard className={`attendance-hero ${checkedIn ? 'is-active' : ''}`}>
          <div className="attendance-hero__glow" />
          <div className="attendance-hero__top">
            <span className="eyebrow"><Sparkles size={14} /> Attendance status</span>
            <StatusBadge status={checkedIn ? 'checked_in' : 'checked_out'}>{checkedIn ? 'Clocked In' : 'Ready'}</StatusBadge>
          </div>
          <h2>{checkedIn ? 'You are currently on the clock' : 'Ready for your next session'}</h2>
          <p>{checkedIn && active?.check_in_at ? `Clocked in at ${formatSydneyTime(active.check_in_at)}. Hold the button when you are ready to clock out.` : 'Your GPS location will be validated securely by the backend when you clock in.'}</p>
          <div className="attendance-hero__action"><HoldClockButton checkedIn={checkedIn} onChanged={changed} /></div>
          <div className="attendance-hero__trust"><ShieldCheck size={16} /><span>Business timezone: Australia/Sydney</span></div>
        </MotionCard>

        <Reveal delay={0.08} className="location-wrapper">
          <LocationPanel location={location} loading={locationLoading} error={locationError} onRefresh={() => refreshLocation().catch(() => {})} />
        </Reveal>
      </section>

      <AttendanceStats summary={adjustedSummary} active={active} />

      <section className="mini-insights">
        <MotionCard className="insight-card" delay={0.14}>
          <Activity size={19} /><div><span>Sessions today</span><strong>{loading ? '—' : summary?.session_count ?? 0}</strong></div>
        </MotionCard>
        <MotionCard className="insight-card" delay={0.2}>
          <Clock3 size={19} /><div><span>Completed</span><strong>{loading ? '—' : summary?.completed_session_count ?? 0}</strong></div>
        </MotionCard>
        <MotionCard className="insight-card" delay={0.26}>
          <ShieldCheck size={19} /><div><span>Missing clock out</span><strong>{loading ? '—' : summary?.missing_clock_out_count ?? 0}</strong></div>
        </MotionCard>
      </section>
    </PageTransition>
  );
}
