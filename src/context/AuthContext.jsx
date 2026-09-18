import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '../storage/tokenStorage';
import { rememberStorage } from '../storage/rememberStorage';
import { homePathForUser } from '../utils/permissions';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('initialising');

  const refreshUser = useCallback(async () => {
    const current = await authApi.me();
    setUser(current);
    setStatus('authenticated');
    return current;
  }, []);

  const restore = useCallback(async () => {
    if (!tokenStorage.hasSession()) {
      setStatus('anonymous');
      return null;
    }
    try {
      return await refreshUser();
    } catch {
      setUser(null);
      setStatus('anonymous');
      return null;
    }
  }, [refreshUser]);

  useEffect(() => {
    restore();
  }, [restore]);

  const login = useCallback(async ({ username, password, remember }) => {
    const response = await authApi.login({ username, password });
    tokenStorage.saveTokens(response, remember);
    rememberStorage.save({ remember, username });
    setUser(response.user);
    setStatus('authenticated');
    return { ...response, homePath: homePathForUser(response.user) };
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // Logout is completed locally even if the network call fails.
    } finally {
      tokenStorage.clear();
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    isAuthenticated: status === 'authenticated' && Boolean(user),
    login,
    logout,
    restore,
    refreshUser,
    setUser,
    homePath: homePathForUser(user),
  }), [user, status, login, logout, restore, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
