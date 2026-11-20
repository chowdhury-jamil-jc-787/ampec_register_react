/** Storage may be unavailable in private/locked-down browsers. Never crash a form. */
export function getBrowserStorage(kind = 'sessionStorage') {
  try { return typeof window === 'undefined' ? null : window[kind]; } catch { return null; }
}
export function readStored(kind, key) {
  try { return getBrowserStorage(kind)?.getItem(key) ?? null; } catch { return null; }
}
export function writeStored(kind, key, value) {
  try {
    const storage = getBrowserStorage(kind);
    if (!storage) return false;
    storage.setItem(key, String(value));
    return true;
  } catch { return false; }
}
export function removeStored(kind, key) {
  try { getBrowserStorage(kind)?.removeItem(key); } catch { /* Storage is optional. */ }
}
