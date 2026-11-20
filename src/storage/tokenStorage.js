import { readStored, writeStored, removeStored } from './browserStorage.js';
export const AUTH_STORAGE_KEYS = Object.freeze({
  access: 'ampec_access_token', refresh: 'ampec_refresh_token', persistent: 'ampec_auth_persistent',
});
let sessionVersion = 0;
let memory = { access: '', refresh: '', persistent: false };
const text = (value) => typeof value === 'string' ? value : '';
function storedPair(kind) {
  return { access: readStored(kind, AUTH_STORAGE_KEYS.access) || '', refresh: readStored(kind, AUTH_STORAGE_KEYS.refresh) || '' };
}
function current() {
  // Never combine one user's access token with another user's refresh token.
  const session = storedPair('sessionStorage');
  if (session.access || session.refresh) return { ...session, persistent: false };
  const local = storedPair('localStorage');
  if (local.access || local.refresh) return { ...local, persistent: true };
  return memory;
}
function clearFrom(kind) {
  removeStored(kind, AUTH_STORAGE_KEYS.access);
  removeStored(kind, AUTH_STORAGE_KEYS.refresh);
}
export const tokenStorage = {
  saveTokens(payload, remember = false, { preserveRefreshToken = false } = {}) {
    const old = current();
    if (!preserveRefreshToken) sessionVersion += 1;
    const pair = {
      access: text(payload?.access_token),
      refresh: text(payload?.refresh_token) || (preserveRefreshToken ? old.refresh : ''),
      persistent: Boolean(remember),
    };
    if (!pair.access) throw new Error('The server did not return an access token. Please sign in again.');
    memory = pair;
    const target = remember ? 'localStorage' : 'sessionStorage';
    clearFrom(remember ? 'sessionStorage' : 'localStorage');
    const accessSaved = writeStored(target, AUTH_STORAGE_KEYS.access, pair.access);
    const refreshSaved = writeStored(target, AUTH_STORAGE_KEYS.refresh, pair.refresh);
    writeStored('localStorage', AUTH_STORAGE_KEYS.persistent, remember ? '1' : '0');
    if (accessSaved && refreshSaved) memory = { access: '', refresh: '', persistent: false };
    else clearFrom(target);
    return { persistent: Boolean(remember && accessSaved && refreshSaved), stored: accessSaved && refreshSaved };
  },
  getSessionVersion() { return sessionVersion; },
  synchronise() { sessionVersion += 1; memory = { access: '', refresh: '', persistent: false }; },
  getAccessToken() { return current().access; },
  getRefreshToken() { return current().refresh; },
  isPersistent() { return current().persistent; },
  hasSession() { const pair = current(); return Boolean(pair.access || pair.refresh); },
  clear() {
    sessionVersion += 1;
    memory = { access: '', refresh: '', persistent: false };
    clearFrom('localStorage'); clearFrom('sessionStorage');
    removeStored('localStorage', AUTH_STORAGE_KEYS.persistent);
  },
};
