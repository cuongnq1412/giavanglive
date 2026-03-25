import { Router } from 'express';
import { load } from 'cheerio';
import axios from 'axios';
import https from 'https';
import { getCached } from '../utils/cache.js';

const router = Router();
const UA     = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const agent  = new https.Agent({ rejectUnauthorized: false });
const ax     = axios.create({ httpsAgent: agent, headers: { 'User-Agent': UA }, timeout: 15000 });

function vnNow() {
  return new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }).replace(',', '');
}

// ── Simple price parser (strip all non-digits) ──────────────────────────────
function parsePrice(str) { return parseFloat(String(str).replace(/[^\d]/g, '')) || 0; }

// ── Price parser (strip dots + commas) ──────────────────────────────────────
function parsePriceNoSep(str) { return parseFloat(String(str).replace(/[^\d.,]/g, '').replace(/[.,]/g, '')) || 0; }

// ── Haihong price parser (decimal handling) ──────────────────────────────────
function parsePriceHH(str) {
  const s = String(str).trim().replace(/[^\d.,]/g, '');
  if (!s) return 0;
  if (s.includes('.')) return parseFloat(s.replace(/,/g, '')) * 10 || 0;
  return parseFloat(s.replace(/,/g, '')) || 0;
}

// ── Generic giavang.org table scraper ────────────────────────────────────────
async function scrapeGiaVangOrgTable(path, source, extraParser) {
  const { data: html } = await ax.get(`https://giavang.org${path}`);
  const $ = load(html);
  const rows = $('table').first().find('tr');
  const data = [];
  let updated_at = vnNow();

  rows.each((i, row) => {
    if (i === 0) return;
    const cells = $(row).find('td, th').map((_, c) => $(c).text().trim()).get();
    if (cells.length < 3) return;
    if (extraParser) return extraParser(cells, data);
    const name = cells[0];
    if (!name || /loại|mua/i.test(name)) return;
    data.push({ name, buy: parsePriceNoSep(cells[1]), sell: parsePriceNoSep(cells[2]) });
  });

  // Extract update time
  const timeText = $('*').filter((_, el) => /cập nhật/i.test($(el).text())).first().text();
  const m1 = timeText.match(/(\d{2}:\d{2}:\d{2})\s+(\d{2}\/\d{2}\/\d{4})/);
  const m2 = timeText.match(/(\d{2}:\d{2})\s+(\d{2}\/\d{2}\/\d{4})/);
  if (m1) updated_at = `${m1[1]} ${m1[2]}`;
  else if (m2) updated_at = `${m2[1]}:00 ${m2[2]}`;

  return { success: true, data, total: data.length, updated_at, source };
}

// ── WORLD GOLD PRICE ─────────────────────────────────────────────────────────
router.get('/get_gold_price_v2.php', async (req, res) => {
  try {
    const data = await getCached('gold_price_v2', 600, async () => {
      const { data: html } = await ax.get('https://giavang.org/the-gioi/');
      const $ = load(html);

      const price = parseFloat($('.crypto-price').first().text().replace(/,/g, '')) || 0;
      const changeEl  = $('.crypto-change').first();
      const changeText = changeEl.text().trim();

      let change = 0, percent = 0;
      const cm = changeText.match(/([+-]?[\d,.]+)/);
      if (cm) change = parseFloat(cm[1].replace(/,/g, '')) || 0;
      const pm = changeText.match(/([+-]?[\d,.]+)%/);
      if (pm) percent = parseFloat(pm[1].replace(/,/g, '')) || 0;
      if (change >= 0 && percent >= 0 && changeEl.hasClass('cred')) {
        change = -Math.abs(change); percent = -Math.abs(percent);
      }

      let vnd_per_ounce = 0, vnd_per_luong = 0;
      $('.box-content p').each((_, el) => {
        const text = $(el).text();
        if (/1\s*Ounce\s*=/i.test(text) && /VNĐ/i.test(text)) {
          const m = text.match(/([\d.]+)\s*VNĐ/i);
          if (m) vnd_per_ounce = parseFloat(m[1].replace(/\./g, '')) || 0;
        }
        if (/giá là/i.test(text) && /VNĐ/i.test(text)) {
          const m = text.match(/([\d.]+)\s*VNĐ/i);
          if (m) vnd_per_luong = parseFloat(m[1].replace(/\./g, '')) || 0;
        }
      });
      return { price, change, percent, vnd_per_ounce, vnd_per_luong, timestamp: Date.now(), source: 'GiaVang.org' };
    });
    res.json({ success: true, data });
  } catch (e) {
    res.json({ success: true, data: { price: 0, change: 0, percent: 0, vnd_per_ounce: 0, vnd_per_luong: 0, timestamp: Date.now(), source: 'Error' } });
  }
});

