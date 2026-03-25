import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const API = '/api/admin_api.php';

export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isLoggedIn = !!token;

  const login = useCallback(async (password) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('admin_token', data.token);
        setToken(data.token);
        return true;
      } else {
        setError(data.message || 'Sai mật khẩu');
        return false;
      }
    } catch {
      setError('Lỗi kết nối server');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('admin_token');
    setToken(null);
  }, []);

  const refreshToken = useCallback((newToken) => {
    localStorage.setItem('admin_token', newToken);
    setToken(newToken);
  }, []);

  // Authenticated fetch helper
  const apiFetch = useCallback(async (action, options = {}) => {
    const url = `${API}?action=${action}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        'X-Admin-Token': token || '',
      },
    });
    if (res.status === 401) { logout(); throw new Error('Session hết hạn'); }
    return res.json();
  }, [token, logout]);

  return (
    <AuthContext.Provider value={{ isLoggedIn, token, login, logout, apiFetch, refreshToken, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AuthContext);
}
