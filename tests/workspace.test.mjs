import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, applyOverrides, weekFrom } from '../src/utils/scheduling.js';
import { distanceMetres, currentFix } from '../src/utils/locationView.js';

test('pay and roster weeks use Sydney calendar dates', () => {
  assert.equal(weekFrom('2026-12-21', 3), '2026-12-16');
  assert.equal(weekFrom('2026-12-27'), '2026-12-21');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-10-03', 2), '2026-10-05');
});
test('single day produces one override', async () => {
  const sent = [];
  const result = await applyOverrides('2026-12-21', '2026-12-21', (d) => sent.push(d));
  assert.deepEqual(sent, ['2026-12-21']);
  assert.equal(result.saved, 1);
});
test('invalid ranges never submit', async () => {
  for (const d of ['2026-01-01', '2026-02-31', ''])
    await assert.rejects(
      applyOverrides('2026-02-20', d, () => assert.fail()),
      /date range/,
    );
});
test('range reports conflicts without losing subsequent successes', async () => {
  const result = await applyOverrides('2026-12-21', '2026-12-25', (d) => {
    if (d.endsWith('23')) throw { status: 409 };
  });
  assert.equal(result.saved, 4);
  assert.equal(result.failed[0].date, '2026-12-23');
});
test('lost permission stops remaining submissions', async () => {
  let n = 0;
  const result = await applyOverrides('2026-12-21', '2026-12-25', () => {
    n++;
    throw { status: 403, message: 'Denied' };
  });
  assert.equal(n, 1);
  assert.equal(result.failed[1].message, 'Not attempted.');
});
test('GPS uses the reported timestamp and rejects stale/future fixes', () => {
  const now = Date.now(),
    coords = { latitude: 1, longitude: 1, accuracy: 3 };
  assert.equal(
    currentFix({ timestamp: now - 123, coords }, now).captured_at,
    new Date(now - 123).toISOString(),
  );
  for (const timestamp of [now - 60001, now + 15001, undefined])
    assert.throws(() => currentFix({ timestamp, coords }, now));
});
test('distance uses metres and unrounded boundary values', () => {
  const a = { latitude: 0, longitude: 0 };
  assert.equal(distanceMetres(a, a), 0);
  for (const m of [29.99, 30.01])
    assert.equal(distanceMetres(a, { ...a, latitude: ((m / 6371000) * 180) / Math.PI }) <= 30, m <= 30);
});
