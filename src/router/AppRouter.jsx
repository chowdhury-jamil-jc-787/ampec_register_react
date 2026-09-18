import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { EmployeeLayout } from '../layouts/EmployeeLayout';
import AuditPage from '../features/admin/pages/AuditPage';
import DashboardPage from '../features/admin/pages/DashboardPage';
import AdminAttendancePage from '../features/admin/pages/AdminAttendancePage';
import AdminProfilePage from '../features/admin/pages/AdminProfilePage';
import GuestsPage from '../features/admin/pages/GuestsPage';
import LeaveManagementPage from '../features/admin/pages/LeaveManagementPage';
import PeoplePage from '../features/admin/pages/PeoplePage';
import LoginPage from '../features/auth/pages/LoginPage';
import SplashPage from '../features/auth/pages/SplashPage';
import AttendancePage from '../features/employee/pages/AttendancePage';
import HistoryPage from '../features/employee/pages/HistoryPage';
import ProfilePage from '../features/employee/pages/ProfilePage';
import SettingsPage from '../features/employee/pages/SettingsPage';
import GuestRegistrationPage from '../features/guest/pages/GuestRegistrationPage';
import GuestVisitPage from '../features/guest/pages/GuestVisitPage';
import OperatorDashboardPage from '../features/operator/pages/OperatorDashboardPage';
import { ProtectedRoute, PublicOnlyRoute, SelfClockRoute } from './RouteGuards';

export function AppRouter() {
  return (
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
        <Route path="/employee" element={<EmployeeLayout />}>
          <Route index element={<Navigate to="attendance" replace />} />
          <Route element={<SelfClockRoute />}>
            <Route path="attendance" element={<AttendancePage />} />
          </Route>
          <Route path="history" element={<HistoryPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="attendance" element={<AdminAttendancePage />} />
          <Route path="profile" element={<AdminProfilePage />} />
          <Route path="guests" element={<GuestsPage />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="leave" element={<LeaveManagementPage />} />
          <Route path="audit" element={<AuditPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="operator" />}>
        <Route path="/operator" element={<OperatorDashboardPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
