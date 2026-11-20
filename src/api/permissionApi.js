import { apiClient } from './apiClient';

export const permissionApi = {
  list: async () => (await apiClient.get('/admin/permissions')).data,
  forRole: async (role) => (await apiClient.get(`/admin/permissions/roles/${encodeURIComponent(role)}`)).data,
  update: async (role, permissions) => (await apiClient.put(`/admin/permissions/roles/${encodeURIComponent(role)}`, { permissions })).data,
};
