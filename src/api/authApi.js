import { apiClient } from './apiClient';
import { normaliseUser } from '../utils/permissions';

export const authApi = {
  async login({ username, password }) {
    const { data } = await apiClient.post('/auth/login', { username, password }, {
      skipAccessToken: true,
      skipAuthRefresh: true,
    });
    return { ...data, user: normaliseUser(data.user) };
  },
  async refresh(refreshToken) {
    const { data } = await apiClient.post('/auth/refresh', { refresh_token: refreshToken }, {
      skipAccessToken: true,
      skipAuthRefresh: true,
    });
    return { ...data, user: normaliseUser(data.user) };
  },
  async me() {
    const { data } = await apiClient.get('/auth/me');
    return normaliseUser(data);
  },
  async logout(refreshToken, accessToken) {
    const { data } = await apiClient.post('/auth/logout', { refresh_token: refreshToken }, {
      skipAuthRefresh: true,
      skipAccessToken: Boolean(accessToken),
      ...(accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {}),
    });
    return data;
  },
};
