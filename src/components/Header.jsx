import React from 'react';
import { useSiteConfig } from '../SiteConfigContext';

export default function Header() {
  const cfg = useSiteConfig();
  const fullName = cfg?.site_name || 'GiaVangLive.com';
  const dotIdx = fullName.lastIndexOf('.');
  const namePart = dotIdx > 0 ? fullName.slice(0, dotIdx) : fullName;
  const dotPart  = dotIdx > 0 ? fullName.slice(dotIdx)   : '';

  return (
    <header className="site-header">
      <div className="container">
        <div className="header-inner">
          <div className="header-brand">
            <div className="brand-icon">
              <i className="fas fa-coins"></i>
            </div>
            <div>
              <div className="brand-name">
                {namePart}<span style={{ color: '#2563EB' }}>{dotPart}</span>
              </div>
              <div className="brand-tagline">Cập nhật giá vàng &amp; bạc trực tiếp</div>
            </div>
          </div>
          <div className="live-badge">
            <span className="live-dot"></span>
            LIVE
          </div>
        </div>
      </div>
    </header>
  );
}
