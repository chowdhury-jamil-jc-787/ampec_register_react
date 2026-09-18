import { apiClient } from './apiClient';

export const authApi = {
  async login({ username, password }) {
    const { data } = await apiClient.post('/auth/login', { username, password }, {
      skipAccessToken: true,
      skipAuthRefresh: true,
    });
    return data;
  },
  async refresh(refreshToken) {
    const { data } = await apiClient.post('/auth/refresh', { refresh_token: refreshToken }, {
      skipAccessToken: true,
      skipAuthRefresh: true,
    });
    return data;
  },
  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
  async logout(refreshToken) {
    const { data } = await apiClient.post('/auth/logout', { refresh_token: refreshToken }, {
      skipAuthRefresh: true,
    });
    return data;
  },
};
