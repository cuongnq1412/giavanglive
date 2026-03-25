import React, { useEffect, useState, useRef } from 'react';
import { useAdminAuth } from './AdminAuthContext';

const EMPTY_POPUP = {
  id: '',
  enabled: true,
  popup_mode: 'image',
  image: '',
  text_content: '',
  text_subtitle: 'Nhấn X để đóng',
  text_bg_color: '#ffffff',
  text_color: '#000000',
  text_icon: 'fa-heart',
  text_icon_color: '#ff6b6b',
  link: '',
  delay_seconds: 0,
  overlay_opacity: 0.7,
  redirect_on_close: false,
  redirect_on_click: true,
  redirect_on_overlay: false,
  cookie_hours: 1,
};

function PopupCard({ popup, index, onChange, onRemove, onUpload }) {
  const fileRef = useRef();

  function set(key, val) { onChange(index, { ...popup, [key]: val }); }

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const filename = await onUpload(file);
    if (filename) set('image', filename);
  }

  return (
    <div className="admin-popup-card">
      <div className="admin-popup-card-header">
        <div className="admin-popup-card-title">
          <span className="admin-popup-number">#{index + 1}</span>
          <span>{popup.id ? popup.id : 'Popup mới'}</span>
          <label className="admin-toggle">
            <input type="checkbox" checked={popup.enabled} onChange={e => set('enabled', e.target.checked)} />
            <span className="admin-toggle-track"></span>
            <span className="ms-2 small">{popup.enabled ? 'Đang bật' : 'Tắt'}</span>
          </label>
        </div>
        <button className="admin-btn admin-btn-danger-sm" onClick={() => onRemove(index)}>
          <i className="fas fa-trash"></i>
        </button>
      </div>

      <div className="admin-popup-body">
        {/* Mode */}
        <div className="admin-form-row">
          <div className="admin-form-group">
            <label>Kiểu hiển thị</label>
            <select className="admin-select" value={popup.popup_mode} onChange={e => set('popup_mode', e.target.value)}>
              <option value="image">🖼️ Ảnh quảng cáo</option>
              <option value="text">💬 Thông báo văn bản</option>
            </select>
          </div>
        </div>

        {/* Image mode */}
        {popup.popup_mode === 'image' && (
          <div className="admin-form-group">
            <label>Hình ảnh</label>
            <div className="admin-upload-area" onClick={() => fileRef.current?.click()}>
              {popup.image ? (
                <>
                  <img src={`/uploads/${popup.image}`} alt="preview" className="admin-upload-preview" />
                  <div className="admin-upload-change">Nhấn để đổi ảnh</div>
                </>
              ) : (
                <div className="admin-upload-placeholder">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Nhấn để tải ảnh lên</span>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
            </div>
          </div>
        )}

        {/* Text mode */}
        {popup.popup_mode === 'text' && (
          <>
            <div className="admin-form-group">
              <label>Thông báo chính</label>
              <textarea className="admin-input" rows={2} value={popup.text_content}
                onChange={e => set('text_content', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Văn bản phụ</label>
              <input className="admin-input" value={popup.text_subtitle}
                onChange={e => set('text_subtitle', e.target.value)} />
            </div>
            <div className="admin-form-row admin-cols-4">
              <div className="admin-form-group">
                <label>Màu nền</label>
                <input type="color" className="admin-color" value={popup.text_bg_color}
                  onChange={e => set('text_bg_color', e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Màu chữ</label>
                <input type="color" className="admin-color" value={popup.text_color}
                  onChange={e => set('text_color', e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Icon FA</label>
                <input className="admin-input" value={popup.text_icon}
                  onChange={e => set('text_icon', e.target.value)} placeholder="fa-heart" />
              </div>
              <div className="admin-form-group">
                <label>Màu icon</label>
                <input type="color" className="admin-color" value={popup.text_icon_color}
                  onChange={e => set('text_icon_color', e.target.value)} />
              </div>
            </div>
          </>
        )}

        {/* Settings */}
        <div className="admin-form-row admin-cols-3 admin-divider-top">
          <div className="admin-form-group">
            <label>Link chuyển hướng</label>
            <input className="admin-input" type="url" placeholder="https://..." value={popup.link}
              onChange={e => set('link', e.target.value)} />
          </div>
          <div className="admin-form-group">
            <label>Delay (giây)</label>
            <input className="admin-input" type="number" min="0" value={popup.delay_seconds}
              onChange={e => set('delay_seconds', +e.target.value)} />
          </div>
          <div className="admin-form-group">
            <label>Cookie (giờ)</label>
            <input className="admin-input" type="number" step="0.1" min="0" value={popup.cookie_hours}
              onChange={e => set('cookie_hours', +e.target.value)} />
          </div>
        </div>

        <div className="admin-form-row admin-cols-4 admin-checkboxes">
          <div className="admin-form-group">
            <label>Độ mờ nền</label>
            <input className="admin-input" type="number" step="0.05" min="0" max="1" value={popup.overlay_opacity}
              onChange={e => set('overlay_opacity', +e.target.value)} />
          </div>
          <label className="admin-checkbox">
            <input type="checkbox" checked={popup.redirect_on_click}
              onChange={e => set('redirect_on_click', e.target.checked)} />
            <span>Redirect khi click</span>
          </label>
          <label className="admin-checkbox">
            <input type="checkbox" checked={popup.redirect_on_close}
              onChange={e => set('redirect_on_close', e.target.checked)} />
            <span>Redirect khi đóng</span>
          </label>
          <label className="admin-checkbox">
            <input type="checkbox" checked={popup.redirect_on_overlay}
              onChange={e => set('redirect_on_overlay', e.target.checked)} />
            <span>Redirect khi click nền</span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default function AdminPopups() {
  const { apiFetch, token } = useAdminAuth();
  const [popups, setPopups] = useState([]);
  const [intervalSec, setIntervalSec] = useState(5);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    apiFetch('get_popups').then(r => {
      if (r.success) {
        setPopups(r.data.popups || []);
        setIntervalSec(r.data.interval_seconds || 5);
      }
    }).catch(() => {});
  }, [apiFetch]);

  function addPopup() {
    setPopups(prev => [...prev, { ...EMPTY_POPUP, id: 'pop_' + Date.now() }]);
  }

  function removePopup(i) {
    if (!confirm('Xóa popup này?')) return;
    setPopups(prev => prev.filter((_, idx) => idx !== i));
  }

  function updatePopup(i, updated) {
    setPopups(prev => prev.map((p, idx) => idx === i ? updated : p));
  }

  async function uploadImage(file) {
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch('/api/admin_api.php?action=upload_image', {
      method: 'POST',
      headers: { 'X-Admin-Token': token },
      body: fd,
    });
    const data = await res.json();
    if (data.success) return data.filename;
    alert('Upload thất bại: ' + data.message);
    return null;
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const r = await apiFetch('save_popups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ popups, interval_seconds: intervalSec }),
      });
      setMsg({ type: r.success ? 'success' : 'danger', text: r.message });
    } catch(e) {
      setMsg({ type: 'danger', text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1><i className="fas fa-bullhorn me-2"></i>Popup Quảng Cáo</h1>
          <p className="admin-page-sub">Quản lý popup hiển thị trên trang chủ</p>
        </div>
        <button className="admin-btn admin-btn-primary" onClick={addPopup}>
          <i className="fas fa-plus me-2"></i>Thêm Popup mới
        </button>
      </div>

      {msg && (
        <div className={`admin-alert admin-alert-${msg.type}`}>
          <i className={`fas ${msg.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} me-2`}></i>
          {msg.text}
        </div>
      )}

      {/* Global settings */}
      <div className="admin-card mb-4">
        <div className="admin-card-header">
          <i className="fas fa-cog me-2"></i>Cấu hình chung
        </div>
        <div className="admin-card-body">
          <div className="admin-form-group" style={{ maxWidth: 300 }}>
            <label>Khoảng cách giữa các popup (giây)</label>
            <input className="admin-input" type="number" min="1" max="60" value={intervalSec}
              onChange={e => setIntervalSec(+e.target.value)} />
            <span className="admin-hint">Thời gian nghỉ trước khi hiện popup tiếp theo</span>
          </div>
        </div>
      </div>

      {/* Popup cards */}
      <div className="admin-popup-list">
        {popups.length === 0 ? (
          <div className="admin-empty-state">
            <i className="fas fa-bullhorn"></i>
            <p>Chưa có popup nào. Nhấn "Thêm Popup mới" để bắt đầu.</p>
          </div>
        ) : popups.map((p, i) => (
          <PopupCard
            key={p.id || i}
            popup={p}
            index={i}
            onChange={updatePopup}
            onRemove={removePopup}
            onUpload={uploadImage}
          />
        ))}
      </div>

      {/* Sticky save bar */}
      <div className="admin-save-bar">
        <span className="text-muted small">{popups.length} popup(s)</span>
        <button className="admin-btn admin-btn-success" onClick={save} disabled={saving}>
          {saving
            ? <><span className="spinner me-2"></span>Đang lưu...</>
            : <><i className="fas fa-save me-2"></i>Lưu tất cả</>}
        </button>
      </div>
    </div>
  );
}
