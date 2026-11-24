
import { apiClient } from './apiClient';

function cleanParams(values) {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([, value]) =>
        value !== '' &&
        value !== null &&
        value !== undefined,
    ),
  );
}

export const adminApi = {
  async dashboard() {
    const { data } = await apiClient.get('/admin/dashboard');
    return data;
  },

  async users({ limit = 50, cursor, active } = {}) {
    const { data } = await apiClient.get('/admin/users', {
      params: cleanParams({
        limit,
        cursor,
        active,
      }),
    });
    return data;
  },

  async createUser(payload) {
    const { data } = await apiClient.post('/admin/users', payload);
    return data;
  },

  async updateUser(id, payload) {
    const { data } = await apiClient.patch(
      `/admin/users/${id}`,
      payload,
    );
    return data;
  },

  async attendance({
    limit = 50,
    cursor,
    status,
    startDate,
    endDate,
  } = {}) {
    const { data } = await apiClient.get('/admin/attendance', {
      params: cleanParams({
        limit,
        cursor,
        status,
        start_date: startDate,
        end_date: endDate,
      }),
    });
    return data;
  },

  async weeklyAttendanceReport({ weekStart } = {}) {
    const { data } = await apiClient.get(
      '/admin/attendance/weekly-report',
      {
        params: cleanParams({
          week_start: weekStart,
        }),
      },
    );
    return data;
  },

  async weeklyRemarks({ weekStartDate } = {}) {
    const { data } = await apiClient.get(
      '/admin/attendance/weekly-remarks',
      {
        params: cleanParams({
          week_start_date: weekStartDate,
        }),
      },
    );
    return data;
  },

  async saveWeeklyRemark({
    userId,
    weekStartDate,
    remarks,
  }) {
    const { data } = await apiClient.put(
      '/admin/attendance/weekly-remarks',
      {
        user_id: userId,
        week_start_date: weekStartDate,
        remarks,
      },
    );
    return data;
  },

  async deleteWeeklyRemark(userId, weekStartDate) {
    await apiClient.delete(
      `/admin/attendance/weekly-remarks/${userId}`,
      {
        params: cleanParams({
          week_start_date: weekStartDate,
        }),
      },
    );
  },

  async clockOutAttendance(id, payload) {
    const { data } = await apiClient.patch(
      `/admin/attendance/${id}/clock-out`,
      payload,
    );
    return data;
  },

  async guests({
    limit = 50,
    cursor,
    status,
  } = {}) {
    const { data } = await apiClient.get('/admin/guests', {
      params: cleanParams({
        limit,
        cursor,
        status,
      }),
    });
    return data;
  },

  async updateGuest(id, payload) {
    const { data } = await apiClient.patch(
      `/admin/guests/${id}`,
      payload,
    );
    return data;
  },

  async deleteGuest(id) {
    await apiClient.delete(`/admin/guests/${id}`);
  },

  async leaveRequests({
    status,
    leaveType,
    userId,
    limit = 50,
    cursorId,
  } = {}) {
    const { data } = await apiClient.get(
      '/admin/leave-requests',
      {
        params: cleanParams({
          status,
          leave_type: leaveType,
          user_id: userId,
          limit,
          cursor_id: cursorId,
        }),
      },
    );
    return data;
  },

  async leaveRequest(id) {
    const { data } = await apiClient.get(
      `/admin/leave-requests/${id}`,
    );
    return data;
  },

  async approveLeave(id, note = null) {
    const { data } = await apiClient.patch(
      `/admin/leave-requests/${id}/approve`,
      note ? { note } : {},
    );
    return data;
  },

  async rejectLeave(id, rejectionReason) {
    const { data } = await apiClient.patch(
      `/admin/leave-requests/${id}/reject`,
      {
        rejection_reason: rejectionReason,
      },
    );
    return data;
  },

  async leaveAttachment(id, attachmentId) {
    return apiClient.get(
      `/admin/leave-requests/${id}/attachments/${attachmentId}`,
      {
        responseType: 'blob',
      },
    );
  },

  async leaveCalendar({
    startDate,
    endDate,
  } = {}) {
    const { data } = await apiClient.get(
      '/admin/leave-calendar',
      {
        params: cleanParams({
          start_date: startDate,
          end_date: endDate,
        }),
      },
    );
    return data;
  },

  async audit({
    limit = 50,
    cursor,
    eventType,
  } = {}) {
    const { data } = await apiClient.get('/admin/audit', {
      params: cleanParams({
        limit,
        cursor,
        event_type: eventType,
      }),
    });
    return data;
  },
};
