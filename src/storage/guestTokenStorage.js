const GUEST_TOKEN_KEY = 'ampec_guest_token';

export const guestTokenStorage = {
  get() {
    return window.sessionStorage.getItem(GUEST_TOKEN_KEY) || '';
  },
  save(token) {
    window.sessionStorage.setItem(GUEST_TOKEN_KEY, token || '');
  },
  clear() {
    window.sessionStorage.removeItem(GUEST_TOKEN_KEY);
  },
  hasToken() {
    return Boolean(this.get());
  },
};
