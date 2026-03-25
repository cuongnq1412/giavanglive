import React, { useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const { login, loading, error } = useAdminAuth();
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await login(password);
    if (ok) navigate('/admin/dashboard');
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-login-icon">
            <i className="fas fa-coins"></i>
          </div>
          <h2>GiaVangLive Admin</h2>
          <p>Đăng nhập để quản lý hệ thống</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          {error && (
            <div className="admin-alert admin-alert-danger">
              <i className="fas fa-exclamation-circle me-2"></i>{error}
            </div>
          )}
          <div className="admin-form-group">
            <label>Mật khẩu</label>
            <div className="admin-input-icon">
              <i className="fas fa-lock"></i>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu admin..."
                autoFocus
                required
              />
            </div>
          </div>
          <button type="submit" className="admin-btn admin-btn-primary w-100" disabled={loading}>
            {loading
              ? <><span className="spinner me-2"></span>Đang đăng nhập...</>
              : <><i className="fas fa-sign-in-alt me-2"></i>Đăng nhập</>}
          </button>
        </form>

        <div className="admin-login-back">
          <a href="/" className="admin-link">
            <i className="fas fa-arrow-left me-1"></i> Về trang chủ
          </a>
        </div>
      </div>
    </div>
  );
}
