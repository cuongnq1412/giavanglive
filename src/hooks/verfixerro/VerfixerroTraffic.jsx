import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAdmin2Auth } from './VerfixerroAuthContext';

// ─── Shared style helpers ────────────────────────────────────────────────────
const D = {
  card: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: 12, marginBottom: 20,
  },
  cardHeader: {
    background: '#162032', borderBottom: '1px solid #334155',
    padding: '14px 20px', borderRadius: '12px 12px 0 0',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  cardBody: { padding: '20px' },
  label: { display: 'block', color: '#94a3b8', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' },
  input: {
    width: '100%', background: '#0f172a', border: '1px solid #475569',
    borderRadius: 8, padding: '9px 13px', color: '#e2e8f0', fontSize: 13.5,
    outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  },
  inputReadonly: {
    width: '100%', background: '#1e293b', border: '1px solid #334155',
    borderRadius: 8, padding: '9px 13px', color: '#64748b', fontSize: 13,
    outline: 'none', boxSizing: 'border-box', cursor: 'default',
  },
  btnPrimary: {
    background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', border: 'none', borderRadius: 8,
    padding: '9px 20px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', gap: 6,
  },
  btnOutline: {
    background: 'none', border: '1px solid #475569', borderRadius: 8,
    padding: '7px 14px', color: '#94a3b8', fontSize: 12, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', gap: 6,
  },
  btnDanger: {
    background: 'none', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8,
    padding: '5px 12px', color: '#fca5a5', fontSize: 12, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', gap: 5,
  },
  title: { color: '#f1f5f9', fontWeight: 700, fontSize: 15, margin: 0, display: 'flex', alignItems: 'center', gap: 8 },
  text: { color: '#e2e8f0' },
  muted: { color: '#64748b' },
};

function Alert({ type, text, onDismiss, action }) {
  const colors = {
    success: { bg: 'rgba(34,197,94,.1)', border: 'rgba(34,197,94,.3)', text: '#86efac', icon: 'fa-check-circle' },
    danger:  { bg: 'rgba(239,68,68,.1)', border: 'rgba(239,68,68,.3)', text: '#fca5a5', icon: 'fa-exclamation-circle' },
    info:    { bg: 'rgba(56,189,248,.1)', border: 'rgba(56,189,248,.3)', text: '#7dd3fc', icon: 'fa-info-circle' },
    warning: { bg: 'rgba(234,179,8,.1)',  border: 'rgba(234,179,8,.3)',  text: '#fde047', icon: 'fa-exclamation-triangle' },
  };
  const c = colors[type] || colors.info;
  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10,
      padding: '12px 16px', color: c.text, fontSize: 13.5, marginBottom: 20,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <i className={`fas ${c.icon}`}></i>
      <span style={{ flex: 1 }}>{text}</span>
      {action}
      {onDismiss && <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: c.text, cursor: 'pointer', fontSize: 14, padding: 0 }}><i className="fas fa-times"></i></button>}
    </div>
  );
}

function Toggle({ checked, onChange, disabled, label, size = 'md' }) {
  const w = size === 'lg' ? 46 : 36, h = size === 'lg' ? 26 : 20, r = size === 'lg' ? 20 : 14;
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? .5 : 1 }}>
      <div onClick={disabled ? null : () => onChange(!checked)} style={{
        width: w, height: h, background: checked ? '#3b82f6' : '#475569',
        borderRadius: h / 2, position: 'relative', transition: 'background .2s', flexShrink: 0,
      }}>
        <div style={{
          position: 'absolute', top: 3, left: checked ? (w - r - 3) : 3,
          width: r, height: r, background: '#fff', borderRadius: '50%', transition: 'left .2s',
        }} />
      </div>
      {label && <span style={{ color: '#e2e8f0', fontSize: 13.5 }}>{label}</span>}
    </label>
  );
}

