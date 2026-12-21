import { useMemo } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Activity, BadgeCheck, CalendarHeart, Clock3, KeyRound, LayoutDashboard, UserRound, UsersRound } from 'lucide-react';
import { AnimatedBackground } from '../components/animation/AnimatedBackground';
import { AppTopbar } from '../components/navigation/AppTopbar';
import { DesktopSidebar } from '../components/navigation/DesktopSidebar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { useAuth } from '../hooks/useAuth';
import { hasAnyPermission, hasPermission, isAdmin } from '../utils/permissions';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const sections = useMemo(() => [
    { label: 'Overview', items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard.view' }] },
    { label: 'Operations', items: [
      { to: '/admin/attendance', label: 'Attendance', icon: Clock3, permission: 'attendance.view' },
      { to: '/admin/guests', label: 'Guests', icon: BadgeCheck, permission: 'guests.view' },
      { to: '/admin/leave', label: 'Leave', icon: CalendarHeart, permission: 'leave.view' },
      { to: '/admin/teams', label: 'Teams', icon: UsersRound, permission: 'teams.view' },
      { to: '/admin/people', label: 'Workforce', icon: UsersRound, permissions: ['users.view', 'shifts.view', 'shift_assignments.view', 'shift_overrides.view'] },
    ] },
    { label: 'System', items: [
      { to: '/admin/permissions', label: 'Role Permissions', shortLabel: 'Access', icon: KeyRound, permission: 'permissions.view' },
      { to: '/admin/audit', label: 'Audit Trail', shortLabel: 'Audit', icon: Activity, adminOnly: true },
      { to: '/employee/leave', label: 'My Leave', icon: CalendarHeart },
      { to: '/admin/profile', label: 'Profile', icon: UserRound },
    ] },
  ].map((section) => ({
    ...section,
    items: section.items.filter((item) => item.permission
      ? hasPermission(user, item.permission)
      : item.permissions ? hasAnyPermission(user, item.permissions)
        : item.adminOnly ? isAdmin(user) : true),
  })).filter((section) => section.items.length), [user]);

  const mobileItems = useMemo(() => sections.flatMap((section) => section.items)
    .filter((item) => item.to !== '/admin/profile'), [sections]);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell admin-shell">
      <a className="skip-link" href="#workspace-content">Skip to content</a>
      <AnimatedBackground subtle />
      <DesktopSidebar sections={sections} />
      <AppTopbar navigation={sections} user={user} profilePath="/admin/profile" onLogout={handleLogout} />
      <section id="workspace-content" tabIndex={-1} className="app-shell__content"><Outlet /></section>
      <MobileBottomNav items={mobileItems} />
    </div>
  );
}
