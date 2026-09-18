const ACCESS_KEY = 'ampec_access_token';
const REFRESH_KEY = 'ampec_refresh_token';
const PERSISTENCE_KEY = 'ampec_auth_persistent';

function targetStorage(remember) {
  return remember ? window.localStorage : window.sessionStorage;
}

function clearFrom(storage) {
  storage.removeItem(ACCESS_KEY);
  storage.removeItem(REFRESH_KEY);
}

export const tokenStorage = {
  saveTokens(payload, remember = false) {
    clearFrom(window.localStorage);
    clearFrom(window.sessionStorage);

    const storage = targetStorage(remember);
    storage.setItem(ACCESS_KEY, payload.access_token || '');
    storage.setItem(REFRESH_KEY, payload.refresh_token || '');
    window.localStorage.setItem(PERSISTENCE_KEY, remember ? '1' : '0');
  },

  getAccessToken() {
    return (
      window.localStorage.getItem(ACCESS_KEY) ||
      window.sessionStorage.getItem(ACCESS_KEY) ||
      ''
    );
  },

  getRefreshToken() {
    return (
      window.localStorage.getItem(REFRESH_KEY) ||
      window.sessionStorage.getItem(REFRESH_KEY) ||
      ''
    );
  },

  isPersistent() {
    return window.localStorage.getItem(PERSISTENCE_KEY) === '1';
  },

  hasSession() {
    return Boolean(this.getAccessToken() || this.getRefreshToken());
  },

  clear() {
    clearFrom(window.localStorage);
    clearFrom(window.sessionStorage);
    window.localStorage.removeItem(PERSISTENCE_KEY);
  },
};
