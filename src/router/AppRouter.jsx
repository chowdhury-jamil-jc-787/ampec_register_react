import { lazy, Suspense } from 'react';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { EmployeeLayout } from '../layouts/EmployeeLayout';
const AccessDeniedPage = lazy(() => import('../features/admin/pages/AccessDeniedPage'));
const AuditPage = lazy(() => import('../features/admin/pages/AuditPage'));
const DashboardPage = lazy(() => import('../features/admin/pages/DashboardPage'));
const AdminAttendancePage = lazy(() => import('../features/admin/pages/AdminAttendancePage'));
const AdminProfilePage = lazy(() => import('../features/admin/pages/AdminProfilePage'));
const GuestsPage = lazy(() => import('../features/admin/pages/GuestsPage'));
const LeaveManagementPage = lazy(() => import('../features/admin/pages/LeaveManagementPage'));
const PeoplePage = lazy(() => import('../features/admin/pages/PeoplePage'));
const RolePermissionsPage = lazy(() => import('../features/admin/pages/RolePermissionsPage'));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));
const SplashPage = lazy(() => import('../features/auth/pages/SplashPage'));
const HistoryPage = lazy(() => import('../features/employee/pages/HistoryPage'));
const ProfilePage = lazy(() => import('../features/employee/pages/ProfilePage'));
const SettingsPage = lazy(() => import('../features/employee/pages/SettingsPage'));
const GuestRegistrationPage = lazy(() => import('../features/guest/pages/GuestRegistrationPage'));
const GuestVisitPage = lazy(() => import('../features/guest/pages/GuestVisitPage'));
const OperatorDashboardPage = lazy(() => import('../features/operator/pages/OperatorDashboardPage'));
import { ProtectedRoute, PublicOnlyRoute, SelfClockRoute } from './RouteGuards';
import { useAuth } from '../hooks/useAuth';
import { homePathForUser } from '../utils/permissions';

const MyLeave = lazy(() => import('../features/employee/pages/MyLeavePage'));
const Roster = lazy(() => import('../features/operator/pages/RosterPage'));
import Notifications from '../features/operator/pages/NotificationsPage';
const Teams = lazy(() => import('../features/admin/pages/TeamsPage'));

function Workspace() {
  const { user } = useAuth();
  return user.role === 'admin' ? <AdminLayout /> : <EmployeeLayout key={user.id} />;
}

function AdminIndexRedirect() {
  const { user } = useAuth();
  return <Navigate to={homePathForUser(user)} replace />;
}

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/guest/register" element={<GuestRegistrationPage />} />
          </Route>
          <Route path="/guest/visit" element={<GuestVisitPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/access-denied" element={<AccessDeniedPage />} />
          <Route element={<Workspace />}>
            <Route path="/employee">
              <Route index element={<AdminIndexRedirect />} />
              <Route element={<SelfClockRoute />}>
                <Route path="attendance" element={<Navigate to="/operator" replace />} />
              </Route>
              <Route element={<SelfClockRoute />}>
                <Route path="history" element={<HistoryPage />} />
              </Route>
              <Route path="leave" element={<MyLeave />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="/admin">
              <Route element={<ProtectedRoute permission="teams.view" />}>
                <Route path="teams" element={<Teams />} />
              </Route>
              <Route index element={<AdminIndexRedirect />} />
              <Route element={<ProtectedRoute permission="dashboard.view" />}>
                <Route path="dashboard" element={<DashboardPage />} />
              </Route>
              <Route element={<ProtectedRoute permission="attendance.view" />}>
                <Route path="attendance" element={<AdminAttendancePage />} />
              </Route>
              <Route element={<ProtectedRoute permission="guests.view" />}>
                <Route path="guests" element={<GuestsPage />} />
              </Route>
              <Route
                element={
                  <ProtectedRoute
                    anyPermissions={[
                      'users.view',
                      'shifts.view',
                      'shift_assignments.view',
                      'shift_overrides.view',
                    ]}
                  />
                }
              >
                <Route path="people" element={<PeoplePage />} />
              </Route>
              <Route element={<ProtectedRoute permission="leave.view" />}>
                <Route path="leave" element={<LeaveManagementPage />} />
              </Route>
              <Route element={<ProtectedRoute permission="permissions.view" />}>
                <Route path="permissions" element={<RolePermissionsPage />} />
              </Route>
              <Route element={<ProtectedRoute role="admin" />}>
                <Route path="audit" element={<AuditPage />} />
              </Route>
              <Route element={<ProtectedRoute role="admin" />}>
                <Route path="profile" element={<AdminProfilePage />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute role="operator" />}>
              <Route path="/operator" element={<OperatorDashboardPage />} />
              <Route path="/operator/roster" element={<Roster />} />
              <Route path="/operator/notifications" element={<Notifications />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
