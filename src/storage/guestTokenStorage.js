import { readStored, writeStored, removeStored } from './browserStorage.js';
const KEY = 'ampec_guest_token';
let memory = '';
export const guestTokenStorage = {
  get() { return readStored('sessionStorage', KEY) || memory; },
  save(token) { memory = typeof token === 'string' ? token : ''; return writeStored('sessionStorage', KEY, memory); },
  clear() { memory = ''; removeStored('sessionStorage', KEY); },
  hasToken() { return Boolean(this.get()); },
};
