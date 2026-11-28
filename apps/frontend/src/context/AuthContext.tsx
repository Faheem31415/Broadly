import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ApiRequestError, apiRequest, registerAccessTokenRefresher } from '../services/api';
import { AuthContext, type User } from './authContext';

interface AuthResponse {
  success: true;
  message: string;
  data: { user: User; accessToken: string; refreshToken?: string };
}

function getTokenExpiry(token: string): number | undefined {
  try {
    const payload = token.split('.')[1];
    if (!payload) return undefined;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
    const expiry = (JSON.parse(decoded) as { exp?: unknown }).exp;
    return typeof expiry === 'number' ? expiry * 1000 : undefined;
  } catch {
    return undefined;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshInFlight = useRef<Promise<string> | null>(null);

  const refreshSession = useCallback(() => {
    if (refreshInFlight.current) return refreshInFlight.current;

    const storedRefreshToken = localStorage.getItem('boardly_refresh_token');
    const headers: Record<string, string> = {};
    if (storedRefreshToken) {
      headers['x-refresh-token'] = storedRefreshToken;
    }

    const request = apiRequest<AuthResponse>('/auth/refresh', { method: 'POST', headers })
      .then((result) => {
        setUser(result.data.user);
        setAccessToken(result.data.accessToken);
        if (result.data.refreshToken) {
          localStorage.setItem('boardly_refresh_token', result.data.refreshToken);
        }
        return result.data.accessToken;
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError && error.status === 401) {
          setUser(null);
          setAccessToken(null);
          localStorage.removeItem('boardly_refresh_token');
        }
        throw error;
      })
      .finally(() => {
        if (refreshInFlight.current === request) refreshInFlight.current = null;
      });

    refreshInFlight.current = request;
    return request;
  }, []);

  useEffect(() => registerAccessTokenRefresher(refreshSession), [refreshSession]);

  useEffect(() => {
    let active = true;
    refreshSession()
      .catch((error: unknown) => {
        if (!(error instanceof ApiRequestError && error.status === 401)) {
          console.error('Unable to restore the session', error);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshSession]);

  useEffect(() => {
    if (!accessToken) return;
    const expiresAt = getTokenExpiry(accessToken);
    if (!expiresAt) return;

    let retryTimer: number | undefined;
    let retries = 0;
    const refreshBeforeExpiry = () => {
      void refreshSession().catch((error: unknown) => {
        if (error instanceof ApiRequestError && error.status === 401) return;
        console.error('Unable to refresh the access token', error);
        if (retries < 3) {
          retries += 1;
          retryTimer = window.setTimeout(refreshBeforeExpiry, 15_000);
        }
      });
    };

    const timer = window.setTimeout(refreshBeforeExpiry, Math.max(0, expiresAt - Date.now() - 60_000));
    return () => {
      window.clearTimeout(timer);
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    };
  }, [accessToken, refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(result.data.user);
    setAccessToken(result.data.accessToken);
    if (result.data.refreshToken) {
      localStorage.setItem('boardly_refresh_token', result.data.refreshToken);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const result = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setUser(result.data.user);
    setAccessToken(result.data.accessToken);
    if (result.data.refreshToken) {
      localStorage.setItem('boardly_refresh_token', result.data.refreshToken);
    }
  }, []);

  const logout = useCallback(async () => {
    const storedRefreshToken = localStorage.getItem('boardly_refresh_token');
    const headers: Record<string, string> = {};
    if (storedRefreshToken) {
      headers['x-refresh-token'] = storedRefreshToken;
    }
    await apiRequest<{ success: true }>('/auth/logout', { method: 'POST', headers }, accessToken ?? undefined);
    localStorage.removeItem('boardly_refresh_token');
    setUser(null);
    setAccessToken(null);
  }, [accessToken]);

  const value = useMemo(
    () => ({ user, accessToken, loading, login, register, logout }),
    [user, accessToken, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
