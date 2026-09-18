import { ACCESS_PAGES, USER_ROLES } from '../config/appConstants';
import { isSelfClockExemptUser } from './userAccess';

export function homePathForUser(user) {
  if (!user) return '/login';

  const role = String(user.role || '').toLowerCase();
  const accessPage = String(user.access_page || user.accessPage || '').toLowerCase();

  if (accessPage === ACCESS_PAGES.EMPLOYEE) {
    return isSelfClockExemptUser(user) ? '/employee/history' : '/employee/attendance';
  }

  if (accessPage === ACCESS_PAGES.ADMIN) {
    if (role === USER_ROLES.ADMIN) return '/admin/dashboard';
    if (role === USER_ROLES.OPERATOR) return '/operator';
    return isSelfClockExemptUser(user) ? '/employee/history' : '/employee/attendance';
  }

  if (role === USER_ROLES.ADMIN) return '/admin/dashboard';
  if (role === USER_ROLES.OPERATOR) return '/operator';
  return isSelfClockExemptUser(user) ? '/employee/history' : '/employee/attendance';
}

export function isAdmin(user) {
  return String(user?.role || '').toLowerCase() === USER_ROLES.ADMIN;
}

export function isOperator(user) {
  return String(user?.role || '').toLowerCase() === USER_ROLES.OPERATOR;
}
