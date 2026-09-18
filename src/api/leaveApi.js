import { apiClient } from './apiClient';

export const leaveApi = {
  async create(payload) {
    const { data } = await apiClient.post('/leave-requests', payload);
    return data;
  },
  async list({ status, leaveType, limit = 20, cursorId } = {}) {
    const params = { limit };
    if (status) params.status = status;
    if (leaveType) params.leave_type = leaveType;
    if (cursorId) params.cursor_id = cursorId;
    const { data } = await apiClient.get('/leave-requests', { params });
    return data;
  },
  async detail(id) {
    const { data } = await apiClient.get(`/leave-requests/${id}`);
    return data;
  },
  async cancel(id, reason = '') {
    const { data } = await apiClient.patch(`/leave-requests/${id}/cancel`, reason ? { reason } : {});
    return data;
  },
  async uploadCertificate(id, file) {
    const body = new FormData();
    body.append('file', file);
    const { data } = await apiClient.post(`/leave-requests/${id}/certificate`, body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async attachment(id, attachmentId) {
    const response = await apiClient.get(`/leave-requests/${id}/attachments/${attachmentId}`, {
      responseType: 'blob',
    });
    return response;
  },
};
