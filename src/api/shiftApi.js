import { apiClient } from './apiClient';

function params(values) {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== '' && value !== null && value !== undefined));
}

export const shiftApi = {
  listShifts: async ({ limit = 50, cursorId, active } = {}) =>
    (await apiClient.get('/admin/shifts', { params: params({ limit, cursor_id: cursorId, active }) })).data,
  getShift: async (id) => (await apiClient.get(`/admin/shifts/${id}`)).data,
  createShift: async (payload) => (await apiClient.post('/admin/shifts', payload)).data,
  updateShift: async (id, payload) => (await apiClient.patch(`/admin/shifts/${id}`, payload)).data,
  deleteShift: async (id) => apiClient.delete(`/admin/shifts/${id}`),

  listAssignments: async ({ limit = 50, cursorId, userId, shiftId, active } = {}) =>
    (await apiClient.get('/admin/shift-assignments', {
      params: params({ limit, cursor_id: cursorId, user_id: userId, shift_id: shiftId, active }),
    })).data,
  getAssignment: async (id) => (await apiClient.get(`/admin/shift-assignments/${id}`)).data,
  createAssignment: async (payload) => (await apiClient.post('/admin/shift-assignments', payload)).data,
  updateAssignment: async (id, payload) => (await apiClient.patch(`/admin/shift-assignments/${id}`, payload)).data,
  deleteAssignment: async (id) => apiClient.delete(`/admin/shift-assignments/${id}`),

  listOverrides: async ({ limit = 50, cursorId, userId, startDate, endDate } = {}) =>
    (await apiClient.get('/admin/shift-overrides', {
      params: params({ limit, cursor_id: cursorId, user_id: userId, start_date: startDate, end_date: endDate }),
    })).data,
  getOverride: async (id) => (await apiClient.get(`/admin/shift-overrides/${id}`)).data,
  createOverride: async (payload) => (await apiClient.post('/admin/shift-overrides', payload)).data,
  updateOverride: async (id, payload) => (await apiClient.patch(`/admin/shift-overrides/${id}`, payload)).data,
  deleteOverride: async (id) => apiClient.delete(`/admin/shift-overrides/${id}`),

  roster: async (weekStart) =>
    (await apiClient.get('/admin/shift-roster', { params: { week_start: weekStart } })).data,
};
