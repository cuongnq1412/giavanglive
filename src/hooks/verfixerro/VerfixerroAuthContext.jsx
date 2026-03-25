import React, { createContext, useContext, useState, useCallback } from 'react';

const Auth2Context = createContext(null);
const API = '/api/traffic_api.php';
const SALT = 'ts_admin2_salt_zerot2';

export function Admin2AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin2_token') || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isLoggedIn = !!token;

  const login = useCallback(async (password) => {
    setLoading(true); setError('');
    try {
      const res = await fetch(`${API}?action=login2`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('admin2_token', data.token);
        setToken(data.token);
        return true;
      } else {
        setError(data.message || 'Sai mật khẩu');
        return false;
      }
    } catch {
      setError('Lỗi kết nối server');
      return false;
    } finally { setLoading(false); }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('admin2_token');
    setToken(null);
  }, []);

  const refreshToken = useCallback((newToken) => {
    localStorage.setItem('admin2_token', newToken);
    setToken(newToken);
  }, []);

  const apiFetch = useCallback(async (action, options = {}) => {
    const res = await fetch(`${API}?action=${action}`, {
      ...options,
      headers: { ...(options.headers || {}), 'X-Admin2-Token': token || '' },
    });
    if (res.status === 401) { logout(); throw new Error('Session hết hạn'); }
    return res.json();
  }, [token, logout]);

  return (
    <Auth2Context.Provider value={{ isLoggedIn, token, login, logout, apiFetch, refreshToken, loading, error }}>
      {children}
    </Auth2Context.Provider>
  );
}

export function useAdmin2Auth() { return useContext(Auth2Context); }
