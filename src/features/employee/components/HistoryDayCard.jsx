import { ChevronRight, Clock3, TriangleAlert } from 'lucide-react';
import { MotionCard } from '../../../components/animation/MotionCard';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatSydneyTime } from '../../../utils/dateTime';

export function HistoryDayCard({ item, onClick, delay = 0 }) {
  return (
    <MotionCard className="history-day" onClick={onClick} delay={delay}>
      <div className="history-day__date"><strong>{item.date}</strong><span>{item.session_count || 0} session{item.session_count === 1 ? '' : 's'}</span></div>
      <div className="history-day__times"><span>{formatSydneyTime(item.first_check_in)}</span><i /> <span>{formatSydneyTime(item.last_check_out)}</span></div>
      <div className="history-day__duration"><Clock3 size={16} /><strong>{item.total_worked_display || '0m'}</strong></div>
      <div className="history-day__status">
        {item.has_missing_clock_out ? <StatusBadge status="warning"><TriangleAlert size={12} /> Missing Clock Out</StatusBadge> : item.currently_checked_in ? <StatusBadge status="checked_in">Active</StatusBadge> : <StatusBadge status="checked_out">Complete</StatusBadge>}
      </div>
      <ChevronRight size={18} />
    </MotionCard>
  );
}
