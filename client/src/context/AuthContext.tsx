import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';

export interface AuthUser { id: string; name: string; email?: string; accessToken: string }
interface AuthCtx {
  user: AuthUser | null; isLoading: boolean; isAuthenticated: boolean;
  login: () => Promise<void>;
  loginWithToken: (id: string, name: string, token: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx | null>(null);
const STORAGE_KEY = 'meta_dash_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,      setUser]    = useState<AuthUser | null>(null);
  const [isLoading, setLoading] = useState(true);

  const applyHeaders = (u: AuthUser) => {
    apiClient.defaults.headers['access_token'] = u.accessToken;
    apiClient.defaults.headers['user_id']      = u.id;
  };

  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) { const u = JSON.parse(stored) as AuthUser; setUser(u); applyHeaders(u); }
    } catch { localStorage.removeItem(STORAGE_KEY); }
    finally   { setLoading(false); }
  }, []);

  // Handle OAuth redirect params (?auth_success=true&...)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('auth_success') === 'true') {
      const id = p.get('user_id')!, name = p.get('user_name')!, token = p.get('access_token')!;
      if (id && name && token) loginWithToken(id, name, token);
      window.history.replaceState({}, '', window.location.pathname);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async () => {
    const r = await apiClient.get<{ authUrl: string }>('/auth/facebook/url');
    window.location.href = r.data.authUrl;
  }, []);

  const loginWithToken = useCallback((id: string, name: string, token: string) => {
    const u: AuthUser = { id, name, accessToken: token };
    setUser(u);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    applyHeaders(u);
  }, []);

  const logout = useCallback(async () => {
    if (user) await apiClient.post('/auth/facebook/logout', { user_id: user.id }).catch(() => {});
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    delete apiClient.defaults.headers['access_token'];
    delete apiClient.defaults.headers['user_id'];
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside <AuthProvider>');
  return ctx;
}
