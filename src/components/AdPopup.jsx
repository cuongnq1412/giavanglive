import React, { useEffect, useRef, useState } from 'react';
import { getCookie, setCookie } from '../utils/format';

// Nhận định thiết bị thật dùng nhiều tín hiệu kết hợp
// DevTools có thể fake: userAgent, screen.width, outerWidth, innerWidth, maxTouchPoints
// DevTools KHÔNG THỂ fake: navigator.deviceMemory (RAM vật lý thật)
//   - Desktop (8GB+ RAM) → deviceMemory = 8
//   - Mobile thật (2-6GB) → deviceMemory = 2, 3, 4, 6
function isMobileDevice() {
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  if (!uaMobile) return false;

  // Nếu RAM >= 8 → chắc chắn là desktop (DevTools không fake được)
  const ram = navigator.deviceMemory; // undefined nếu browser không hỗ trợ
  if (ram !== undefined && ram >= 8) return false;

  // Backup: số nhân CPU >= 16 → desktop cao cấp
  const cores = navigator.hardwareConcurrency || 0;
  if (cores >= 16) return false;

  return true;
}

// Resolve which link to use based on traffic split config (pure client-side)
// Returns { link, type: 'main' | 'alt' }
function resolveLink(popup) {
  const sp = popup.split;
  if (sp && sp.enabled && sp.alt_link) {
    const total  = (sp.main_ratio || 8) + (sp.alt_ratio || 2);
    const useAlt = Math.random() * total >= (sp.main_ratio || 8);
    return { link: useAlt ? sp.alt_link : (popup.link || ''), type: useAlt ? 'alt' : 'main' };
  }
  return { link: popup.link || '', type: 'main' };
}

// Record click hit to backend (fire-and-forget)
function recordHit(popupId, type) {
  if (!popupId) return;
  fetch('/api/traffic_api.php?action=record_hit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ popup_id: popupId, type }),
  }).catch(() => {});
}

export default function AdPopup({ config }) {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(null);
  const queueRef       = useRef([]);
  const indexRef       = useRef(-1);
  const intervalRef    = useRef(5000);
  const initializedRef = useRef(false);  // guard: chỉ khởi động 1 lần
  const timerRef       = useRef(null);   // lưu setTimeout để tránh chồng chéo

  useEffect(() => {
    if (!config) return;
    if (!config.popups || !Array.isArray(config.popups)) return;
    if (initializedRef.current) return; // đã chạy rồi → bỏ qua
    initializedRef.current = true;

    intervalRef.current = (config.interval_seconds || 5) * 1000;

    queueRef.current = config.popups.filter(p => {
      const viewed = getCookie('popup_viewed_' + (p.id || 'default')) === 'true';
      return p.enabled && !viewed;
    });

    indexRef.current = -1;
    if (queueRef.current.length > 0) {
      processNext();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]);

  function processNext() {
    indexRef.current += 1;
    if (indexRef.current < queueRef.current.length) {
      const popup = queueRef.current[indexRef.current];
      const delay = (popup.delay_seconds || 0) * 1000;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCurrent(popup);
        setVisible(true);
      }, delay);
    }
  }

  function handleAction(redirect) {
    if (!current) return;
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    const hours = current.cookie_hours || 1;
    setCookie('popup_viewed_' + current.id, 'true', hours / 24);
    setCookie('popup_viewed', 'true', hours / 24);
    setVisible(false);
    setCurrent(null);

    // Trên máy tính: tắt bẫy (chỉ redirect khi user chủ động click vào popup)
    // Trên mobile: giữ nguyên config
    const isDesktop = !isMobileDevice();
    const configMap = { click: current.redirect_on_click, close: current.redirect_on_close, overlay: current.redirect_on_overlay };
    const shouldRedirect = isDesktop
      ? (redirect === 'click' ? current.redirect_on_click : false)
      : (configMap[redirect] ?? redirect);

    const { link: resolvedLink, type: linkType } = resolveLink(current);
    if (shouldRedirect && resolvedLink) {
      recordHit(current.id, linkType);
      const a = document.createElement('a');
      a.href = resolvedLink;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setTimeout(processNext, intervalRef.current);
  }

  if (!visible || !current) return null;

  const mode = current.popup_mode || 'image';
  const opacity = current.overlay_opacity ?? 0.7;

  return (
    <div
      className="popup-overlay"
      style={{ background: `rgba(15,23,42,${opacity})` }}
      onClick={e => { if (e.target === e.currentTarget) handleAction('overlay'); }}
    >
      <div className="popup-container">
        <button
          className="popup-close"
          onClick={e => { e.stopPropagation(); handleAction('close'); }}
        >
          &times;
        </button>

        {mode === 'text' ? (
          <div
            className="popup-text"
            onClick={() => handleAction('click')}
            style={{ background: current.text_bg_color || '#fff' }}
          >
            <i
              className={`fas ${current.text_icon || 'fa-heart'}`}
              style={{ fontSize: 60, color: current.text_icon_color || '#ff6b6b', display: 'block', marginBottom: 20 }}
            />
            <h3 style={{ color: current.text_color || '#000', fontWeight: 600, marginBottom: 15 }}>
              {current.text_content}
            </h3>
            <p style={{ color: current.text_color || '#000', opacity: 0.7, margin: 0 }}>
              {current.text_subtitle}
            </p>
          </div>
        ) : (
          <img
            className="popup-image"
            src={'/uploads/' + current.image}
            alt="Quảng cáo"
            onClick={() => handleAction('click')}
          />
        )}
      </div>
    </div>
  );
}
