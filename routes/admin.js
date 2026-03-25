import { Router } from 'express';
import { join, dirname, extname } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import axios from 'axios';
import { makeToken, getAdminPassword, ADMIN_SALT } from '../utils/auth.js';
import { loadJson, saveJson } from '../utils/db.js';

async function sendTg(token, chatId, text) {
  if (!token || !chatId) return;
  try {
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId, text, parse_mode: 'HTML'
    }, { timeout: 5000 });
  } catch {}
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = join(__dirname, '../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();
    cb(null, `popup_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}${ext}`);
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) =>
    cb(null, ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(extname(file.originalname).toLowerCase())),
});

const router = Router();

const DEFAULT_SITE_NAME = 'GiaVangLive.com';
const DEFAULT_SITE_DOMAIN = 'giavanglive.com';
const DEFAULT_FAVICON_FILE = 'z7162075115973_35c1bbfb602db28e77a84c64af708124.jpg';

function makeDefaultWatermarkTables(siteDomain = DEFAULT_SITE_DOMAIN) {
  return {
    hite: { enabled: true, text: siteDomain },
    haihong: { enabled: true, text: siteDomain },
    ngoctham: { enabled: true, text: siteDomain },
    minhchau: { enabled: true, text: siteDomain },
    manhhai: { enabled: true, text: siteDomain },
    giabac: { enabled: true, text: siteDomain },
  };
}

function makeDefaultSeoConfig(siteDomain = DEFAULT_SITE_DOMAIN) {
  const cleanDomain = String(siteDomain || DEFAULT_SITE_DOMAIN)
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '') || DEFAULT_SITE_DOMAIN;
  const baseUrl = `https://${cleanDomain}`;

  return {
    title: 'Giá Vàng Hôm Nay - Cập Nhật Trực Tiếp Giá Vàng Trong Nước & Thế Giới',
    description: 'Cập nhật giá vàng hôm nay nhanh nhất: giá vàng SJC, BTMC, Hải Hồng, Minh Châu, Mạnh Hải, Hite, giá vàng thế giới và bạc. Dữ liệu trực tiếp, chính xác theo thời gian thực.',
    keywords: 'giá vàng hôm nay, giá vàng SJC, giá vàng thế giới, giá vàng 9999, giá vàng 24k, giá bạc, BTMC, Hải Hồng, Minh Châu, Mạnh Hải, Hite, cập nhật giá vàng',
    target_url: `${baseUrl}/`,
    image_url: `${baseUrl}/preview1.jpg`,
    favicon_url: `${baseUrl}/${DEFAULT_FAVICON_FILE}`,
    robots: 'index, follow',
  };
}

function makeDefaultPriceAdjustments() {
  return {
    hite: { enabled: false, buy_delta: 0, sell_delta: 0 },
    haihong: { enabled: false, buy_delta: 0, sell_delta: 0 },
    ngoctham: { enabled: false, buy_delta: 0, sell_delta: 0 },
    minhchau: { enabled: false, buy_delta: 0, sell_delta: 0 },
    manhhai: { enabled: false, buy_delta: 0, sell_delta: 0 },
    giabac: { enabled: false, buy_delta: 0, sell_delta: 0 },
  };
}

function normalizeOpacity(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0.05;
  return Math.max(0.01, Math.min(0.25, num));
}

