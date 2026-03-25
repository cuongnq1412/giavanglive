import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin2Auth } from './VerfixerroAuthContext';

export default function Admin2Login() {
  const { login, loading, error } = useAdmin2Auth();
  const navigate = useNavigate();
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await login(pw);
    if (ok) navigate('/apifixerro/traffic');
  }

  return (
    <div style={{
      background: '#0f172a', minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <div style={{
        width: 400, background: '#1e293b', border: '1px solid #334155',
        borderRadius: 16, padding: '40px 36px', boxShadow: '0 25px 60px rgba(0,0,0,.5)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
            borderRadius: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16, fontSize: 28,
          }}>
            <i className="fas fa-code-branch" style={{ color: '#fff' }}></i>
          </div>
          <h4 style={{ color: '#f1f5f9', fontWeight: 700, margin: '0 0 4px' }}>Ver Lỗi + API</h4>
          <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>Traffic Splitter Panel</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,.12)', border: '1px solid rgba(239,68,68,.3)',
            borderRadius: 8, padding: '10px 14px', color: '#fca5a5',
            fontSize: 13, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <i className="fas fa-times-circle"></i> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>
              Mật khẩu
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={pw}
                onChange={e => setPw(e.target.value)}
                required
                autoFocus
                placeholder="Nhập mật khẩu..."
                style={{
                  width: '100%', background: '#0f172a', border: '1px solid #475569',
                  borderRadius: 8, padding: '10px 40px 10px 14px', color: '#e2e8f0',
                  fontSize: 14, outline: 'none', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#475569'}
              />
              <button type="button" onClick={() => setShowPw(s => !s)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 0, fontSize: 14,
              }}>
                <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} style={{
            width: '100%', background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
            border: 'none', borderRadius: 10, padding: '12px', color: '#fff',
            fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? .7 : 1, transition: 'opacity .2s',
          }}>
            {loading
              ? <><span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin2 .6s linear infinite', marginRight: 8 }}></span>Đang đăng nhập...</>
              : <><i className="fas fa-sign-in-alt" style={{ marginRight: 8 }}></i>Đăng nhập</>}
          </button>
        </form>
      </div>
      <style>{`@keyframes spin2{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
