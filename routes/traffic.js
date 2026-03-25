import { Router } from 'express';
import axios from 'axios';
import { makeToken, getAdmin2Password, getAdminPassword, ADMIN2_SALT } from '../utils/auth.js';
import { loadJson, saveJson } from '../utils/db.js';

const router = Router();

async function sendTg(token, chatId, text) {
  if (!token || !chatId) return;
  try {
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId, text, parse_mode: 'HTML'
    }, { timeout: 5000 });
  } catch {}
}

router.all('/traffic_api.php', async (req, res) => {
  const action = req.query.action;
  const body   = req.body || {};

  // ── PUBLIC ────────────────────────────────────────────────────────────────
  if (action === 'login2') {
    const pw = body.password || '';
    if (pw === getAdmin2Password())
      return res.json({ success: true, token: makeToken(pw, ADMIN2_SALT) });
    return res.status(401).json({ success: false, message: 'Sai mật khẩu' });
  }

  if (action === 'record_hit') {
    const pid  = body.popup_id || '';
    const type = body.type || '';
    if (!pid || !['main', 'alt'].includes(type))
      return res.json({ success: false, message: 'Invalid params' });
    const cfg = loadJson('traffic_config.json', { splits: {} });
    if (!cfg.splits) cfg.splits = {};
    if (!cfg.splits[pid]) cfg.splits[pid] = {};
    const field = type === 'main' ? 'main_hits' : 'alt_hits';
    cfg.splits[pid][field] = ((cfg.splits[pid][field] || 0)) + 1;
    saveJson('traffic_config.json', cfg);
    return res.json({ success: true });
  }

  // ── AUTH GUARD ────────────────────────────────────────────────────────────
  const t = req.headers['x-admin2-token'] || '';
  if (t !== makeToken(getAdmin2Password(), ADMIN2_SALT))
    return res.status(401).json({ success: false, message: 'Unauthorized' });

  // ── AUTHENTICATED ─────────────────────────────────────────────────────────
  if (action === 'get_traffic') {
    const traffic  = loadJson('traffic_config.json', { enabled: false, tg_bot_token: '', tg_chat_id: '', splits: {} });
    const popupCfg = loadJson('popup_config.json', { popups: [] });
    const enriched = (popupCfg.popups || []).map(p => {
      const pid   = p.id || '';
      const split = (traffic.splits || {})[pid] || { enabled: false, alt_link: '', main_ratio: 8, alt_ratio: 2, main_hits: 0, alt_hits: 0 };
      return { id: pid, enabled: !!p.enabled, popup_mode: p.popup_mode || 'image', link: p.link || '', split };
    });
    return res.json({ success: true, data: {
      enabled:      !!traffic.enabled,
      tg_bot_token: traffic.tg_bot_token || '',
      tg_chat_id:   traffic.tg_chat_id   || '',
      popups:       enriched,
    }});
  }

  if (action === 'save_traffic') {
    const existing  = loadJson('traffic_config.json', { splits: {} });
    const popupCfg  = loadJson('popup_config.json', { popups: [] });
    const linkSnap  = Object.fromEntries((popupCfg.popups || []).map(p => [p.id, p.link || '']));
    const newSplits = {};
    for (const [pid, sp] of Object.entries(body.splits || {})) {
      const old = (existing.splits || {})[pid] || {};
      newSplits[pid] = {
        enabled:         !!sp.enabled,
        alt_link:        String(sp.alt_link || '').trim(),
        main_ratio:      Math.max(1, parseInt(sp.main_ratio) || 8),
        alt_ratio:       Math.max(1, parseInt(sp.alt_ratio)  || 2),
        main_hits:       parseInt(old.main_hits || 0),
        alt_hits:        parseInt(old.alt_hits  || 0),
        known_main_link: linkSnap[pid] || old.known_main_link || '',
      };
    }
    saveJson('traffic_config.json', {
      enabled:      !!body.enabled,
      tg_bot_token: String(body.tg_bot_token || existing.tg_bot_token || '').trim(),
      tg_chat_id:   String(body.tg_chat_id   || existing.tg_chat_id   || '').trim(),
      splits:       newSplits,
    });
    return res.json({ success: true, message: 'Đã lưu cấu hình!' });
  }

  if (action === 'reset_hits') {
    const cfg = loadJson('traffic_config.json', { splits: {} });
    const pid = body.popup_id || '';
    if (pid && cfg.splits?.[pid]) {
      cfg.splits[pid].main_hits = 0;
      cfg.splits[pid].alt_hits  = 0;
    } else {
      for (const s of Object.values(cfg.splits || {})) { s.main_hits = 0; s.alt_hits = 0; }
    }
    saveJson('traffic_config.json', cfg);
    return res.json({ success: true, message: 'Đã reset thống kê!' });
  }

  if (action === 'save_telegram') {
    const cfg = loadJson('traffic_config.json', {});
    cfg.tg_bot_token = String(body.tg_bot_token || '').trim();
    cfg.tg_chat_id   = String(body.tg_chat_id   || '').trim();
    saveJson('traffic_config.json', cfg);
    return res.json({ success: true, message: 'Đã lưu cài đặt Telegram!' });
  }

  if (action === 'test_telegram') {
    const tok = String(body.tg_bot_token || '').trim();
    const cid = String(body.tg_chat_id   || '').trim();
    if (!tok || !cid)
      return res.json({ success: false, message: 'Chưa nhập Bot Token hoặc Chat ID' });
    const cfg = loadJson('traffic_config.json', {});
    cfg.tg_bot_token = tok; cfg.tg_chat_id = cid;
    saveJson('traffic_config.json', cfg);
    const now = new Date().toLocaleString('vi-VN');
    await sendTg(tok, cid, `✅ <b>Kết nối Telegram thành công!</b>\n\n🔀 Traffic Splitter đang hoạt động.\n⏰ ${now}`);
    return res.json({ success: true, message: 'Đã gửi tin nhắn test!' });
  }

  if (action === 'change_password2') {
    const cfg  = loadJson('admin_config.json', {});
    const curPw = cfg.admin2_password || 'zerot2dev';
    if (body.current_password !== curPw)
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });
    const newPw = (body.new_password || '').trim();
    if (newPw.length < 6)
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    cfg.admin2_password = newPw;
    saveJson('admin_config.json', cfg);
    return res.json({ success: true, message: 'Đã đổi mật khẩu thành công!', token: makeToken(newPw, ADMIN2_SALT) });
  }

  res.json({ success: false, message: 'Unknown action: ' + action });
});

export default router;
