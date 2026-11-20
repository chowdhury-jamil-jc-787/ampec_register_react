import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { SessionRecovery } from '../components/common/SessionRecovery';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { useAuth } from '../hooks/useAuth';
import { hasAnyPermission, hasPermission, homePathForUser } from '../utils/permissions';
import { canSelfClock } from '../utils/userAccess';

export function ProtectedRoute({ role, permission, anyPermissions }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'initialising') return <LoadingScreen />;
  if (status === 'restore-error') return <SessionRecovery />;
  if (status !== 'authenticated' || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role && String(user.role).toLowerCase() !== role) return <Navigate to={homePathForUser(user)} replace />;
  if ((permission && !hasPermission(user, permission)) ||
      (anyPermissions && !hasAnyPermission(user, anyPermissions))) {
    return <Navigate to="/access-denied" replace />;
  }
  return <Outlet />;
}

export function SelfClockRoute() {
  const { user } = useAuth();
  if (!canSelfClock(user)) return <Navigate to={homePathForUser(user)} replace />;
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { status, user } = useAuth();
  if (status === 'initialising') return <LoadingScreen />;
  if (status === 'restore-error') return <SessionRecovery />;
  if (status === 'authenticated' && user) return <Navigate to={homePathForUser(user)} replace />;
  return <Outlet />;
}
