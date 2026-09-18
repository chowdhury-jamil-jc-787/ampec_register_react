import { AUSTRALIAN_LOCALE, SYDNEY_TIME_ZONE } from '../config/apiConfig';

export function parseApiDate(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const hasZone = /(?:Z|z|[+-]\d{2}:\d{2})$/.test(raw);
  const date = new Date(hasZone ? raw : `${raw}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatter(options) {
  return new Intl.DateTimeFormat(AUSTRALIAN_LOCALE, {
    timeZone: SYDNEY_TIME_ZONE,
    ...options,
  });
}

export function formatSydneyDate(value, fallback = '—') {
  const date = value instanceof Date ? value : parseApiDate(value);
  if (!date) return fallback;
  return formatter({ day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function formatSydneyLongDate(value, fallback = '—') {
  const date = value instanceof Date ? value : parseApiDate(value);
  if (!date) return fallback;
  return formatter({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function formatSydneyTime(value, fallback = '—') {
  const date = value instanceof Date ? value : parseApiDate(value);
  if (!date) return fallback;
  return formatter({ hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
}

export function formatSydneyDateTime(value, fallback = '—') {
  const date = value instanceof Date ? value : parseApiDate(value);
  if (!date) return fallback;
  return formatter({
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function todaySydneyISO() {
  const parts = formatter({ year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((item) => [item.type, item.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function mondayForISO(isoDate = todaySydneyISO()) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - day + 1);
  return date.toISOString().slice(0, 10);
}

export function secondsToDisplay(seconds = 0) {
  const safe = Math.max(0, Number(seconds) || 0);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
}

function zonedOffsetMilliseconds(timestamp, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(timestamp));

  const values = Object.fromEntries(parts.map((item) => [item.type, item.value]));
  const representedAsUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return representedAsUtc - timestamp;
}

export function combineSydneyDateTime(date, time) {
  if (!date || !time) return null;

  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  if (![year, month, day, hour, minute].every(Number.isFinite)) return null;

  const wallClockUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let timestamp = wallClockUtc - zonedOffsetMilliseconds(wallClockUtc, SYDNEY_TIME_ZONE);
  // Re-evaluate after the first conversion so DST boundaries resolve correctly.
  timestamp = wallClockUtc - zonedOffsetMilliseconds(timestamp, SYDNEY_TIME_ZONE);

  const result = new Date(timestamp);
  return Number.isNaN(result.getTime()) ? null : result.toISOString();
}

// Backward-compatible name used by admin clock-out forms. Input is always treated as Sydney time.
export const combineLocalDateTime = combineSydneyDateTime;
