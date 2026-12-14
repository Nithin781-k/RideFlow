import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContextInstance';
import * as authService from '../services/authService';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (signal) => {
    try {
      const response = await authService.getCurrentUser(signal);
      const nextUser = response?.data?.user || null;
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      if (error.name === 'AbortError') return null;
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function bootstrapSession() {
      try {
        await authService.getCsrfToken(controller.signal).catch(() => null);
        if (controller.signal.aborted) return;

        const response = await authService.getCurrentUser(controller.signal);
        if (!controller.signal.aborted) {
          setUser(response?.data?.user || null);
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        setUser(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    bootstrapSession();
    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authService.loginUser(credentials);
    const loggedInUser = response?.data?.user || null;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authService.registerRider(payload);
    const registeredUser = response?.data?.user || null;
    setUser(registeredUser);
    return registeredUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
