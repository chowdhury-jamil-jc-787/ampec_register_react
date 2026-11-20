import { ChevronRight, ClockArrowDown, ClockArrowUp, UsersRound } from 'lucide-react';
import { MotionCard } from '../../../components/animation/MotionCard';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { formatSydneyTime } from '../../../utils/dateTime';

function getName(item) {
  return item.full_name || item.username || item.employee_no || `Employee #${item.user_id}`;
}

export function TodayAttendance({ items = [], onOpenAll, loading = false }) {
  const rows = items.slice(0, 8);

  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      render: (item) => (
        <div className="table-person">
          <UserAvatar name={getName(item)} size="sm" />
          <div><span>{getName(item)}</span><small>{item.employee_no || 'Employee'}</small></div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Position / Department',
      render: (item) => <span className="table-secondary">{item.position || item.department || '—'}</span>,
    },
    {
      key: 'clock-in',
      header: 'Clock In',
      render: (item) => <span className="table-time table-time--in"><ClockArrowUp size={14} />{formatSydneyTime(item.check_in_at)}</span>,
    },
    {
      key: 'clock-out',
      header: 'Clock Out',
      render: (item) => <span className="table-time table-time--out"><ClockArrowDown size={14} />{formatSydneyTime(item.check_out_at)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge status={item.status}>
          {item.status === 'missing_clock_out' ? 'Missing Clock Out' : item.check_out_at ? 'Clocked Out' : 'On Site'}
        </StatusBadge>
      ),
    },
  ];

  return (
    <MotionCard className="dashboard-panel today-attendance" delay={0.08} hoverLift={false}>
      <div className="panel-heading">
        <div className="panel-heading__title">
          <span className="panel-heading__icon"><UsersRound size={18} /></span>
          <div><span className="eyebrow">Today</span><h2>Today&apos;s Attendance</h2><p>Live employee attendance for the current Sydney business day.</p></div>
        </div>
        <button type="button" className="panel-link" onClick={onOpenAll}>View all <ChevronRight size={15} /></button>
      </div>

      <ResponsiveDataTable
        columns={columns}
        rows={rows}
        loading={loading}
        emptyIcon={UsersRound}
        emptyTitle="No attendance yet"
        emptyMessage="Employee attendance will appear here after the first clock in."
        className="responsive-data--dashboard"
      />
    </MotionCard>
  );
}