// ── VN GOLD (BTMC API) ────────────────────────────────────────────────────────
router.get('/get_vn_gold.php', async (req, res) => {
  try {
    const result = await getCached('get_vn_gold', 600, async () => {
      const { data } = await ax.get('http://api.btmc.vn/api/BTMCAPI/getpricebtmc?key=3kd8ub1llcg9t45hnoh8hmn7t5kc2v', { timeout: 10000 });
      if (!data?.DataList?.Data) throw new Error('Invalid response');
      const goldPrices = data.DataList.Data.map(item => {
        let name = '', karat = '', purity = '', buy = 0, sell = 0, worldPrice = 0, updatedAt = '';
        for (const [k, v] of Object.entries(item)) {
          if (k.startsWith('@n_')) name = v;
          else if (k.startsWith('@k_')) karat = v;
          else if (k.startsWith('@h_')) purity = v;
          else if (k.startsWith('@pb_')) buy = parseFloat(v) || 0;
          else if (k.startsWith('@ps_')) sell = parseFloat(v) || 0;
          else if (k.startsWith('@pt_')) worldPrice = parseFloat(v) || 0;
          else if (k.startsWith('@d_')) updatedAt = v;
        }
        return { row: item['@row'] || '', name, karat, purity, buy, sell, world_price: worldPrice, updated_at: updatedAt };
      });
      return { success: true, data: goldPrices, total: goldPrices.length, source: 'BTMC API' };
    });
    res.json(result);
  } catch (e) {
    res.json({ success: false, error: e.message });
  }
});

// ── HITE ──────────────────────────────────────────────────────────────────────
router.get('/scrape_hite.php', async (req, res) => {
  try {
    const result = await getCached('scrape_hite', 600, async () => {
      const { data: html } = await ax.get('https://hite.vn/hhhh/huongdiu/');
      const $ = load(html);
      const rows = $('table#main tr');
      if (!rows.length) return { success: false, error: 'Không tìm thấy bảng giá' };
      const data = [];
      rows.each((i, row) => {
        if (i === 0) return;
        const cells = $(row).find('td');
        if (cells.length < 3) return;
        const name = $(cells[0]).text().trim();
        if (!name) return;
        let buy  = parsePrice($(cells[1]).text());
        let sell = parsePrice($(cells[2]).text());
        if (/vàng 99,9%|vang 99,9%/i.test(name)) { buy += 150; sell += 100; }
        data.push({ name, buy, sell, buy_raw: $(cells[1]).text().trim(), sell_raw: $(cells[2]).text().trim() });
      });
      return { success: true, data, total: data.length, source: 'Hite.vn' };
    });
    res.json(result);
  } catch (e) { res.json({ success: false, error: e.message }); }
});

// ── HAIHONG ──────────────────────────────────────────────────────────────────
router.get('/scrape_haihong.php', async (req, res) => {
  try {
    const result = await getCached('scrape_haihong', 600, async () => {
      const { data } = await ax.get('http://hhj.adp-p.com/Public/get_TyGia?p=', {
        headers: { 'Accept': 'application/json, */*; q=0.01', 'X-Requested-With': 'XMLHttpRequest', 'Referer': 'http://hhj.adp-p.com/tygia/banggia' },
      });
      if (!Array.isArray(data)) throw new Error('Invalid JSON');
      const names = { '82': 'Nhẫn Tròn Hải Hồng 9999', '186': 'Nhẫn Tròn Hải Hồng 999', '201': 'Trang sức 995', '184': 'Trang sức 999', '185': 'Trang sức 9999', '195': 'NL 9999 TDo tham khảo', '106': 'Bạc Trang Sức', '235': 'Bạc Kim Phúc Lộc' };
      const goldPrices = data.filter(item => {
        const buy = parsePriceHH(item.giamua || '0'), sell = parsePriceHH(item.giaban || '0');
        return buy > 0 || sell > 0;
      }).map(item => ({
        name: names[String(item.matygia || '')] || ('Sản phẩm ' + item.matygia),
        buy:  parsePriceHH(item.giamua || '0'),
        sell: parsePriceHH(item.giaban || '0'),
        unit: 'nghìn đồng/chì',
        buy_raw: item.giamua, sell_raw: item.giaban,
      }));
      return { success: true, data: goldPrices, update_time: vnNow(), total: goldPrices.length, source: 'Vàng Bạc Hải Hồng' };
    });
    res.json(result);
  } catch (e) { res.json({ success: false, error: e.message }); }
});