function RatioBar({ mainR, altR, mainHits, altHits }) {
  const total = Math.max(1, mainR + altR);
  const mainPct = Math.round(mainR / total * 100);
  const altPct  = 100 - mainPct;
  const totalHits = mainHits + altHits;
  return (
    <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: '12px 14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
        <span style={{ color: '#60a5fa', fontWeight: 700 }}>
          <i className="fas fa-chart-pie" style={{ marginRight: 5 }}></i>Link chính: {mainPct}%
          {totalHits > 0 && <span style={{ marginLeft: 6, color: '#475569', fontWeight: 400 }}>({mainHits} lượt)</span>}
        </span>
        <span style={{ color: '#fbbf24', fontWeight: 700 }}>
          Link phụ: {altPct}%
          {totalHits > 0 && <span style={{ marginLeft: 6, color: '#475569', fontWeight: 400 }}>({altHits} lượt)</span>}
        </span>
      </div>
      <div style={{ display: 'flex', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2 }}>
        <div style={{ flex: mainPct, background: '#3b82f6', borderRadius: '5px 0 0 5px', transition: 'flex .3s' }} />
        <div style={{ flex: altPct, background: '#f59e0b', borderRadius: '0 5px 5px 0', transition: 'flex .3s' }} />
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function AdminTraffic() {
  const { apiFetch } = useAdmin2Auth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState(null);

  // Telegram state
  const [tgToken, setTgToken] = useState('');
  const [tgChatId, setTgChatId] = useState('');
  const [tgSaving, setTgSaving] = useState(false);
  const [tgTesting, setTgTesting] = useState(false);
  const [tgMsg, setTgMsg] = useState(null);

  // Local edits per popup
  const [splits, setSplits] = useState({});
  const [globalEnabled, setGlobalEnabled] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await apiFetch('get_traffic');
      if (r.success) {
        const d = r.data;
        setData(d);
        setGlobalEnabled(d.enabled);
        setTgToken(d.tg_bot_token || '');
        setTgChatId(d.tg_chat_id || '');
        // Build splits map
        const sp = {};
        (d.popups || []).forEach(p => {
          sp[p.id] = { ...p.split };
        });
        setSplits(sp);
      }
    } catch (e) { setMsg({ type: 'danger', text: e.message }); }
    finally { setLoading(false); }
  }, [apiFetch]);

  useEffect(() => { load(); }, [load]);

  function setSplit(pid, field, value) {
    setSplits(s => ({ ...s, [pid]: { ...s[pid], [field]: value } }));
  }

  async function handleSave() {
    setSaving(true); setMsg(null);
    try {
      const r = await apiFetch('save_traffic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: globalEnabled,
          tg_bot_token: tgToken,
          tg_chat_id: tgChatId,
          splits,
        }),
      });
      setMsg({ type: r.success ? 'success' : 'danger', text: r.message });
      if (r.success) load();
    } catch (e) { setMsg({ type: 'danger', text: e.message }); }
    finally { setSaving(false); }
  }

  async function handleResetHits(pid = '') {
    const label = pid ? 'popup này' : 'tất cả';
    if (!window.confirm(`Reset thống kê ${label}?`)) return;
    try {
      const r = await apiFetch('reset_hits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ popup_id: pid }),
      });
      setMsg({ type: r.success ? 'success' : 'danger', text: r.message });
      if (r.success) load();
    } catch (e) { setMsg({ type: 'danger', text: e.message }); }
  }

  async function handleSaveTg() {
    setTgSaving(true); setTgMsg(null);
    try {
      const r = await apiFetch('save_telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tg_bot_token: tgToken, tg_chat_id: tgChatId }),
      });
      setTgMsg({ type: r.success ? 'success' : 'danger', text: r.message });
    } catch (e) { setTgMsg({ type: 'danger', text: e.message }); }
    finally { setTgSaving(false); }
  }

  async function handleTestTg() {
    setTgTesting(true); setTgMsg(null);
    try {
      const r = await apiFetch('test_telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tg_bot_token: tgToken, tg_chat_id: tgChatId }),
      });
      setTgMsg({ type: r.success ? 'success' : 'warning', text: r.message });
    } catch (e) { setTgMsg({ type: 'danger', text: e.message }); }
    finally { setTgTesting(false); }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>
        <i className="fas fa-spinner fa-spin fa-2x" style={{ display: 'block', marginBottom: 12 }}></i>
        Đang tải dữ liệu...
      </div>
    );
  }

  const popups = data?.popups || [];

  return (
    <div>
      {msg && <Alert type={msg.type} text={msg.text} onDismiss={() => setMsg(null)} />}

      {/* ── Global toggle ── */}
      <div style={{ ...D.card, borderLeft: '4px solid #22c55e' }}>
        <div style={D.cardHeader}>
          <h5 style={D.title}><i className="fas fa-toggle-on" style={{ color: '#22c55e' }}></i> Trạng thái toàn cục</h5>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button onClick={() => handleResetHits()} style={D.btnOutline}>
              <i className="fas fa-trash-alt"></i> Reset tất cả stats
            </button>
            <span style={{
              padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
              background: globalEnabled ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)',
              color: globalEnabled ? '#86efac' : '#fca5a5',
              border: `1px solid ${globalEnabled ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.3)'}`,
            }}>
              {globalEnabled ? '✓ BẬT' : '✗ TẮT'}
            </span>
          </div>
        </div>
        <div style={D.cardBody}>
          <Toggle
            checked={globalEnabled}
            onChange={setGlobalEnabled}
            size="lg"
            label={<strong style={{ color: '#f1f5f9', fontSize: 15 }}>Bật ver lỗi bảo mật toàn cục</strong>}
          />
          <p style={{ color: '#64748b', fontSize: 13, margin: '10px 0 0' }}>
            Khi tắt: tất cả popup dùng link chính, không qua splitter.
          </p>
        </div>
      </div>

      {/* ── Per-popup config ── */}
      <div style={D.card}>
        <div style={{ ...D.cardHeader }}>
          <h5 style={D.title}><i className="fas fa-sliders-h" style={{ color: '#38bdf8' }}></i> Cấu hình từng popup</h5>
          <span style={{ background: '#334155', color: '#94a3b8', fontSize: 12, padding: '3px 10px', borderRadius: 10, fontWeight: 600 }}>
            {popups.length} popup
          </span>
        </div>
        <div style={D.cardBody}>
          {popups.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
              <i className="fas fa-info-circle fa-2x" style={{ display: 'block', marginBottom: 10 }}></i>
              Chưa có popup. Tạo popup ở Admin chính trước.
            </div>
          ) : popups.map((popup, i) => {
            const pid  = popup.id;
            const sp   = splits[pid] || {};
            const mainR = Math.max(1, parseInt(sp.main_ratio) || 8);
            const altR  = Math.max(1, parseInt(sp.alt_ratio)  || 2);
            const mainHits = sp.main_hits || 0;
            const altHits  = sp.alt_hits  || 0;
            const totalHits = mainHits + altHits;
            const isSpOn = !!sp.enabled;
            const isPopOn = popup.enabled;

            return (
              <div key={pid} style={{
                ...D.card,
                marginBottom: i === popups.length - 1 ? 0 : 16,
                borderLeft: '4px solid #3b82f6',
              }}>
                <div style={{
                  padding: '14px 18px', borderBottom: '1px solid #334155',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  flexWrap: 'wrap', gap: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      background: isPopOn ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)',
                      color: isPopOn ? '#86efac' : '#fca5a5',
                    }}>
                      {isPopOn ? 'POPUP BẬT' : 'POPUP TẮT'}
                    </span>
                    <span style={{ background: '#334155', color: '#94a3b8', fontSize: 11, padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>
                      {(popup.popup_mode || 'image').toUpperCase()}
                    </span>
                    <code style={{ color: '#38bdf8', fontSize: 12 }}>#{i + 1} · {pid}</code>
                    {totalHits > 0 && (
                      <>
                        <span style={{
                          padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: 'rgba(59,130,246,.1)', color: '#93c5fd',
                          border: '1px solid rgba(59,130,246,.2)',
                        }}>
                          <i className="fas fa-chart-bar" style={{ marginRight: 4 }}></i>
                          {mainHits.toLocaleString()} / {altHits.toLocaleString()}
                        </span>
                        <button onClick={() => handleResetHits(pid)} style={{ ...D.btnDanger, padding: '3px 10px', fontSize: 11 }}>
                          <i className="fas fa-times-circle"></i> Reset
                        </button>
                      </>
                    )}
                  </div>
                  <Toggle
                    checked={isSpOn}
                    onChange={v => setSplit(pid, 'enabled', v)}
                    label={<span style={{ fontWeight: 700, color: isSpOn ? '#86efac' : '#94a3b8' }}>Bật ver lỗi</span>}
                  />
                </div>

                <div style={{ padding: '18px' }}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={D.label}><i className="fas fa-link" style={{ color: '#60a5fa', marginRight: 5 }}></i>Link chính (từ Admin)</label>
                    <input style={D.inputReadonly} readOnly value={popup.link || '(chưa đặt link)'} />
                  </div>

                  <div style={{ marginBottom: 14 }}>
                    <label style={D.label}><i className="fas fa-link" style={{ color: '#fbbf24', marginRight: 5 }}></i>Link phụ (ver lỗi bảo mật)</label>
                    <input
                      style={D.input}
                      type="url"
                      value={sp.alt_link || ''}
                      onChange={e => setSplit(pid, 'alt_link', e.target.value)}
                      placeholder="https://link-phụ-của-bạn.com"
                      onFocus={e => e.target.style.borderColor = '#3b82f6'}
                      onBlur={e => e.target.style.borderColor = '#475569'}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: 14, marginBottom: 14, alignItems: 'end' }}>
                    <div>
                      <label style={D.label}><i className="fas fa-chart-pie" style={{ color: '#60a5fa', marginRight: 5 }}></i>Link chính</label>
                      <input
                        style={D.input}
                        type="number" min="1" max="9999"
                        value={mainR}
                        onChange={e => setSplit(pid, 'main_ratio', Math.max(1, parseInt(e.target.value) || 1))}
                        onFocus={e => e.target.style.borderColor = '#3b82f6'}
                        onBlur={e => e.target.style.borderColor = '#475569'}
                      />
                    </div>
                    <div>
                      <label style={D.label}><i className="fas fa-chart-pie" style={{ color: '#fbbf24', marginRight: 5 }}></i>Link bảo mật</label>
                      <input
                        style={D.input}
                        type="number" min="1" max="9999"
                        value={altR}
                        onChange={e => setSplit(pid, 'alt_ratio', Math.max(1, parseInt(e.target.value) || 1))}
                        onFocus={e => e.target.style.borderColor = '#3b82f6'}
                        onBlur={e => e.target.style.borderColor = '#475569'}
                      />
                    </div>
                    <div>
                      <label style={D.label}>Tỉ lệ phân chia</label>
                      <RatioBar mainR={mainR} altR={altR} mainHits={mainHits} altHits={altHits} />
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Save button ── */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <button onClick={handleSave} disabled={saving} style={{ ...D.btnPrimary, fontSize: 15, padding: '12px 40px' }}>
          {saving
            ? <><span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin2 .6s linear infinite' }}></span> Đang lưu...</>
            : <><i className="fas fa-save"></i> Lưu cấu hình</>}
        </button>
      </div>

      {/* ── Telegram ── */}
      <div style={{ ...D.card, borderLeft: '4px solid #38bdf8' }}>
        <div style={D.cardHeader}>
          <h5 style={D.title}><i className="fab fa-telegram" style={{ color: '#38bdf8' }}></i> Cài đặt Telegram</h5>
        </div>
        <div style={D.cardBody}>
          <p style={{ color: '#64748b', fontSize: 13, marginBottom: 16 }}>
            🔔 Bot tự gửi thông báo khi popup đổi link → rule tắt tự động.
          </p>
          {tgMsg && <Alert type={tgMsg.type} text={tgMsg.text} onDismiss={() => setTgMsg(null)} />}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={D.label}>Bot Token <span style={{ color: '#475569', textTransform: 'none', fontWeight: 400 }}>(từ @BotFather)</span></label>
              <input
                style={D.input}
                type="text"
                value={tgToken}
                onChange={e => setTgToken(e.target.value)}
                placeholder="123456789:AABBcc..."
                autoComplete="off"
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#475569'}
              />
            </div>
            <div>
              <label style={D.label}>Chat ID <span style={{ color: '#475569', textTransform: 'none', fontWeight: 400 }}>(dùng @userinfobot)</span></label>
              <input
                style={D.input}
                type="text"
                value={tgChatId}
                onChange={e => setTgChatId(e.target.value)}
                placeholder="-100123456789"
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#475569'}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleSaveTg} disabled={tgSaving} style={D.btnPrimary}>
              {tgSaving ? <><i className="fas fa-spinner fa-spin"></i> Đang lưu...</> : <><i className="fas fa-save"></i> Lưu Telegram</>}
            </button>
            <button onClick={handleTestTg} disabled={tgTesting} style={{
              ...D.btnOutline, borderColor: 'rgba(56,189,248,.4)', color: '#7dd3fc',
            }}>
              {tgTesting ? <><i className="fas fa-spinner fa-spin"></i> Đang test...</> : <><i className="fas fa-paper-plane"></i> Test kết nối</>}
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin2{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
