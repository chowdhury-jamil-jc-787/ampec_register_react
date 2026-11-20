import { useEffect, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Clock3, History, Settings, UserRound, LayoutDashboard } from 'lucide-react';
import { attendanceApi } from '../api/attendanceApi';
import { AnimatedBackground } from '../components/animation/AnimatedBackground';
import { AppTopbar } from '../components/navigation/AppTopbar';
import { DesktopSidebar } from '../components/navigation/DesktopSidebar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { HoldClockButton } from '../features/employee/components/HoldClockButton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { canSelfClock } from '../utils/userAccess';
import { firstAllowedAdminPath } from '../utils/permissions';

export function EmployeeLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const selfClockEnabled = canSelfClock(user);
  const operationsPath = firstAllowedAdminPath(user);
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
    attendanceApi.status().then((data) => { if (mounted) { setCheckedIn(Boolean(data.checked_in)); setStatusReady(true); } }).catch(() => { if (mounted) setStatusReady(false); });
    return () => { mounted = false; };
  }, [refreshSignal, selfClockEnabled]);

  const items = useMemo(() => [
    ...(selfClockEnabled ? [{ to: '/employee/attendance', label: 'Attendance', icon: Clock3 }] : []),
    { to: '/employee/history', label: 'History', icon: History },
    { to: '/employee/profile', label: 'Profile', icon: UserRound },
    { to: '/employee/settings', label: 'Settings', icon: Settings },
    ...(operationsPath ? [{ to: operationsPath, label: 'Operations', icon: LayoutDashboard }] : []),
  ], [selfClockEnabled, operationsPath]);

  const sections = useMemo(() => [{ label: 'My workspace', items }], [items]);

  const mobileItems = useMemo(() => {
    if (!selfClockEnabled) return items;
    return [items[0], items[1], { centre: true }, ...items.slice(2)];
  }, [items, selfClockEnabled]);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  function attendanceChanged(next, message) {
    setCheckedIn(next);
    setRefreshSignal((value) => value + 1);
    showToast(message || (next ? 'Clocked in successfully.' : 'Clocked out successfully.'), { type: 'success' });
  }

  return (
    <div className="app-shell employee-shell">
      <a className="skip-link" href="#workspace-content">Skip to content</a>
      <AnimatedBackground subtle />
      <DesktopSidebar sections={sections} />
      <AppTopbar navigation={sections} user={user} profilePath="/employee/profile" onLogout={handleLogout} />
      <section id="workspace-content" tabIndex={-1} className="app-shell__content">
        <Outlet context={{ checkedIn, refreshSignal, attendanceChanged, selfClockEnabled }} />
      </section>
      <MobileBottomNav
        items={mobileItems}
        centre={selfClockEnabled ? <HoldClockButton checkedIn={checkedIn} onChanged={attendanceChanged} disabled={!statusReady} compact /> : null}
      />
    </div>
  );
}
