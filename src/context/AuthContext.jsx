import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage, AUTH_STORAGE_KEYS } from '../storage/tokenStorage';
import { rememberStorage } from '../storage/rememberStorage';
import { homePathForUser, normaliseUser } from '../utils/permissions';
import { isSessionRejected, recoveryMessage } from '../utils/authSession';
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('initialising');
  const [sessionError, setSessionError] = useState('');
  const generation = useRef(0);
  const restoreFlight = useRef(null);
  const refreshUser = useCallback(async () => {
    const request = generation.current;
    const current = normaliseUser(await authApi.me());
    if (request === generation.current && tokenStorage.hasSession()) {
      setUser(current); setStatus('authenticated'); setSessionError('');
    }
    return current;
  }, []);
  const restore = useCallback(() => {
    if (restoreFlight.current) return restoreFlight.current;
    if (!tokenStorage.hasSession()) {
      setUser(null); setStatus('anonymous'); setSessionError('');
      return Promise.resolve(null);
    }
    const request = generation.current;
    setStatus('initialising'); setSessionError('');
    const promise = refreshUser().catch((error) => {
      if (request !== generation.current) return null;
      setUser(null);
      if (isSessionRejected(error) || !tokenStorage.hasSession()) {
        tokenStorage.clear(); setStatus('anonymous');
      } else {
        setSessionError(recoveryMessage(error)); setStatus('restore-error');
      }
      return null;
    }).finally(() => { if (restoreFlight.current === promise) restoreFlight.current = null; });
    restoreFlight.current = promise;
    return promise;
  }, [refreshUser]);
  useEffect(() => { restore(); }, [restore]);
  useEffect(() => {
    const onRefresh = (event) => {
      if (event.detail?.user && tokenStorage.hasSession()) setUser(normaliseUser(event.detail.user));
    };
    const onExpired = () => {
      generation.current += 1; setUser(null); setStatus('anonymous'); setSessionError('');
    };
    const onStorage = (event) => {
      if (event.key !== AUTH_STORAGE_KEYS.refresh && event.key !== null) return;
      // Session storage belongs to this tab. Do not replace a deliberately separate login.
      try { if (sessionStorage.getItem(AUTH_STORAGE_KEYS.access)) return; } catch { /* No persistent storage. */ }
      tokenStorage.synchronise(); generation.current += 1; restoreFlight.current = null; restore();
    };
    window.addEventListener('ampec:auth-refreshed', onRefresh);
    window.addEventListener('ampec:auth-expired', onExpired);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('ampec:auth-refreshed', onRefresh);
      window.removeEventListener('ampec:auth-expired', onExpired);
      window.removeEventListener('storage', onStorage);
    };
  }, [restore]);
  useEffect(() => {
    if (status !== 'authenticated') return undefined;
    let lastRefresh = Date.now();
    const check = () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastRefresh < 30000) return;
      lastRefresh = Date.now(); refreshUser().catch(() => {});
    };
    window.addEventListener('focus', check); document.addEventListener('visibilitychange', check);
    return () => { window.removeEventListener('focus', check); document.removeEventListener('visibilitychange', check); };
  }, [refreshUser, status]);
  const login = useCallback(async ({ username, password, remember }) => {
    const request = ++generation.current;
    const response = await authApi.login({ username, password });
    if (request !== generation.current) throw new Error('Sign-in was cancelled. Please try again.');
    const persistence = tokenStorage.saveTokens(response, remember);
    rememberStorage.save({ remember, username });
    setUser(normaliseUser(response.user)); setStatus('authenticated'); setSessionError('');
    return { ...response, persistence, homePath: homePathForUser(response.user) };
  }, []);
  const logout = useCallback(async () => {
    generation.current += 1; restoreFlight.current = null;
    const refreshToken = tokenStorage.getRefreshToken();
    const accessToken = tokenStorage.getAccessToken();
    // Clear locally immediately, even offline. No late refresh can re-authenticate this session.
    tokenStorage.clear(); setUser(null); setStatus('anonymous'); setSessionError('');
    if (refreshToken) authApi.logout(refreshToken, accessToken).catch(() => {});
  }, []);
  const value = useMemo(() => ({ user, status, sessionError,
    isAuthenticated: status === 'authenticated' && Boolean(user), login, logout, restore, refreshUser, setUser,
    homePath: homePathForUser(user),
  }), [user, status, sessionError, login, logout, restore, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
