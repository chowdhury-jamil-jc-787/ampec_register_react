/** Shared in-memory lock for the page and mobile clock controls. */
export function createAttendanceActionLock() {
  let active = false;
  const listeners = new Set();
  const emit = () => listeners.forEach((listener) => listener());
  return {
    getSnapshot: () => active,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    acquire() { if (active) return false; active = true; emit(); return true; },
    release() { if (!active) return; active = false; emit(); },
  };
}
export const attendanceActionLock = createAttendanceActionLock();
