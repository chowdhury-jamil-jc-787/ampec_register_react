import { Activity, CheckCircle2, Clock4, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { MotionCard } from '../../../components/animation/MotionCard';
import { formatSydneyTime } from '../../../utils/dateTime';

export function AttendanceStats({ summary, active, loading = false, unavailable = false }) {
  const stats = [
    { label: 'Worked today', value: summary?.total_worked_display || '0m', icon: Clock4, tone: 'teal' },
    { label: 'First clock in', value: formatSydneyTime(summary?.first_check_in || active?.check_in_at), icon: LogIn, tone: 'blue' },
    { label: 'Last clock out', value: formatSydneyTime(summary?.last_check_out), icon: LogOut, tone: 'violet' },
    { label: 'Sessions today', value: summary?.session_count ?? 0, icon: Activity, tone: 'teal' },
    { label: 'Completed', value: summary?.completed_session_count ?? 0, icon: CheckCircle2, tone: 'green' },
    { label: 'Missing clock out', value: summary?.missing_clock_out_count ?? 0, icon: ShieldCheck, tone: 'amber' },
  ];
  return <section className="attendance-metrics" aria-label="Today's attendance summary" aria-busy={loading}>
    {stats.map((item, index) => <MotionCard className={`attendance-metric attendance-metric--${item.tone}`} delay={index * 0.025} key={item.label}>
      <span className="attendance-metric__icon"><item.icon size={18} /></span>
      <span className="attendance-metric__label">{item.label}</span>
      <strong>{loading ? <span className="skeleton-line" aria-label="Loading" /> : unavailable ? '\u2014' : item.value}</strong>
    </MotionCard>)}
  </section>;
}
