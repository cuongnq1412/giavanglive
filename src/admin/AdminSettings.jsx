import React, { useEffect, useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import {
  DEFAULT_SITE_CONFIG,
  TABLE_LABELS,
  makeDefaultSeoConfig,
  normalizeSiteConfig,
} from '../utils/siteConfig';

const DEFAULT_CFG = DEFAULT_SITE_CONFIG;
const TWO_COL_GRID = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 };
const SITE_CONFIG_SYNC_KEY = 'site_config_updated_at';
const PRICE_HINTS = {
  hite: 'Nhap theo dung so hien tren bang. Chi ap dung cho cac dong co ten chua 999 hoac 99,9.',
  haihong: 'Nhap theo so hien tren bang. So duong de tang, so am de giam.',
  ngoctham: 'Nhap theo so hien tren bang. So duong de tang, so am de giam.',
  minhchau: 'Nhap theo so hien tren bang. So duong de tang, so am de giam.',
  manhhai: 'Nhap theo so hien tren bang. So duong de tang, so am de giam.',
  giabac: 'Nhap theo so hien tren bang. So duong de tang, so am de giam.',
};

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('security');

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1><i className="fas fa-gear me-2"></i>Cai dat</h1>
          <p className="admin-page-sub">Bao mat va cau hinh trang web</p>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab-btn${activeTab === 'security' ? ' active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <i className="fas fa-lock me-2"></i>Bao mat
        </button>
        <button
          className={`admin-tab-btn${activeTab === 'site' ? ' active' : ''}`}
          onClick={() => setActiveTab('site')}
        >
          <i className="fas fa-magnifying-glass-chart me-2"></i>SEO va watermark
        </button>
      </div>

      {activeTab === 'security' && <SecurityTab />}
      {activeTab === 'site' && <SiteConfigTab />}
    </div>
  );
}

export function AdminPriceAdjustmentsPage() {
  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1><i className="fas fa-scale-balanced me-2"></i>Gia cong giam</h1>
          <p className="admin-page-sub">Tang giam gia cho tung bang va ap dung ra trang ngoai</p>
        </div>
      </div>
      <PriceAdjustmentTab />
    </div>
  );
}

