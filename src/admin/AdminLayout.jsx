import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';

export default function AdminLayout() {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin');
  }

  const navItems = [
    { to: '/admin/dashboard', icon: 'fa-gauge', label: 'Dashboard' },
    { to: '/admin/popups', icon: 'fa-bullhorn', label: 'Popup quang cao' },
    { to: '/admin/routes', icon: 'fa-route', label: 'URL Routes' },
    { to: '/admin/pricing', icon: 'fa-scale-balanced', label: 'Gia cong giam' },
    { to: '/admin/settings', icon: 'fa-gear', label: 'Cai dat' },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <i className="fas fa-coins"></i>
          </div>
          <div>
            <div className="admin-brand-name">GiaVangLive</div>
            <div className="admin-brand-sub">Admin Panel</div>
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-item${isActive ? ' active' : ''}`}
            >
              <i className={`fas ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" className="admin-nav-item" rel="noreferrer">
            <i className="fas fa-eye"></i>
            <span>Xem trang chu</span>
          </a>
          <button className="admin-nav-item admin-logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            <span>Dang xuat</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
