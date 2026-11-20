import axios from 'axios';
import { API_BASE_URL } from '../config/apiConfig';
import { tokenStorage } from '../storage/tokenStorage';
import { guestTokenStorage } from '../storage/guestTokenStorage';
import { normaliseApiError } from '../utils/apiError';
import { isSessionRejected } from '../utils/authSession';

const options = { baseURL: API_BASE_URL, timeout: 20000, headers: { Accept: 'application/json', 'Content-Type': 'application/json' } };
export const apiClient = axios.create(options);
export const guestClient = axios.create(options);
let refreshFlight = null;
function expireSession() {
  tokenStorage.clear();
  window.dispatchEvent(new CustomEvent('ampec:auth-expired'));
}
async function refreshTokens() {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error('No saved refresh token. Please sign in again.');
  if (refreshFlight?.token === refreshToken) return refreshFlight.promise;
  const persistent = tokenStorage.isPersistent();
  const flight = { token: refreshToken, promise: null };
  flight.promise = axios.post(`${API_BASE_URL}/auth/refresh`, { refresh_token: refreshToken }, {
    timeout: 20000, headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  }).then(({ data }) => {
    // A late response must not resurrect a logged-out session or overwrite a new login.
    if (tokenStorage.getRefreshToken() !== refreshToken) throw new Error('The session changed. Please retry.');
    tokenStorage.saveTokens(data, persistent, { preserveRefreshToken: true });
    if (data.user) window.dispatchEvent(new CustomEvent('ampec:auth-refreshed', { detail: { user: data.user } }));
    return data.access_token;
  }).catch((error) => {
    if (isSessionRejected(error) && tokenStorage.getRefreshToken() === refreshToken) expireSession();
    throw normaliseApiError(error);
  }).finally(() => { if (refreshFlight === flight) refreshFlight = null; });
  refreshFlight = flight;
  return flight.promise;
}
apiClient.interceptors.request.use(async (config) => {
  if (!config.skipAccessToken) {
    config._ampecSessionVersion ??= tokenStorage.getSessionVersion();
    let token = tokenStorage.getAccessToken();
    if (!token && !config.skipAuthRefresh && tokenStorage.getRefreshToken()) token = await refreshTokens();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
apiClient.interceptors.response.use((response) => response, async (error) => {
  const original = error.config || {};
  const unauthorized = error.response?.status === 401;
  if (original._ampecSessionVersion !== undefined && original._ampecSessionVersion !== tokenStorage.getSessionVersion()) {
    return Promise.reject(normaliseApiError(error));
  }
  if (unauthorized && !original._retry && !original.skipAuthRefresh && tokenStorage.getRefreshToken()) {
    original._retry = true;
    try {
      // Another request may already have rotated the access token.
      const latest = tokenStorage.getAccessToken();
      const sent = original.headers?.Authorization || original.headers?.authorization;
      const accessToken = latest && sent && sent !== `Bearer ${latest}` ? latest : await refreshTokens();
      original.headers = { ...(original.headers || {}), Authorization: `Bearer ${accessToken}` };
      return await apiClient.request(original);
    } catch (refreshError) {
      // Preserve the real refresh error: do not turn a timeout into a false logout.
      return Promise.reject(normaliseApiError(refreshError));
    }
  }
  if (unauthorized && !original.skipAuthRefresh && !original.skipAccessToken) {
    const sent = original.headers?.Authorization || original.headers?.authorization;
    if (!tokenStorage.getAccessToken() || sent === `Bearer ${tokenStorage.getAccessToken()}`) expireSession();
  }
  return Promise.reject(normaliseApiError(error));
});
guestClient.interceptors.request.use((config) => {
  const token = guestTokenStorage.get();
  if (token && !config.skipGuestToken) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
guestClient.interceptors.response.use((response) => response, (error) => Promise.reject(normaliseApiError(error)));
