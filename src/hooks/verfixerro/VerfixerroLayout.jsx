import React from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAdmin2Auth } from './VerfixerroAuthContext';

export default function Admin2Layout() {
  const { logout } = useAdmin2Auth();
  const navigate = useNavigate();

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Top bar */}
      <div style={{
        background: 'linear-gradient(135deg,#1e3a5f,#162032)',
        border: '1px solid #334155',
        padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <i className="fas fa-code-branch" style={{ color: '#fff', fontSize: 16 }}></i>
          </div>
          <div>
            <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>Ver Lỗi + API</div>
            <div style={{ color: '#64748b', fontSize: 11 }}>Traffic Splitter Panel</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="/" target="_blank" rel="noreferrer" style={{
            padding: '6px 14px', borderRadius: 8, border: '1px solid #475569',
            color: '#94a3b8', fontSize: 12, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <i className="fas fa-eye"></i> Trang chủ
          </a>
          <button onClick={() => { logout(); navigate('/apifixerro'); }} style={{
            padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(239,68,68,.4)',
            background: 'none', color: '#fca5a5', fontSize: 12, cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <i className="fas fa-sign-out-alt"></i> Đăng xuất
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 20px' }}>
        <Outlet />
      </div>
    </div>
  );
}