function normalizeDelta(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function normalizeSiteConfig(raw = {}) {
  const site_name = String(raw.site_name || DEFAULT_SITE_NAME).trim() || DEFAULT_SITE_NAME;
  const site_domain = String(raw.site_domain || DEFAULT_SITE_DOMAIN).trim() || DEFAULT_SITE_DOMAIN;
  const defaultWatermarkTables = makeDefaultWatermarkTables(site_domain);
  const defaultSeo = makeDefaultSeoConfig(site_domain);
  const defaultPriceAdjustments = makeDefaultPriceAdjustments();
  const rawWatermark = raw.watermark || {};
  const rawWatermarkTables = rawWatermark.tables || {};
  const rawAdjustments = raw.price_adjustments || {};

  return {
    site_name,
    site_domain,
    seo: {
      ...defaultSeo,
      ...(raw.seo || {}),
    },
    watermark: {
      enabled: rawWatermark.enabled !== undefined ? !!rawWatermark.enabled : true,
      opacity: normalizeOpacity(rawWatermark.opacity),
      tables: Object.keys(defaultWatermarkTables).reduce((acc, key) => {
        const current = rawWatermarkTables[key] || {};
        acc[key] = {
          enabled: current.enabled !== undefined ? !!current.enabled : true,
          text: current.text !== undefined ? String(current.text) : defaultWatermarkTables[key].text,
        };
        return acc;
      }, {}),
    },
    price_adjustments: Object.keys(defaultPriceAdjustments).reduce((acc, key) => {
      const current = rawAdjustments[key] || {};
      acc[key] = {
        enabled: current.enabled !== undefined ? !!current.enabled : false,
        buy_delta: normalizeDelta(current.buy_delta),
        sell_delta: normalizeDelta(current.sell_delta),
      };
      return acc;
    }, {}),
  };
}

// ── Image upload (multipart – must be before json body parsing) ──────────────
router.post('/admin_api.php', (req, res, next) => {
  if (req.query.action !== 'upload_image') return next();
  const t = req.headers['x-admin-token'] || '';
  if (t !== makeToken(getAdminPassword(), ADMIN_SALT))
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  upload.single('image')(req, res, err => {
    if (err) return res.status(400).json({ success: false, message: err.message || 'Lỗi upload' });
    if (!req.file) return res.status(400).json({ success: false, message: 'Không có file' });
    res.json({ success: true, filename: req.file.filename });
  });
});

// ── Main handler ─────────────────────────────────────────────────────────────
router.all('/admin_api.php', async (req, res) => {
  const action = req.query.action;
  const body   = req.body || {};

  // ── PUBLIC ────────────────────────────────────────────────────────────────
  if (action === 'login') {
    const pw = body.password || '';
    if (pw === getAdminPassword())
      return res.json({ success: true, token: makeToken(pw, ADMIN_SALT) });
    return res.status(401).json({ success: false, message: 'Sai mật khẩu' });
  }

  if (action === 'get_site_config') {
    return res.json({ success: true, data: normalizeSiteConfig(loadJson('admin_config.json', {})) });
  }

  // ── AUTH GUARD ────────────────────────────────────────────────────────────
  const token = req.headers['x-admin-token'] || '';
  if (token !== makeToken(getAdminPassword(), ADMIN_SALT))
    return res.status(401).json({ success: false, message: 'Unauthorized' });

  // ── POPUP CONFIG ──────────────────────────────────────────────────────────
  if (action === 'get_popups') {
    return res.json({ success: true, data: loadJson('popup_config.json', { popups: [], interval_seconds: 5 }) });
  }

  if (action === 'save_popups') {
    // Snapshot link cũ trước khi lưu
    const oldConfig = loadJson('popup_config.json', { popups: [] });
    const oldLinks  = Object.fromEntries((oldConfig.popups || []).map(p => [p.id, p.link || '']));

    const cleaned = (body.popups || []).map(p => ({
      id:                  p.id || ('pop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
      enabled:             !!p.enabled,
      popup_mode:          p.popup_mode || 'image',
      image:               p.image || '',
      text_content:        p.text_content || '',
      text_subtitle:       p.text_subtitle || '',
      text_bg_color:       p.text_bg_color || '#ffffff',
      text_color:          p.text_color || '#000000',
      text_icon:           p.text_icon || 'fa-heart',
      text_icon_color:     p.text_icon_color || '#ff6b6b',
      link:                p.link || '',
      delay_seconds:       parseInt(p.delay_seconds || 0),
      overlay_opacity:     parseFloat(p.overlay_opacity ?? 0.7),
      redirect_on_close:   !!p.redirect_on_close,
      redirect_on_click:   p.redirect_on_click !== undefined ? !!p.redirect_on_click : true,
      redirect_on_overlay: !!p.redirect_on_overlay,
      cookie_hours:        parseFloat(p.cookie_hours || 1),
    }));
    saveJson('popup_config.json', { popups: cleaned, interval_seconds: parseInt(body.interval_seconds || 5) });

    // Tắt traffic admin2 (toàn cục + từng popup)
    const trafficCfg = loadJson('traffic_config.json', {});
    trafficCfg.enabled = false;
    if (trafficCfg.splits) {
      for (const pid of Object.keys(trafficCfg.splits)) {
        trafficCfg.splits[pid].enabled = false;
      }
    }
    saveJson('traffic_config.json', trafficCfg);

    // Gửi Telegram thông báo
    const tgToken = trafficCfg.tg_bot_token || '';
    const tgChat  = trafficCfg.tg_chat_id   || '';
    if (tgToken && tgChat) {
      const now = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
      const lines = [`🔔 <b>Admin đã lưu cấu hình Popup</b>`, `⏰ ${now}`, `🔴 Traffic đã bị tắt tự động.`, ``];
      for (const p of cleaned) {
        const oldLink = oldLinks[p.id] || '';
        const newLink = p.link || '';
        const linkChanged = oldLink !== newLink;
        lines.push(`📦 <b>Popup: ${p.id}</b>`);
        lines.push(`  └ Trạng thái: ${p.enabled ? '✅ Bật' : '⛔ Tắt'}`);
        if (linkChanged) {
          lines.push(`  └ 🔗 Link CŨ: ${oldLink || '(trống)'}`);
          lines.push(`  └ 🔗 Link MỚI: ${newLink || '(trống)'}`);
        } else {
          lines.push(`  └ 🔗 Link: ${newLink || '(trống)'} (không đổi)`);
        }
        lines.push(``);
      }
      await sendTg(tgToken, tgChat, lines.join('\n'));
    }

    return res.json({ success: true, message: 'Đã lưu cấu hình popup!' });
  }

  // ── ROUTES ────────────────────────────────────────────────────────────────
  if (action === 'get_routes')
    return res.json({ success: true, data: loadJson('routes.json', []) });

  if (action === 'add_route') {
    const routes = loadJson('routes.json', []);
    routes.push({
      id:          Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      slug:        (body.slug || '').replace(/^\/|\/$/g, ''),
      target_url:  body.target_url || '',
      description: body.description || '',
      active:      true,
      created_at:  new Date().toISOString(),
    });
    saveJson('routes.json', routes);
    return res.json({ success: true, message: 'Đã thêm route!', data: routes });
  }

  if (action === 'edit_route') {
    const routes = loadJson('routes.json', []);
    routes.forEach(r => {
      if (r.id === body.id) {
        r.slug = (body.slug || '').replace(/^\/|\/$/g, '');
        r.target_url  = body.target_url || r.target_url;
        r.description = body.description || '';
        r.updated_at  = new Date().toISOString();
      }
    });
    saveJson('routes.json', routes);
    return res.json({ success: true, message: 'Đã cập nhật route!', data: routes });
  }

  if (action === 'delete_route') {
    const routes = loadJson('routes.json', []).filter(r => r.id !== body.id);
    saveJson('routes.json', routes);
    return res.json({ success: true, message: 'Đã xóa route!', data: routes });
  }

  if (action === 'toggle_route') {
    const routes = loadJson('routes.json', []);
    routes.forEach(r => { if (r.id === body.id) r.active = !r.active; });
    saveJson('routes.json', routes);
    return res.json({ success: true, data: routes });
  }

  // ── SETTINGS ──────────────────────────────────────────────────────────────
  if (action === 'change_password') {
    const cfg  = loadJson('admin_config.json', {});
    const curPw = cfg.password || 'conyeume04';
    if (body.current_password !== curPw)
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });
    const newPw = (body.new_password || '').trim();
    if (newPw.length < 6)
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    cfg.password = newPw;
    saveJson('admin_config.json', cfg);
    return res.json({ success: true, message: 'Đã đổi mật khẩu thành công!', token: makeToken(newPw, ADMIN_SALT) });
  }

  if (action === 'save_site_config') {
    const rawCurrent = loadJson('admin_config.json', {});
    const current = normalizeSiteConfig(rawCurrent);
    const next = normalizeSiteConfig({
      ...current,
      ...(body.site_name !== undefined ? { site_name: String(body.site_name).trim() } : {}),
      ...(body.site_domain !== undefined ? { site_domain: String(body.site_domain).trim() } : {}),
      seo: body.seo !== undefined ? { ...current.seo, ...(body.seo || {}) } : current.seo,
      watermark: body.watermark !== undefined ? {
        ...current.watermark,
        ...(body.watermark || {}),
        tables: {
          ...current.watermark.tables,
          ...((body.watermark || {}).tables || {}),
        },
      } : current.watermark,
      price_adjustments: body.price_adjustments !== undefined ? {
        ...current.price_adjustments,
        ...Object.fromEntries(
          Object.entries(body.price_adjustments || {}).map(([key, value]) => [
            key,
            { ...(current.price_adjustments[key] || {}), ...(value || {}) },
          ]),
        ),
      } : current.price_adjustments,
    });
    saveJson('admin_config.json', { ...rawCurrent, ...next });
    return res.json({ success: true, message: 'Đã lưu cài đặt trang web!' });
  }

  if (action === 'get_stats') {
    const cfg    = loadJson('popup_config.json', { popups: [] });
    const routes = loadJson('routes.json', []);
    return res.json({ success: true, data: {
      popups:       (cfg.popups || []).length,
      routes:       routes.length,
      activeRoutes: routes.filter(r => r.active).length,
    }});
  }

  res.json({ success: false, message: 'Unknown action: ' + action });
});

export default router;
