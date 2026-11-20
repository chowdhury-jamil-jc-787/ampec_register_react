import test from 'node:test';
import assert from 'node:assert/strict';
import { createPageRequestGate, mergeUniqueRecords } from '../src/utils/pagedRecords.js';

test('overlapping API pages are deduplicated without changing row order', () => {
  assert.deepEqual(mergeUniqueRecords([{ id: 1, value: 'old' }, { id: 2 }], [{ id: 1, value: 'new' }, { id: 3 }]), [{ id: 1, value: 'new' }, { id: 2 }, { id: 3 }]);
});
test('numeric and string identifiers refer to the same record', () => {
  assert.equal(mergeUniqueRecords([{ id: 8 }], [{ id: '8' }]).length, 1);
});
test('attendance summaries use their stable date key', () => {
  assert.equal(mergeUniqueRecords([{ date: '2026-10-19' }], [{ date: '2026-10-19' }]).length, 1);
});
test('unkeyed records do not overwrite each other', () => {
  assert.equal(mergeUniqueRecords([{ value: 1 }], [{ value: 2 }]).length, 2);
});
test('only one append can be in flight per collection', () => {
  const gate = createPageRequestGate();
  const first = gate.begin({ reset: true });
  assert.equal(gate.begin({ cursor: 'a' }), null);
  assert.equal(gate.commit(first, { nextCursor: 'a', hasMore: true }), true);
  gate.finish(first);
  const next = gate.begin({ cursor: 'a' });
  assert.ok(next);
  assert.equal(gate.begin({ cursor: 'a' }), null);
});
test('a filter reset invalidates stale responses and loading cleanup', () => {
  const gate = createPageRequestGate();
  const old = gate.begin({ reset: true });
  const current = gate.begin({ reset: true });
  assert.equal(gate.isCurrent(old), false);
  assert.equal(gate.commit(old, { nextCursor: 'stale', hasMore: true }), false);
  assert.equal(gate.finish(old), false);
  assert.equal(gate.isCurrent(current), true);
});
test('successful cursors cannot be requested repeatedly', () => {
  const gate = createPageRequestGate();
  const current = gate.begin({ cursor: 'a' });
  gate.commit(current, { nextCursor: 'b', hasMore: true });
  gate.finish(current);
  assert.equal(gate.begin({ cursor: 'a' }), null);
  assert.ok(gate.begin({ cursor: 'b' }));
});
test('failed pages remain retryable', () => {
  const gate = createPageRequestGate();
  const failed = gate.begin({ cursor: 'a' });
  gate.finish(failed);
  assert.ok(gate.begin({ cursor: 'a' }));
});
test('the final page cannot trigger more API requests', () => {
  const gate = createPageRequestGate();
  const last = gate.begin({ cursor: 'a' });
  assert.equal(gate.commit(last, { nextCursor: null, hasMore: false }), false);
  gate.finish(last);
  assert.equal(gate.begin({ cursor: 'a' }), null);
  assert.equal(gate.begin({ cursor: 'b' }), null);
});
test('missing, repeated, or cycling cursors terminate safely', () => {
  for (const cursor of [null, undefined, '', 'a']) {
    const gate = createPageRequestGate();
    const ticket = gate.begin({ cursor: 'a' });
    assert.equal(gate.commit(ticket, { nextCursor: cursor, hasMore: true }), false);
  }
  const gate = createPageRequestGate();
  const a = gate.begin({ cursor: 'a' });
  gate.commit(a, { nextCursor: 'b', hasMore: true }); gate.finish(a);
  const b = gate.begin({ cursor: 'b' });
  assert.equal(gate.commit(b, { nextCursor: 'a', hasMore: true }), false);
});
test('query reset clears terminal state and consumed cursors', () => {
  const gate = createPageRequestGate();
  const last = gate.begin({ cursor: 'a' });
  gate.commit(last, { nextCursor: null, hasMore: false }); gate.finish(last);
  const reset = gate.begin({ reset: true });
  assert.equal(gate.commit(reset, { nextCursor: 'a', hasMore: true }), true);
  gate.finish(reset);
  assert.ok(gate.begin({ cursor: 'a' }));
});
test('unmount invalidation prevents delayed state updates', () => {
  const gate = createPageRequestGate();
  const current = gate.begin({ reset: true });
  gate.invalidate();
  assert.equal(gate.isCurrent(current), false);
  assert.equal(gate.finish(current), false);
});
