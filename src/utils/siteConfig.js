const DEFAULT_SITE_NAME = 'GiaVangLive.com';
const DEFAULT_SITE_DOMAIN = 'giavanglive.com';
const DEFAULT_FAVICON_FILE = 'z7162075115973_35c1bbfb602db28e77a84c64af708124.jpg';

export const TABLE_LABELS = {
  hite: 'Hướng Dịu (Hite)',
  haihong: 'Hải Hồng',
  ngoctham: 'Ngọc Thẩm',
  minhchau: 'Bảo Tín Minh Châu',
  manhhai: 'Bảo Tín Mạnh Hải',
  giabac: 'Giá Bạc Phú Quý',
};

export const PRICE_ADJUSTMENT_SCALES = {
  hite: 1,
  haihong: 1000,
  ngoctham: 1000,
  minhchau: 1000,
  manhhai: 1000,
  giabac: 1,
};

export function makeDefaultWatermarkTables(siteDomain = DEFAULT_SITE_DOMAIN) {
  return Object.keys(TABLE_LABELS).reduce((acc, key) => {
    acc[key] = { enabled: true, text: siteDomain };
    return acc;
  }, {});
}

export function makeDefaultSeoConfig(siteDomain = DEFAULT_SITE_DOMAIN) {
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

export function makeDefaultPriceAdjustments() {
  return Object.keys(TABLE_LABELS).reduce((acc, key) => {
    acc[key] = { enabled: false, buy_delta: 0, sell_delta: 0 };
    return acc;
  }, {});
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

export const DEFAULT_SITE_CONFIG = {
  site_name: DEFAULT_SITE_NAME,
  site_domain: DEFAULT_SITE_DOMAIN,
  seo: makeDefaultSeoConfig(DEFAULT_SITE_DOMAIN),
  watermark: {
    enabled: true,
    opacity: 0.05,
    tables: makeDefaultWatermarkTables(DEFAULT_SITE_DOMAIN),
  },
  price_adjustments: makeDefaultPriceAdjustments(),
};

export function normalizeSiteConfig(rawConfig = {}) {
  const site_name = String(rawConfig.site_name || DEFAULT_SITE_NAME).trim() || DEFAULT_SITE_NAME;
  const site_domain = String(rawConfig.site_domain || DEFAULT_SITE_DOMAIN).trim() || DEFAULT_SITE_DOMAIN;
  const defaultSeo = makeDefaultSeoConfig(site_domain);
  const defaultWatermarkTables = makeDefaultWatermarkTables(site_domain);
  const defaultPriceAdjustments = makeDefaultPriceAdjustments();
  const rawWatermark = rawConfig.watermark || {};
  const rawWatermarkTables = rawWatermark.tables || {};
  const rawAdjustments = rawConfig.price_adjustments || {};

  return {
    site_name,
    site_domain,
    seo: {
      ...defaultSeo,
      ...(rawConfig.seo || {}),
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

function upsertMeta(attr, key, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content || '');
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href || '');
}

export function applySeoConfig(config) {
  if (typeof document === 'undefined' || !config) return;

  const normalized = normalizeSiteConfig(config);
  const seo = normalized.seo;

  document.title = seo.title || DEFAULT_SITE_CONFIG.seo.title;
  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'keywords', seo.keywords);
  upsertMeta('name', 'robots', seo.robots);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.image_url);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:url', seo.target_url);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:image', seo.image_url);
  upsertMeta('property', 'og:site_name', normalized.site_name);
  upsertLink('canonical', seo.target_url);
  upsertLink('icon', seo.favicon_url);
}

function adjustValue(value, delta) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return value;
  return Math.max(0, value + delta);
}

function is999OnlyRow(name = '') {
  return /\b999\b(?!\d)|99[,.]9(?!\d)/i.test(String(name));
}

export function applyPriceAdjustmentToRows(rows, adjustment, options = {}) {
  if (!Array.isArray(rows) || !adjustment?.enabled) return rows;

  const scale = Number.isFinite(Number(options.scale)) ? Number(options.scale) : 1;
  const buyDelta = normalizeDelta(adjustment.buy_delta) * scale;
  const sellDelta = normalizeDelta(adjustment.sell_delta) * scale;

  return rows.map(row => {
    if (!row || typeof row !== 'object') return row;
    if (options.only999 && !is999OnlyRow(row.name || '')) return row;

    return {
      ...row,
      buy: adjustValue(row.buy, buyDelta),
      sell: adjustValue(row.sell, sellDelta),
    };
  });
}

export function applyPriceAdjustmentToBoxes(boxes, adjustment) {
  if (!Array.isArray(boxes) || !adjustment?.enabled) return boxes;

  const buyDelta = normalizeDelta(adjustment.buy_delta) * 1000;
  const sellDelta = normalizeDelta(adjustment.sell_delta) * 1000;

  return boxes.map(box => ({
    ...box,
    buy: adjustValue(box.buy, buyDelta),
    sell: adjustValue(box.sell, sellDelta),
  }));
}

export function applyPriceAdjustmentToApiState(apiState, adjustment, options = {}) {
  const result = apiState?.data;
  if (!result?.success || !Array.isArray(result.data) || !adjustment?.enabled) return apiState;

  return {
    ...apiState,
    data: {
      ...result,
      data: applyPriceAdjustmentToRows(result.data, adjustment, options),
      summary_boxes: applyPriceAdjustmentToBoxes(result.summary_boxes, adjustment),
    },
  };
}
