import { SELF_CLOCK_EXEMPT_EMAILS } from '../config/appConstants';

function normaliseEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function isSelfClockExemptEmail(email) {
  return SELF_CLOCK_EXEMPT_EMAILS.includes(normaliseEmail(email));
}

export function isSelfClockExemptUser(user) {
  return isSelfClockExemptEmail(user?.email);
}

export function canSelfClock(user) {
  return Boolean(user) && !isSelfClockExemptUser(user);
}
