import React, { useEffect, useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { apiFetch } = useAdminAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch('get_stats').then(r => r.success && setStats(r.data)).catch(() => {});
  }, [apiFetch]);

  const cards = [
    {
      label: 'Popup đang cấu hình',
      value: stats?.popups ?? '—',
      icon: 'fa-bullhorn',
      color: '#2563EB',
      bg: '#DBEAFE',
      link: '/admin/popups',
    },
    {
      label: 'Tổng URL Routes',
      value: stats?.routes ?? '—',
      icon: 'fa-route',
      color: '#7C3AED',
      bg: '#EDE9FE',
      link: '/admin/routes',
    },
    {
      label: 'Routes đang bật',
      value: stats?.activeRoutes ?? '—',
      icon: 'fa-check-circle',
      color: '#059669',
      bg: '#D1FAE5',
      link: '/admin/routes',
    },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1><i className="fas fa-gauge me-2"></i>Dashboard</h1>
        <p className="admin-page-sub">Tổng quan hệ thống GiaVangLive</p>
      </div>

      <div className="admin-stats-grid">
        {cards.map((c, i) => (
          <Link key={i} to={c.link} className="admin-stat-card" style={{ '--card-color': c.color, '--card-bg': c.bg }}>
            <div className="admin-stat-icon">
              <i className={`fas ${c.icon}`}></i>
            </div>
            <div className="admin-stat-body">
              <div className="admin-stat-value">{c.value}</div>
              <div className="admin-stat-label">{c.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="admin-quick-links">
        <h3><i className="fas fa-bolt me-2"></i>Truy cập nhanh</h3>
        <div className="admin-quick-grid">
          <Link to="/admin/popups" className="admin-quick-btn">
            <i className="fas fa-plus-circle"></i>
            <span>Thêm Popup mới</span>
          </Link>
          <Link to="/admin/routes" className="admin-quick-btn">
            <i className="fas fa-link"></i>
            <span>Thêm URL Route</span>
          </Link>
          <a href="/" target="_blank" className="admin-quick-btn" rel="noreferrer">
            <i className="fas fa-eye"></i>
            <span>Xem trang chủ</span>
          </a>
          <a href="/api/get_gold_price_v2.php" target="_blank" className="admin-quick-btn" rel="noreferrer">
            <i className="fas fa-database"></i>
            <span>Kiểm tra API</span>
          </a>
        </div>
      </div>
    </div>
  );
}
