import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BadgeCheck,
  CalendarDays,
  CalendarHeart,
  UsersRound,
  Clock3,
  History,
  Settings,
  UserRound,
  LayoutDashboard,
} from 'lucide-react';
import { attendanceApi } from '../api/attendanceApi';
import { AnimatedBackground } from '../components/animation/AnimatedBackground';
import { AppTopbar } from '../components/navigation/AppTopbar';
import { DesktopSidebar } from '../components/navigation/DesktopSidebar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { HoldClockButton } from '../features/employee/components/HoldClockButton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { canSelfClock } from '../utils/userAccess';
import { hasPermission, hasAnyPermission } from '../utils/permissions';

export function EmployeeLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const selfClockEnabled = canSelfClock(user);
  const can = (code) => hasPermission(user, code);
  const [statusReady, setStatusReady] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  useEffect(() => {
    if (!selfClockEnabled) {
      setCheckedIn(false);
      return;
    }
    let mounted = true;
    setStatusReady(false);
    attendanceApi
      .status()
      .then((data) => {
        if (mounted) {
          setCheckedIn(Boolean(data.checked_in));
          setStatusReady(true);
        }
      })
      .catch(() => {
        if (mounted) setStatusReady(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshSignal, selfClockEnabled]);

  const items = [
    ...(selfClockEnabled
      ? [
          { to: '/operator', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
          { to: '/operator/roster', label: 'My Roster', shortLabel: 'Roster', icon: CalendarDays },
          { to: '/employee/history', label: 'History', icon: History },
        ]
      : [
          can('dashboard.view') && { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          can('attendance.view') && {
            to: '/admin/attendance',
            label: 'Team Attendance',
            shortLabel: 'Team',
            icon: Clock3,
          },
          can('teams.view') && { to: '/admin/teams', label: 'My Team', icon: UsersRound },
        ]),
    { to: '/employee/leave', label: 'My Leave', shortLabel: 'Leave', icon: CalendarHeart },
    selfClockEnabled && { to: '/operator/notifications', label: 'Notifications', icon: Bell },
    { to: '/employee/profile', label: 'Profile', icon: UserRound },
    { to: '/employee/settings', label: 'Settings', icon: Settings },
  ].filter(Boolean);
  const operations = [
    can('guests.view') && { to: '/admin/guests', label: 'Guests', icon: BadgeCheck },
    hasAnyPermission(user, [
      'users.view',
      'shifts.view',
      'shift_assignments.view',
      'shift_overrides.view',
    ]) && { to: '/admin/people', label: 'Workforce', icon: UsersRound },
    can('leave.view') && { to: '/admin/leave', label: 'Leave Management', icon: CalendarHeart },
  ].filter(Boolean);
  const sections = [{ label: 'My workspace', items }];
  if (operations.length) sections.push({ label: 'Operations', expandable: true, items: operations });
  const mobileItems = [...items, ...operations];
  if (selfClockEnabled) mobileItems.splice(2, 0, { centre: true });

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  function attendanceChanged(next, message) {
    setCheckedIn(next);
    setRefreshSignal((value) => value + 1);
    showToast(message || (next ? 'Clocked in successfully.' : 'Clocked out successfully.'), {
      type: 'success',
    });
  }

  return (
    <div className="app-shell employee-shell">
      <a className="skip-link" href="#workspace-content">
        Skip to content
      </a>
      <AnimatedBackground subtle />
      <DesktopSidebar sections={sections} />
      <AppTopbar
        navigation={sections}
        user={user}
        profilePath="/employee/profile"
        onLogout={handleLogout}
      />
      <section id="workspace-content" tabIndex={-1} className="app-shell__content">
        <Outlet context={{ checkedIn, refreshSignal, attendanceChanged, selfClockEnabled }} />
      </section>
      <MobileBottomNav
        items={mobileItems}
        centre={
          selfClockEnabled ? (
            <HoldClockButton
              checkedIn={checkedIn}
              onChanged={attendanceChanged}
              disabled={!statusReady}
              compact
            />
          ) : null
        }
      />
    </div>
  );
}
