import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loginApi } from './api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'bxmd_token';
const USER_KEY = 'bxmd_user';

function readTokenExpiry(token) {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const payload = JSON.parse(atob(padded));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  const clearAuthState = useCallback(() => {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    clearAuthState();
  }, [clearAuthState]);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const expiry = readTokenExpiry(token);

    if (!token || !expiry) {
      return undefined;
    }

    const remaining = expiry - Date.now();
    if (remaining <= 0) {
      window.setTimeout(clearAuthState, 0);
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      clearAuthState();
    }, remaining);

    const handleAuthExpired = () => {
      clearAuthState();
    };

    window.addEventListener('bxmd-auth-expired', handleAuthExpired);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('bxmd-auth-expired', handleAuthExpired);
    };
  }, [user, clearAuthState]);

  const login = async (username, password) => {
    const result = await loginApi({ username, password });
    if (!result.success || !result.user) {
      throw new Error(result.error || 'Đăng nhập thất bại');
    }
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    if (result.token) localStorage.setItem(TOKEN_KEY, result.token);
    setUser(result.user);
    return result.user;
  };

  const value = useMemo(() => ({ user, login, logout }), [user, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải nằm trong AuthProvider');
  }
  return ctx;
}
