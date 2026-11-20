import { ACCESS_PAGES, USER_ROLES } from '../config/appConstants';
import { isSelfClockExemptUser } from './userAccess';

export const ADMIN_SECTIONS = Object.freeze([
  { path: '/admin/dashboard', permission: 'dashboard.view' },
  { path: '/admin/attendance', permission: 'attendance.view' },
  { path: '/admin/guests', permission: 'guests.view' },
  { path: '/admin/leave', permission: 'leave.view' },
  { path: '/admin/people', permissions: ['users.view', 'shifts.view', 'shift_assignments.view', 'shift_overrides.view'] },
  { path: '/admin/permissions', permission: 'permissions.view' },
]);

export const WORKFORCE_TABS = Object.freeze([
  { key: 'users', view: 'users.view', manage: 'users.edit', create: 'users.create' },
  { key: 'shifts', view: 'shifts.view', manage: 'shifts.manage' },
  { key: 'assignments', view: 'shift_assignments.view', manage: 'shift_assignments.manage' },
  { key: 'overrides', view: 'shift_overrides.view', manage: 'shift_overrides.manage' },
]);

export function normaliseUser(user) {
  if (!user || typeof user !== 'object') return null;
  return {
    ...user,
    permissions: Array.isArray(user.permissions)
      ? [...new Set(user.permissions.filter((item) => typeof item === 'string'))]
      : [],
  };
}

export function isAdmin(user) {
  return String(user?.role || '').toLowerCase() === USER_ROLES.ADMIN;
}

export function isOperator(user) {
  return String(user?.role || '').toLowerCase() === USER_ROLES.OPERATOR;
}

// Authorization never comes from access_page, position, or an operator role shortcut.
export function hasPermission(user, code) {
  if (!user || !code) return false;
  if (isAdmin(user)) return true; // Admin is permanently granted every code by the backend.
  return Array.isArray(user.permissions) && user.permissions.includes(code);
}

export function hasAnyPermission(user, codes) {
  return Array.isArray(codes) && codes.some((code) => hasPermission(user, code));
}

export function hasAllPermissions(user, codes) {
  return Array.isArray(codes) && codes.every((code) => hasPermission(user, code));
}

export function firstAllowedAdminPath(user) {
  const section = ADMIN_SECTIONS.find((item) => item.permission
    ? hasPermission(user, item.permission)
    : hasAnyPermission(user, item.permissions));
  return section?.path || null;
}

export function homePathForUser(user) {
  if (!user) return '/login';
  const accessPage = String(user.access_page || user.accessPage || '').toLowerCase();
  const employeeHome = isSelfClockExemptUser(user) ? '/employee/history' : '/employee/attendance';
  const adminHome = firstAllowedAdminPath(user);

  if (accessPage === ACCESS_PAGES.EMPLOYEE) return employeeHome;
  if (accessPage === ACCESS_PAGES.ADMIN) return adminHome || (isOperator(user) ? '/operator' : employeeHome);
  if (isAdmin(user)) return adminHome || '/admin/profile';
  if (isOperator(user)) return adminHome || '/operator';
  return employeeHome;
}
