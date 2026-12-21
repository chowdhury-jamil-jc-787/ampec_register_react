import { addDays, weekFrom } from './scheduling.js';

export function validDay(date) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(date) &&
    date >= '0001-01-01' &&
    Number.isFinite(Date.parse(date)) &&
    addDays(date, 0) === date
  );
}

export function weekend(date) {
  return [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay());
}

export function monthDays(month) {
  const first = month + '-01';
  const count = new Date(Date.parse(first)).getUTCMonth();
  const days = [];
  for (let i = 0; i < 31; i++) {
    const date = addDays(first, i);
    if (new Date(date).getUTCMonth() !== count) break;
    days.push(date);
  }
  return days;
}

export function selectDay(mode, value, day) {
  if (mode === 'single') return [day];
  if (mode === 'multiple')
    return value.includes(day) ? value.filter((d) => d !== day) : [...value, day].sort();
  return value.length === 1 ? [value[0], day].sort() : [day];
}

// Range selections store endpoints only. Send the API just the chosen business days.
export function leaveDays(mode, value) {
  if (mode !== 'range') return [...new Set(value)].filter((d) => !weekend(d)).sort();
  if (value.length !== 2) return [];
  const result = [];
  for (let d = value[0]; d <= value[1] && result.length <= 366; d = addDays(d, 1)) {
    if (!weekend(d)) result.push(d);
    if (d === value[1]) break;
  }
  return result;
}

// Each API response contains a Monday–Sunday week. Limit parallel requests on long ranges.
export async function loadRoster(from, to, fetchWeek, isActive = () => true) {
  if (!validDay(from) || !validDay(to) || from > to) throw Error('Choose a valid date range.');
  const weeks = [];
  let cursor = weekFrom(from);
  const last = weekFrom(to);
  while (isActive()) {
    const batch = [];
    for (let i = 0; i < 4 && cursor; i++) {
      batch.push(fetchWeek(cursor));
      cursor = cursor === last ? null : addDays(cursor, 7);
    }
    weeks.push(...(await Promise.all(batch)));
    if (!cursor) break;
  }
  return weeks.flat().filter((d) => d.date >= from && d.date <= to);
}
