import { CalendarDays, ChevronRight, FileCheck2 } from 'lucide-react';
import { MotionCard } from '../../../components/animation/MotionCard';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { titleCase } from '../../../utils/formatters';

export function LeaveCard({ item, onClick, delay = 0 }) {
  return (
    <MotionCard className="leave-card" onClick={onClick} delay={delay}>
      <div className="leave-card__icon"><CalendarDays size={20} /></div>
      <div className="leave-card__copy">
        <div><strong>{item.leave_type === 'others' ? item.other_leave_type || 'Other leave' : titleCase(item.leave_type)}</strong><StatusBadge status={item.status}>{item.status}</StatusBadge></div>
        <span>{item.start_date || '—'} → {item.end_date || '—'} · {item.total_days || item.dates?.length || 0} day(s)</span>
        {item.certificate_status && item.certificate_status !== 'not_required' && <small><FileCheck2 size={13} /> Certificate: {titleCase(item.certificate_status)}</small>}
      </div>
      <ChevronRight size={18} />
    </MotionCard>
  );
}
