import React, { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContextValue.js';
import { authApi, getStoredToken, setStoredToken } from '../services/authApi.js';

export function AuthProvider({ children, onHydrateProgress }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      return;
    }

    let active = true;
    authApi
      .me(existingToken)
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setToken(existingToken);
        if (data.progress && onHydrateProgress) {
          onHydrateProgress(data.progress);
        }
      })
      .catch(() => {
        if (!active) return;
        setStoredToken('');
        setToken('');
        setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onHydrateProgress]);

  const applyAuthSession = useCallback(
    (data) => {
      if (data.token) {
        setStoredToken(data.token);
        setToken(data.token);
      }
      setUser(data.user || null);
      if (data.progress && onHydrateProgress) {
        onHydrateProgress(data.progress);
      }
      return data;
    },
    [onHydrateProgress]
  );

  const login = useCallback(
    async ({ identifier, password, guestProgress }) => {
      const data = await authApi.login({ identifier, password, guestProgress });
      return applyAuthSession(data);
    },
    [applyAuthSession]
  );

  const signup = useCallback(
    async ({ name, username, email, password, guestProgress }) => {
      const data = await authApi.signup({ name, username, email, password, guestProgress });
      return applyAuthSession(data);
    },
    [applyAuthSession]
  );

  const logout = useCallback(async () => {
    try {
      if (token) await authApi.logout();
    } catch {
      // Clear local session even if server is unreachable
    } finally {
      setStoredToken('');
      setToken('');
      setUser(null);
    }
  }, [token]);

  const forgotPassword = useCallback((email) => authApi.forgotPassword(email), []);
  const verifyResetCode = useCallback((email, code) => authApi.verifyResetCode(email, code), []);

  const resetPassword = useCallback(
    async ({ email, code, newPassword }) => {
      const data = await authApi.resetPassword({ email, code, newPassword });
      return applyAuthSession(data);
    },
    [applyAuthSession]
  );

  const changePassword = useCallback(
    ({ currentPassword, newPassword }) => authApi.changePassword({ currentPassword, newPassword }),
    []
  );

  const syncProgress = useCallback(
    async (progress) => {
      if (!token) return null;
      return authApi.saveProgress(progress);
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(user && token),
        login,
        signup,
        logout,
        forgotPassword,
        verifyResetCode,
        resetPassword,
        changePassword,
        syncProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
