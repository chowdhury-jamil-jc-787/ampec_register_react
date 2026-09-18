import { apiClient } from './apiClient';

export const attendanceApi = {
  async status() {
    const { data } = await apiClient.get('/attendance/status');
    return data;
  },
  async checkIn(location) {
    const { data } = await apiClient.post('/attendance/check-in', location);
    return data;
  },
  async checkOut(location) {
    const { data } = await apiClient.post('/attendance/check-out', location);
    return data;
  },
  async history({ limit = 10, beforeDate } = {}) {
    const { data } = await apiClient.get('/attendance/history', {
      params: { limit, ...(beforeDate ? { before_date: beforeDate } : {}) },
    });
    return data;
  },
  async day(date) {
    const { data } = await apiClient.get(`/attendance/history/${date}`);
    return data;
  },
};
