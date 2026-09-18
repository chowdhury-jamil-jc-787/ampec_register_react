import { guestClient } from './apiClient';

export const guestApi = {
  async register(payload) {
    const { data } = await guestClient.post('/guests/register', payload, { skipGuestToken: true });
    return data;
  },
  async me() {
    const { data } = await guestClient.get('/guests/me');
    return data;
  },
  async checkIn(location) {
    const { data } = await guestClient.post('/guests/check-in', location);
    return data;
  },
  async checkOut(location) {
    const { data } = await guestClient.post('/guests/check-out', location);
    return data;
  },
};
