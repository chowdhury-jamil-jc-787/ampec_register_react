import { Badge, BriefcaseBusiness, Building2, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { MotionCard } from '../animation/MotionCard';
import { StatusBadge } from './StatusBadge';
import { UserAvatar } from './UserAvatar';
import { titleCase } from '../../utils/formatters';

export function AccountProfile({ user, children }) {
  const rows = [
    [Badge, 'Employee ID', user.employee_no],
    [Building2, 'Department', user.department],
    [BriefcaseBusiness, 'Position', user.position],
    [Mail, 'Email', user.email],
    [ShieldCheck, 'Role', titleCase(user.role)],
    ...(user.role === 'admin'
      ? [[UserRound, 'Access page', titleCase(user.access_page || 'admin')]]
      : []),
  ];
  return (
    <MotionCard className="account-panel" hoverLift={false}>
      <div className="account-identity">
        <UserAvatar name={user.full_name || user.username} size="xl" />
        <div>
          <h2>{user.full_name || user.username}</h2>
          <p>@{user.username}</p>
        </div>
        <StatusBadge status={user.is_active ? 'active' : 'inactive'}>
          {user.is_active ? 'Active account' : 'Inactive'}
        </StatusBadge>
      </div>
      <div className="account-data">
        <h3>Account details</h3>
        <dl>
          {rows.map(([Icon, label, value]) => (
            <div key={label}>
              <dt>
                <Icon size={16} aria-hidden="true" />
                {label}
              </dt>
              <dd>{value || 'Not specified'}</dd>
            </div>
          ))}
        </dl>
        {children && <div className="ws-actions">{children}</div>}
      </div>
    </MotionCard>
  );
}
