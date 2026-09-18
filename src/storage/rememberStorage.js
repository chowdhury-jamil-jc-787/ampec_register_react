const REMEMBER_KEY = 'ampec_remember_me';
const USERNAME_KEY = 'ampec_remembered_username';

export const rememberStorage = {
  load() {
    return {
      remember: window.localStorage.getItem(REMEMBER_KEY) === '1',
      username: window.localStorage.getItem(USERNAME_KEY) || '',
    };
  },
  save({ remember, username }) {
    window.localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
    if (remember) {
      window.localStorage.setItem(USERNAME_KEY, username || '');
    } else {
      window.localStorage.removeItem(USERNAME_KEY);
    }
  },
};
