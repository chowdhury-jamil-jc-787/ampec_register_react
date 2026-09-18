import axios from 'axios';
import { API_BASE_URL } from '../config/apiConfig';
import { tokenStorage } from '../storage/tokenStorage';
import { guestTokenStorage } from '../storage/guestTokenStorage';
import { normaliseApiError } from '../utils/apiError';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

export const guestClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

let refreshPromise = null;

async function refreshTokens() {
  if (refreshPromise) return refreshPromise;
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  refreshPromise = axios
    .post(
      `${API_BASE_URL}/auth/refresh`,
      { refresh_token: refreshToken },
      { timeout: 20000, headers: { Accept: 'application/json', 'Content-Type': 'application/json' } },
    )
    .then(({ data }) => {
      tokenStorage.saveTokens(data, tokenStorage.isPersistent());
      return data.access_token;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  if (!config.skipAccessToken) {
    const token = tokenStorage.getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const shouldRefresh =
      error.response?.status === 401 &&
      !original._retry &&
      !original.skipAuthRefresh &&
      tokenStorage.getRefreshToken();

    if (shouldRefresh) {
      original._retry = true;
      try {
        const accessToken = await refreshTokens();
        original.headers = { ...(original.headers || {}), Authorization: `Bearer ${accessToken}` };
        return apiClient.request(original);
      } catch {
        tokenStorage.clear();
      }
    }
    return Promise.reject(normaliseApiError(error));
  },
);

guestClient.interceptors.request.use((config) => {
  const token = guestTokenStorage.get();
  if (token && !config.skipGuestToken) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

guestClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normaliseApiError(error)),
);
