import { Clock4, LogIn, LogOut } from 'lucide-react';
import { MotionCard } from '../../../components/animation/MotionCard';
import { formatSydneyTime } from '../../../utils/dateTime';

export function AttendanceStats({ summary, active }) {
  const stats = [
    { label: 'Worked Today', value: summary?.total_worked_display || '0m', icon: Clock4 },
    { label: 'First Clock In', value: formatSydneyTime(summary?.first_check_in || active?.check_in_at), icon: LogIn },
    { label: 'Last Clock Out', value: formatSydneyTime(summary?.last_check_out), icon: LogOut },
  ];
  return (
    <div className="attendance-stats">
      {stats.map((item, index) => (
        <MotionCard className="attendance-stat" delay={0.08 * index} key={item.label}>
          <item.icon size={18} /><span>{item.label}</span><strong>{item.value}</strong>
        </MotionCard>
      ))}
    </div>
  );
}
