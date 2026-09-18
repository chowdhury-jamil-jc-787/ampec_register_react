import { useMemo } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BadgeCheck,
  CalendarHeart,
  Clock3,
  LayoutDashboard,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { AnimatedBackground } from '../components/animation/AnimatedBackground';
import { AppTopbar } from '../components/navigation/AppTopbar';
import { DesktopSidebar } from '../components/navigation/DesktopSidebar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { useAuth } from '../hooks/useAuth';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const sections = useMemo(() => [
    {
      label: 'Overview',
      items: [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Operations',
      items: [
        { to: '/admin/attendance', label: 'Attendance', icon: Clock3 },
        { to: '/admin/guests', label: 'Guests', icon: BadgeCheck },
        { to: '/admin/leave', label: 'Leave', icon: CalendarHeart },
        { to: '/admin/people', label: 'Workforce', icon: UsersRound },
      ],
    },
    {
      label: 'System',
      items: [
        { to: '/admin/audit', label: 'Audit Trail', icon: Activity },
        { to: '/admin/profile', label: 'Profile', icon: UserRound },
      ],
    },
  ], []);

  const mobileItems = useMemo(() => [
    { to: '/admin/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { to: '/admin/attendance', label: 'Attendance', shortLabel: 'Time', icon: Clock3 },
    { to: '/admin/guests', label: 'Guests', icon: BadgeCheck },
    { to: '/admin/leave', label: 'Leave', icon: CalendarHeart },
    { to: '/admin/people', label: 'Workforce', shortLabel: 'People', icon: UsersRound },
    { to: '/admin/audit', label: 'Audit Trail', shortLabel: 'Audit', icon: Activity },
  ], []);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell admin-shell">
      <AnimatedBackground subtle />
      <DesktopSidebar sections={sections} />
      <AppTopbar user={user} profilePath="/admin/profile" onLogout={handleLogout} />
      <section className="app-shell__content"><Outlet /></section>
      <MobileBottomNav items={mobileItems} />
    </div>
  );
}
