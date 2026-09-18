const KEY = 'ampec_guest_registration_draft';

export const guestDraftStorage = {
  load() {
    try {
      return JSON.parse(window.localStorage.getItem(KEY) || '{}');
    } catch {
      return {};
    }
  },
  save(value) {
    window.localStorage.setItem(KEY, JSON.stringify(value || {}));
  },
  clear() {
    window.localStorage.removeItem(KEY);
  },
};