// ── NGOC THAM ─────────────────────────────────────────────────────────────────
router.get('/scrape_ngoctham.php', async (req, res) => {
  try {
    const result = await getCached('scrape_ngoctham', 600,
      () => scrapeGiaVangOrgTable('/trong-nuoc/ngoc-tham/', 'Ngọc Thẩm'));
    res.json(result);
  } catch (e) { res.json({ success: false, error: e.message }); }
});

// ── MINH CHAU ─────────────────────────────────────────────────────────────────
router.get('/scrape_minhchau.php', async (req, res) => {
  try {
    const result = await getCached('scrape_minhchau', 600, async () => {
      const { data: html } = await ax.get('https://giavang.org/trong-nuoc/bao-tin-minh-chau/');
      const $ = load(html);
      const rows = $('table').first().find('tr');
      const data = [];
      let currentBrand = '';
      rows.each((i, row) => {
        if (i === 0) return;
        const cells = $(row).find('td, th').map((_, c) => $(c).text().trim()).get();
        if (cells.length >= 4) {
          const brand = cells[0], name = cells[1];
          if (!name || /loại|mua/i.test(name)) return;
          if (brand && !/loại|mua/i.test(brand)) currentBrand = brand;
          data.push({ brand: currentBrand, name, buy: parsePriceNoSep(cells[2]), sell: parsePriceNoSep(cells[3]) });
        } else if (cells.length >= 3) {
          const name = cells[0];
          if (!name || /loại|mua/i.test(name)) return;
          data.push({ brand: currentBrand, name, buy: parsePriceNoSep(cells[1]), sell: parsePriceNoSep(cells[2]) });
        }
      });
      return { success: true, data, total: data.length, updated_at: vnNow(), source: 'Báo Tín Minh Châu' };
    });
    res.json(result);
  } catch (e) { res.json({ success: false, error: e.message }); }
});

// ── MANH HAI ──────────────────────────────────────────────────────────────────
router.get('/scrape_manhhai.php', async (req, res) => {
  try {
    const result = await getCached('scrape_manhhai', 600,
      () => scrapeGiaVangOrgTable('/trong-nuoc/bao-tin-manh-hai/', 'Báo Tín Mạnh Hải'));
    res.json(result);
  } catch (e) { res.json({ success: false, error: e.message }); }
});

// ── GIA BAC ───────────────────────────────────────────────────────────────────
router.get('/scrape_giabac.php', async (req, res) => {
  try {
    const result = await getCached('scrape_giabac', 600, async () => {
      const { data: html } = await ax.get('https://giabac.vn/');
      const $ = load(html);
      const rows = $('#priceTable table tbody tr');
      if (!rows.length) return { success: false, error: 'Không tìm thấy bảng giá #priceTable' };
      const data = [];
      let currentCategory = '';
      rows.each((_, row) => {
        const cells = $(row).find('td');
        const col1  = $(cells[0]).text().trim();
        if ($(cells[0]).attr('colspan') === '4') { currentCategory = col1; return; }
        if (cells.length < 4 || !col1 || col1.length < 3) return;
        data.push({
          category: currentCategory, name: col1, unit: $(cells[1]).text().trim(),
          buy: parsePrice($(cells[2]).text()), sell: parsePrice($(cells[3]).text()),
        });
      });
      return { success: true, data, total: data.length, updated_at: vnNow(), source: 'giabac.vn' };
    });
    res.json(result);
  } catch (e) { res.json({ success: false, error: e.message }); }
});

export default router;
