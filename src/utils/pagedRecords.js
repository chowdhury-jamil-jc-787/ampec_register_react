/** Preserve record order and replace overlapping records without duplicate rows. */
export function mergeUniqueRecords(current = [], incoming = [], key = (item) => item?.id ?? item?.date) {
  const result = [];
  const positions = new Map();
  for (const item of [...current, ...incoming]) {
    const id = key(item);
    // Records without a stable key must not collapse into one another.
    if (id === null || id === undefined) { result.push(item); continue; }
    const value = String(id);
    if (positions.has(value)) result[positions.get(value)] = item;
    else { positions.set(value, result.length); result.push(item); }
  }
  return result;
}

/**
 * One active append per collection. A fresh query supersedes previous requests;
 * stale responses cannot commit, clear loading state, or overwrite a new cursor.
 * Cursors are marked completed only on success, so failed pages can be retried.
 */
export function createPageRequestGate() {
  let generation = 0;
  let active = null;
  let terminal = false;
  const completed = new Set();
  const cursorKey = (value) => String(value);
  const isCurrent = (ticket) => Boolean(ticket && active === ticket && ticket.generation === generation);
  return {
    begin({ reset = false, cursor = null } = {}) {
      if (reset) { generation += 1; active = null; terminal = false; completed.clear(); }
      else if (active || terminal || cursor === null || cursor === undefined || completed.has(cursorKey(cursor))) return null;
      const ticket = { generation, cursor, reset };
      active = ticket;
      return ticket;
    },
    isCurrent,
    commit(ticket, { nextCursor, hasMore }) {
      if (!isCurrent(ticket)) return false;
      if (!ticket.reset) completed.add(cursorKey(ticket.cursor));
      const usableCursor = nextCursor !== null && nextCursor !== undefined && nextCursor !== '';
      const advances = ticket.reset || cursorKey(nextCursor) !== cursorKey(ticket.cursor);
      terminal = !(hasMore && usableCursor && advances && !completed.has(cursorKey(nextCursor)));
      return !terminal;
    },
    finish(ticket) {
      if (!isCurrent(ticket)) return false;
      active = null;
      return true;
    },
    invalidate() { generation += 1; active = null; terminal = false; completed.clear(); },
  };
}
