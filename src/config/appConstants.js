export const APP_NAME = 'AMPEC Register';
export const COMPANY_NAME = 'Ampec Technologies';
export const COPYRIGHT_YEAR = 2026;

export const SELF_CLOCK_EXEMPT_EMAILS = Object.freeze([
  'frahman@ampec.com.au',
  'frahman@totalelectrical.com.au',
]);

export const USER_ROLES = Object.freeze({
  EMPLOYEE: 'employee',
  OPERATOR: 'operator',
  ADMIN: 'admin',
});

export const ACCESS_PAGES = Object.freeze({
  EMPLOYEE: 'employee',
  ADMIN: 'admin',
});

export const ATTENDANCE_STATUS = Object.freeze({
  CHECKED_IN: 'checked_in',
  CHECKED_OUT: 'checked_out',
  MISSING_CLOCK_OUT: 'missing_clock_out',
});

export const GUEST_STATUS = Object.freeze({
  REGISTERED: 'registered',
  CHECKED_IN: 'checked_in',
  CHECKED_OUT: 'checked_out',
  CANCELLED: 'cancelled',
});

export const LEAVE_TYPES = Object.freeze([
  { value: 'sick_leave', label: 'Sick Leave', short: 'S/L' },
  { value: 'annual_leave', label: 'Annual Leave', short: 'A/L' },
  { value: 'casual_leave', label: 'Casual Leave', short: 'C/L' },
  { value: 'others', label: 'Other', short: 'Leave' },
]);

export const LEAVE_STATUSES = Object.freeze([
  'pending',
  'approved',
  'rejected',
  'cancelled',
]);

export const SHIFT_OVERRIDE_TYPES = Object.freeze([
  { value: 'off', label: 'Off' },
  { value: 'on', label: 'On' },
  { value: 'shift_change', label: 'Shift change' },
]);