function useAdminSiteConfig() {
  const { apiFetch } = useAdminAuth();
  const [cfg, setCfg] = useState(DEFAULT_CFG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    apiFetch('get_site_config')
      .then(data => {
        if (data.success && data.data) {
          setCfg(normalizeSiteConfig(data.data));
        }
      })
      .catch(error => {
        setMsg({ type: 'danger', text: error.message });
      })
      .finally(() => setLoading(false));
  }, [apiFetch]);

  async function saveConfig(nextCfg) {
    setSaving(true);
    setMsg(null);
    try {
      const response = await apiFetch('save_site_config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextCfg),
      });
      setMsg({ type: response.success ? 'success' : 'danger', text: response.message });
      if (response.success) {
        setCfg(normalizeSiteConfig(nextCfg));
        localStorage.setItem(SITE_CONFIG_SYNC_KEY, String(Date.now()));
        window.dispatchEvent(new Event('site-config-updated'));
      }
      return response.success;
    } catch (error) {
      setMsg({ type: 'danger', text: error.message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { cfg, setCfg, loading, saving, msg, setMsg, saveConfig };
}

function SettingsAlert({ msg }) {
  if (!msg) return null;

  return (
    <div className={`admin-alert admin-alert-${msg.type}`} style={{ display: 'flex', alignItems: 'center' }}>
      <i className={`fas ${msg.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} me-2`}></i>
      <span>{msg.text}</span>
      {msg.type === 'success' && (
        <button
          className="admin-btn admin-btn-secondary"
          style={{ marginLeft: 'auto', fontSize: 12, padding: '4px 12px' }}
          onClick={() => window.location.reload()}
        >
          <i className="fas fa-rotate-right me-1"></i>Tai lai de ap dung
        </button>
      )}
    </div>
  );
}

function LoadingConfig() {
  return (
    <div style={{ padding: 48, textAlign: 'center', color: '#9CA3AF' }}>
      <span className="spinner me-2"></span>Dang tai cau hinh...
    </div>
  );
}

function SecurityTab() {
  const { apiFetch, refreshToken } = useAdminAuth();
  const [form, setForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [showPw, setShowPw] = useState({ cur: false, next: false, confirm: false });

  function setField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function validate() {
    if (!form.current_password) return 'Vui long nhap mat khau hien tai';
    if (!form.new_password) return 'Vui long nhap mat khau moi';
    if (form.new_password.length < 6) return 'Mat khau moi phai co it nhat 6 ky tu';
    if (form.new_password !== form.confirm_password) return 'Xac nhan mat khau khong khop';
    if (form.new_password === form.current_password) return 'Mat khau moi phai khac mat khau cu';
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setMsg({ type: 'danger', text: err });
      return;
    }

    setSaving(true);
    setMsg(null);

    try {
      const response = await apiFetch('change_password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: form.current_password,
          new_password: form.new_password,
        }),
      });

      if (response.success) {
        setMsg({ type: 'success', text: response.message });
        setForm({ current_password: '', new_password: '', confirm_password: '' });
        if (response.token) refreshToken(response.token);
      } else {
        setMsg({ type: 'danger', text: response.message });
      }
    } catch (error) {
      setMsg({ type: 'danger', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  function PasswordInput({ label, fieldKey, showKey, placeholder }) {
    return (
      <div className="admin-form-group">
        <label>{label}</label>
        <div className="admin-input-pw">
          <input
            className="admin-input"
            type={showPw[showKey] ? 'text' : 'password'}
            value={form[fieldKey]}
            onChange={e => setField(fieldKey, e.target.value)}
            placeholder={placeholder}
            autoComplete="new-password"
          />
          <button
            type="button"
            className="admin-pw-toggle"
            tabIndex={-1}
            onClick={() => setShowPw(state => ({ ...state, [showKey]: !state[showKey] }))}
          >
            <i className={`fas ${showPw[showKey] ? 'fa-eye-slash' : 'fa-eye'}`}></i>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {msg && (
        <div className={`admin-alert admin-alert-${msg.type}`}>
          <i className={`fas ${msg.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} me-2`}></i>
          {msg.text}
        </div>
      )}

      <div className="admin-settings-grid">
        <div className="admin-card">
          <div className="admin-card-header">
            <i className="fas fa-lock me-2"></i>Doi mat khau dang nhap
          </div>
          <div className="admin-card-body">
            <form onSubmit={handleSubmit} autoComplete="off">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <PasswordInput label="Mat khau hien tai" fieldKey="current_password" showKey="cur" placeholder="Nhap mat khau hien tai..." />
                <PasswordInput label="Mat khau moi" fieldKey="new_password" showKey="next" placeholder="Toi thieu 6 ky tu..." />
                <PasswordInput label="Xac nhan mat khau moi" fieldKey="confirm_password" showKey="confirm" placeholder="Nhap lai mat khau moi..." />
                {form.new_password && <PasswordStrength password={form.new_password} />}
              </div>

              <div style={{ marginTop: 24 }}>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                  {saving
                    ? <><span className="spinner me-2"></span>Dang luu...</>
                    : <><i className="fas fa-key me-2"></i>Doi mat khau</>}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <i className="fas fa-circle-info me-2"></i>Luu y bao mat
          </div>
          <div className="admin-card-body">
            <ul className="admin-info-list">
              <li><i className="fas fa-check text-success me-2"></i>Mat khau phai co it nhat 6 ky tu</li>
              <li><i className="fas fa-check text-success me-2"></i>Nen dung ket hop chu hoa, chu thuong va so</li>
              <li><i className="fas fa-check text-success me-2"></i>Khong dung thong tin ca nhan de doan</li>
              <li><i className="fas fa-check text-success me-2"></i>Khong chia se mat khau voi nguoi khac</li>
              <li><i className="fas fa-info-circle text-info me-2"></i>Sau khi doi, phien dang nhap hien tai van con hieu luc</li>
            </ul>
            <div className="admin-info-box mt-4">
              <i className="fas fa-shield-halved me-2"></i>
              Mat khau duoc luu tru an toan trong file cau hinh tren server.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function SiteConfigTab() {
  const { cfg, setCfg, loading, saving, msg, saveConfig } = useAdminSiteConfig();

  if (loading) return <LoadingConfig />;

  function setWmTable(key, field, value) {
    setCfg(current => ({
      ...current,
      watermark: {
        ...current.watermark,
        tables: {
          ...current.watermark.tables,
          [key]: {
            ...current.watermark.tables[key],
            [field]: value,
          },
        },
      },
    }));
  }

  function setSeoField(key, value) {
    setCfg(current => ({
      ...current,
      seo: {
        ...current.seo,
        [key]: value,
      },
    }));
  }

  function applySeoDefaultsFromDomain() {
    const defaults = makeDefaultSeoConfig(cfg.site_domain);
    setCfg(current => ({
      ...current,
      seo: {
        ...current.seo,
        target_url: defaults.target_url,
        image_url: defaults.image_url,
        favicon_url: defaults.favicon_url,
      },
    }));
  }

  return (
    <>
      <SettingsAlert msg={msg} />

      <div className="admin-card" style={{ marginBottom: 20 }}>
        <div className="admin-card-header">
          <i className="fas fa-globe me-2"></i>Thong tin trang web
        </div>
        <div className="admin-card-body">
          <div style={TWO_COL_GRID}>
            <div className="admin-form-group">
              <label>Ten hien thi</label>
              <input
                className="admin-input"
                value={cfg.site_name}
                onChange={e => setCfg(current => ({ ...current, site_name: e.target.value }))}
                placeholder="VD: GiaVangLive.com"
              />
            </div>
            <div className="admin-form-group">
              <label>Ten mien</label>
              <input
                className="admin-input"
                value={cfg.site_domain}
                onChange={e => setCfg(current => ({ ...current, site_domain: e.target.value }))}
                placeholder="VD: giavanglive.com"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card" style={{ marginBottom: 20 }}>
        <div className="admin-card-header">
          <i className="fas fa-magnifying-glass-chart me-2"></i>Cau hinh SEO
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            style={{ marginLeft: 'auto', fontSize: 12, padding: '6px 12px' }}
            onClick={applySeoDefaultsFromDomain}
          >
            <i className="fas fa-wand-magic-sparkles me-1"></i>Lay URL theo domain
          </button>
        </div>
        <div className="admin-card-body">
          <div style={TWO_COL_GRID}>
            <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
              <label>SEO Title</label>
              <input className="admin-input" value={cfg.seo.title} onChange={e => setSeoField('title', e.target.value)} />
            </div>
            <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Description</label>
              <textarea className="admin-input" rows={3} value={cfg.seo.description} onChange={e => setSeoField('description', e.target.value)} />
            </div>
            <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Keywords</label>
              <textarea className="admin-input" rows={2} value={cfg.seo.keywords} onChange={e => setSeoField('keywords', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Canonical / URL dich</label>
              <input className="admin-input" value={cfg.seo.target_url} onChange={e => setSeoField('target_url', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Robots</label>
              <input className="admin-input" value={cfg.seo.robots} onChange={e => setSeoField('robots', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Anh chia se</label>
              <input className="admin-input" value={cfg.seo.image_url} onChange={e => setSeoField('image_url', e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Favicon URL</label>
              <input className="admin-input" value={cfg.seo.favicon_url} onChange={e => setSeoField('favicon_url', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <i className="fas fa-water me-2"></i>Watermark bang gia
          <label className="admin-toggle" style={{ marginLeft: 'auto' }}>
            <input
              type="checkbox"
              checked={cfg.watermark.enabled}
              onChange={e => setCfg(current => ({
                ...current,
                watermark: { ...current.watermark, enabled: e.target.checked },
              }))}
            />
            <span className="admin-toggle-track"></span>
            <span style={{ fontSize: 13, color: '#374151', marginLeft: 6 }}>
              {cfg.watermark.enabled ? 'Bat tat ca' : 'Tat tat ca'}
            </span>
          </label>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-group" style={{ marginBottom: 24 }}>
            <label>Do mo: <strong style={{ color: '#2563EB' }}>{Math.round(cfg.watermark.opacity * 100)}%</strong></label>
            <input
              type="range"
              min="0.01"
              max="0.25"
              step="0.01"
              value={cfg.watermark.opacity}
              onChange={e => setCfg(current => ({
                ...current,
                watermark: { ...current.watermark, opacity: parseFloat(e.target.value) },
              }))}
              style={{ width: '100%', accentColor: '#2563EB', marginTop: 6 }}
            />
          </div>

          <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 10, display: 'block' }}>
            Text watermark tung bang
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.entries(TABLE_LABELS).map(([key, label]) => {
              const table = cfg.watermark.tables[key] || { enabled: true, text: '' };
              const disabled = !cfg.watermark.enabled || !table.enabled;

              return (
                <div key={key} className="admin-wm-row">
                  <label className="admin-toggle" style={{ flexShrink: 0 }}>
                    <input
                      type="checkbox"
                      checked={table.enabled}
                      disabled={!cfg.watermark.enabled}
                      onChange={e => setWmTable(key, 'enabled', e.target.checked)}
                    />
                    <span className="admin-toggle-track"></span>
                  </label>
                  <span className="admin-wm-label">{label}</span>
                  <div style={{ flex: 1 }}>
                    <input
                      className="admin-input"
                      value={table.text}
                      disabled={disabled}
                      onChange={e => setWmTable(key, 'text', e.target.value)}
                      placeholder={disabled ? '-' : (cfg.site_domain || 'giavanglive.com')}
                      style={disabled ? { opacity: 0.5 } : {}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ padding: '16px 22px', borderTop: '1px solid #F1F5F9' }}>
          <button className="admin-btn admin-btn-primary" onClick={() => saveConfig(cfg)} disabled={saving}>
            {saving ? <><span className="spinner me-2"></span>Dang luu...</> : <><i className="fas fa-save me-2"></i>Luu cai dat</>}
          </button>
        </div>
      </div>
    </>
  );
}

function PriceAdjustmentTab() {
  const { cfg, setCfg, loading, saving, msg, saveConfig } = useAdminSiteConfig();

  if (loading) return <LoadingConfig />;

  function setPriceAdjustment(key, field, value) {
    setCfg(current => ({
      ...current,
      price_adjustments: {
        ...current.price_adjustments,
        [key]: {
          ...current.price_adjustments[key],
          [field]: field === 'enabled' ? !!value : Number(value || 0),
        },
      },
    }));
  }

  return (
    <>
      <SettingsAlert msg={msg} />

      <div className="admin-card">
        <div className="admin-card-header">
          <i className="fas fa-scale-balanced me-2"></i>Cong / giam gia tung bang
        </div>
        <div className="admin-card-body">
          <div className="admin-info-box" style={{ marginBottom: 18 }}>
            <i className="fas fa-circle-info me-2"></i>
            Cac o ben duoi nhap theo dung con so dang hien tren bang gia. Nhap so duong de tang, nhap so am de giam.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Object.entries(TABLE_LABELS).map(([key, label]) => {
              const item = cfg.price_adjustments[key] || { enabled: false, buy_delta: 0, sell_delta: 0 };
              const disabled = !item.enabled;

              return (
                <div key={key} className="admin-wm-row" style={{ alignItems: 'flex-start' }}>
                  <label className="admin-toggle" style={{ flexShrink: 0, marginTop: 11 }}>
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={e => setPriceAdjustment(key, 'enabled', e.target.checked)}
                    />
                    <span className="admin-toggle-track"></span>
                  </label>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
                      <div style={{ minWidth: 240, flex: '1 1 240px' }}>
                        <div className="admin-wm-label" style={{ minWidth: 0 }}>{label}</div>
                        <div className="admin-hint" style={{ marginTop: 6 }}>
                          {PRICE_HINTS[key] || PRICE_HINTS.haihong}
                        </div>
                      </div>
                      <div className="admin-form-group" style={{ minWidth: 180, flex: '1 1 180px' }}>
                        <label>Tang / giam gia mua</label>
                        <input
                          className="admin-input"
                          type="number"
                          step="1"
                          disabled={disabled}
                          value={item.buy_delta}
                          onChange={e => setPriceAdjustment(key, 'buy_delta', e.target.value)}
                          style={disabled ? { opacity: 0.5 } : {}}
                        />
                      </div>
                      <div className="admin-form-group" style={{ minWidth: 180, flex: '1 1 180px' }}>
                        <label>Tang / giam gia ban</label>
                        <input
                          className="admin-input"
                          type="number"
                          step="1"
                          disabled={disabled}
                          value={item.sell_delta}
                          onChange={e => setPriceAdjustment(key, 'sell_delta', e.target.value)}
                          style={disabled ? { opacity: 0.5 } : {}}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ padding: '16px 22px', borderTop: '1px solid #F1F5F9' }}>
          <button className="admin-btn admin-btn-primary" onClick={() => saveConfig(cfg)} disabled={saving}>
            {saving ? <><span className="spinner me-2"></span>Dang luu...</> : <><i className="fas fa-save me-2"></i>Luu gia cong giam</>}
          </button>
        </div>
      </div>
    </>
  );
}

function PasswordStrength({ password }) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Rat yeu', color: '#EF4444' },
    { label: 'Yeu', color: '#F97316' },
    { label: 'Trung binh', color: '#EAB308' },
    { label: 'Manh', color: '#22C55E' },
    { label: 'Rat manh', color: '#059669' },
  ];
  const level = levels[Math.min(score, 4)];

  return (
    <div>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {levels.map((_, index) => (
          <div
            key={index}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: index < score ? level.color : '#E2E8F0',
              transition: 'background .3s',
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: 12, color: level.color, fontWeight: 600 }}>{level.label}</span>
    </div>
  );
}
