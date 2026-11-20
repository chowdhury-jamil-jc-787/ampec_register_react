import { readStored, writeStored, removeStored } from './browserStorage.js';
const KEY = 'ampec_guest_registration_draft';
const FIELDS = ['full_name', 'company_name', 'reason', 'host_name'];
function normalise(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return Object.fromEntries(FIELDS.map((key) => [key, typeof source[key] === 'string' ? source[key] : '']));
}
export const guestDraftStorage = {
  load() {
    try {
      const current = readStored('sessionStorage', KEY);
      // Migrate an earlier draft once, then stop retaining visitor details indefinitely.
      const legacy = current === null ? readStored('localStorage', KEY) : null;
      const form = normalise(JSON.parse(current || legacy || '{}'));
      if (legacy) writeStored('sessionStorage', KEY, JSON.stringify(form));
      removeStored('localStorage', KEY);
      return form;
    } catch { return normalise({}); }
  },
  save(value) { return writeStored('sessionStorage', KEY, JSON.stringify(normalise(value))); },
  clear() { removeStored('sessionStorage', KEY); removeStored('localStorage', KEY); },
};
