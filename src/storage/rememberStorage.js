import { readStored, writeStored, removeStored } from './browserStorage.js';
const REMEMBER_KEY = 'ampec_remember_me';
const USERNAME_KEY = 'ampec_remembered_username';
export const rememberStorage = {
  load() {
    const remember = readStored('localStorage', REMEMBER_KEY) === '1';
    return { remember, username: remember ? readStored('localStorage', USERNAME_KEY) || '' : '' };
  },
  save({ remember, username }) {
    writeStored('localStorage', REMEMBER_KEY, remember ? '1' : '0');
    if (remember) writeStored('localStorage', USERNAME_KEY, username || '');
    else removeStored('localStorage', USERNAME_KEY);
  },
};
