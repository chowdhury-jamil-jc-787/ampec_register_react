import { USER_ROLES } from '../config/appConstants';

export function eligible(role, code) {
  if (!['admin', 'employee', 'operator'].includes(role) || code === 'attendance.clock_out') return false;
  if (['users.edit', 'users.create', 'users.delete'].includes(code)) return role === 'admin';
  if (code.startsWith('permissions.') || code === 'teams.manage') return role === 'admin';
  if (
    ['attendance.manage', 'shifts.manage', 'shift_assignments.manage', 'shift_overrides.manage'].includes(
      code,
    )
  )
    return role === 'employee';
  if (
    /^(teams|dashboard|attendance|shifts|shift_assignments|shift_overrides|shift_roster)\./.test(code) ||
    ['leave.approve', 'leave.reject', 'leave.view', 'leave.manage'].includes(code)
  )
    return role !== 'operator';
  return true;
}

export const ADMIN_SECTIONS = Object.freeze([
  { path: '/admin/dashboard', permission: 'dashboard.view' },
  { path: '/admin/attendance', permission: 'attendance.view' },
  { path: '/admin/guests', permission: 'guests.view' },
  { path: '/admin/leave', permission: 'leave.view' },
  {
    path: '/admin/people',
    permissions: ['users.view', 'shifts.view', 'shift_assignments.view', 'shift_overrides.view'],
  },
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
  if (code === 'users.view' && user.role === 'employee' && !user.permissions?.includes('teams.view'))
    return false;
  if (!eligible(user.role, code) || user.is_active === false) return false;
  if (isAdmin(user)) return true;
  return Array.isArray(user.permissions) && user.permissions.includes(code);
}

export function hasAnyPermission(user, codes) {
  return Array.isArray(codes) && codes.some((code) => hasPermission(user, code));
}

export function hasAllPermissions(user, codes) {
  return Array.isArray(codes) && codes.every((code) => hasPermission(user, code));
}

export function firstAllowedAdminPath(user) {
  const section = ADMIN_SECTIONS.find((item) =>
    item.permission ? hasPermission(user, item.permission) : hasAnyPermission(user, item.permissions),
  );
  return section?.path || null;
}

export function homePathForUser(user) {
  if (!user) return '/login';
  if (isOperator(user)) return '/operator';
  return firstAllowedAdminPath(user) || (isAdmin(user) ? '/admin/profile' : '/employee/profile');
}
