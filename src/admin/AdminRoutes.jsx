import React, { useEffect, useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';

const EMPTY = { slug: '', target_url: '', description: '' };

export default function AdminRoutes() {
  const { apiFetch } = useAdminAuth();
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    apiFetch('get_routes').then(r => r.success && setRoutes(r.data)).catch(() => {});
  }, [apiFetch]);

  function setField(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function startEdit(route) {
    setEditId(route.id);
    setForm({ slug: route.slug, target_url: route.target_url, description: route.description || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() { setEditId(null); setForm(EMPTY); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const action = editId ? 'edit_route' : 'add_route';
      const body = editId ? { ...form, id: editId } : form;
      const r = await apiFetch(action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (r.success) {
        setRoutes(r.data);
        setMsg({ type: 'success', text: r.message });
        cancelEdit();
      } else {
        setMsg({ type: 'danger', text: r.message });
      }
    } catch(e) {
      setMsg({ type: 'danger', text: e.message });
    } finally {
      setSaving(false);
    }
  }

  async function toggle(id) {
    const r = await apiFetch('toggle_route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (r.success) setRoutes(r.data);
  }

  async function deleteRoute(id) {
    if (!confirm('Xóa route này?')) return;
    const r = await apiFetch('delete_route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (r.success) { setRoutes(r.data); setMsg({ type: 'success', text: 'Đã xóa route!' }); }
  }

  const host = window.location.origin;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1><i className="fas fa-route me-2"></i>URL Routes</h1>
          <p className="admin-page-sub">Quản lý chuyển hướng URL</p>
        </div>
      </div>

      {msg && (
        <div className={`admin-alert admin-alert-${msg.type}`}>
          <i className={`fas ${msg.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} me-2`}></i>
          {msg.text}
        </div>
      )}

      {/* Form */}
      <div className="admin-card mb-4">
        <div className="admin-card-header">
          <i className={`fas ${editId ? 'fa-edit' : 'fa-plus-circle'} me-2`}></i>
          {editId ? 'Sửa Route' : 'Thêm Route mới'}
        </div>
        <div className="admin-card-body">
          <form onSubmit={submit}>
            <div className="admin-form-row admin-cols-3">
              <div className="admin-form-group">
                <label>Slug (đường dẫn)</label>
                <div className="admin-input-prefix">
                  <span>{host}/</span>
                  <input className="admin-input" value={form.slug}
                    onChange={e => setField('slug', e.target.value)}
                    placeholder="gia-vang-hom-nay" required />
                </div>
              </div>
              <div className="admin-form-group">
                <label>URL đích</label>
                <input className="admin-input" type="url" value={form.target_url}
                  onChange={e => setField('target_url', e.target.value)}
                  placeholder="https://..." required />
              </div>
              <div className="admin-form-group">
                <label>Mô tả (tùy chọn)</label>
                <input className="admin-input" value={form.description}
                  onChange={e => setField('description', e.target.value)}
                  placeholder="Ghi chú..." />
              </div>
            </div>
            <div className="d-flex gap-2 mt-2">
              <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                {saving
                  ? <><span className="spinner me-2"></span>Đang lưu...</>
                  : <><i className={`fas ${editId ? 'fa-save' : 'fa-plus'} me-2`}></i>{editId ? 'Cập nhật' : 'Thêm Route'}</>}
              </button>
              {editId && (
                <button type="button" className="admin-btn admin-btn-secondary" onClick={cancelEdit}>
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Routes table */}
      <div className="admin-card">
        <div className="admin-card-header">
          <i className="fas fa-list me-2"></i>Danh sách Routes ({routes.length})
        </div>
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Slug</th>
                <th>URL đích</th>
                <th>Mô tả</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {routes.length === 0 ? (
                <tr><td colSpan={6} className="admin-table-empty">Chưa có route nào</td></tr>
              ) : routes.map(r => (
                <tr key={r.id}>
                  <td>
                    <a href={`/${r.slug}`} target="_blank" rel="noreferrer" className="admin-route-slug">
                      /{r.slug}
                    </a>
                  </td>
                  <td className="admin-route-url" title={r.target_url}>{r.target_url}</td>
                  <td className="admin-route-desc">{r.description || '—'}</td>
                  <td>
                    <button
                      className={`admin-badge ${r.active ? 'admin-badge-success' : 'admin-badge-muted'}`}
                      onClick={() => toggle(r.id)}
                      title="Nhấn để bật/tắt"
                    >
                      {r.active ? '● Bật' : '○ Tắt'}
                    </button>
                  </td>
                  <td className="admin-route-date">{r.created_at?.split(' ')[0] || '—'}</td>
                  <td>
                    <div className="admin-action-btns">
                      <button className="admin-btn-icon admin-btn-edit" onClick={() => startEdit(r)} title="Sửa">
                        <i className="fas fa-edit"></i>
                      </button>
                      <button className="admin-btn-icon admin-btn-delete" onClick={() => deleteRoute(r.id)} title="Xóa">
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
