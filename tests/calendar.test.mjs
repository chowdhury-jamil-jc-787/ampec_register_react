import test from 'node:test';
import assert from 'node:assert/strict';
import { validDay, monthDays, leaveDays, selectDay, loadRoster } from '../src/utils/calendar.js';
import { addDays } from '../src/utils/scheduling.js';

test('calendar handles leap year, year boundaries and invalid dates', () => {
  assert.equal(monthDays('2028-02').length, 29);
  assert.equal(monthDays('2027-02').length, 28);
  assert.equal(monthDays('2026-12').at(-1), '2026-12-31');
  assert.equal(validDay('2027-02-29'), false);
  assert.equal(validDay('2028-02-29'), true);
  assert.equal(validDay(null), false);
});
test('single click replaces a previous single date', () => {
  const selection = selectDay('single', ['2026-12-23'], '2026-12-24');
  assert.deepEqual(leaveDays('single', selection), ['2026-12-24']);
});
test('non-consecutive dates toggle independently and stay sorted', () => {
  let selected = [];
  for (const date of ['2027-01-04', '2026-12-24', '2026-12-23', '2026-12-24'])
    selected = selectDay('multiple', selected, date);
  assert.deepEqual(leaveDays('multiple', selected), ['2026-12-23', '2027-01-04']);
});
test('reversed range selects both ends but skips weekends', () => {
  const selected = selectDay('range', ['2026-12-28'], '2026-12-24');
  assert.deepEqual(leaveDays('range', selected), ['2026-12-24', '2026-12-25', '2026-12-28']);
  assert.deepEqual(selectDay('range', selected, '2027-01-04'), ['2027-01-04']);
});
test('incomplete or weekend-only leave selection has no submittable days', () => {
  assert.deepEqual(leaveDays('range', ['2026-12-24']), []);
  assert.deepEqual(leaveDays('multiple', ['2026-12-26', '2026-12-27']), []);
});
test('leave guard signals a selection over the 366-day API limit', () => {
  assert.equal(leaveDays('range', ['2026-01-01', '2030-01-01']).length, 367);
});
const week = async (first) => Array.from({ length: 7 }, (_, i) => ({ date: addDays(first, i) }));
test('roster loads only required weeks and trims dates across New Year', async () => {
  const requests = [];
  const days = await loadRoster('2026-12-31', '2027-01-04', async (d) => {
    requests.push(d);
    return week(d);
  });
  assert.deepEqual(requests, ['2026-12-28', '2027-01-04']);
  assert.equal(days.length, 5);
  assert.equal(days[0].date, '2026-12-31');
  assert.equal(days.at(-1).date, '2027-01-04');
});
test('one weekend roster day is preserved', async () => {
  assert.deepEqual(await loadRoster('2026-12-26', '2026-12-26', week), [{ date: '2026-12-26' }]);
});
test('stale roster ranges stop before fetching additional weeks', async () => {
  let calls = 0;
  await loadRoster(
    '2026-12-01',
    '2027-01-10',
    async (d) => {
      calls++;
      return week(d);
    },
    () => calls === 0,
  );
  assert.equal(calls, 4);
});
test('invalid or reversed roster periods cannot trigger a request', async () => {
  await assert.rejects(
    loadRoster('2026-12-31', '2026-10-03', () => assert.fail()),
    /date range/,
  );
});
