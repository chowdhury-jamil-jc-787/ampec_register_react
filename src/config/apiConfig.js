export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN?.replace(/\/$/, '') ||
  'https://register.ampecportal.com';

export const API_PREFIX = '/api/v1';
export const API_BASE_URL = `${API_ORIGIN}${API_PREFIX}`;
export const SYDNEY_TIME_ZONE = 'Australia/Sydney';
export const AUSTRALIAN_LOCALE = 'en-AU';
export const DEFAULT_PAGE_LIMIT = 50;
export const HISTORY_PAGE_LIMIT = 10;
export const HOLD_TO_CLOCK_MS = 1400;
