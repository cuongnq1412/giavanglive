import { Router } from 'express';
import { loadJson } from '../utils/db.js';

const router = Router();

router.get('/get_popup_config.php', (req, res) => {
  const config  = loadJson('popup_config.json',  { popups: [], interval_seconds: 5 });
  const traffic = loadJson('traffic_config.json', { enabled: false, splits: {} });

  const globalOn = !!traffic.enabled;

  (config.popups || []).forEach(p => {
    const pid  = p.id || '';
    const sp   = (traffic.splits || {})[pid] || {};
    const spOn = globalOn && !!sp.enabled && !!sp.alt_link;
    p.split = spOn ? {
      enabled:    true,
      alt_link:   sp.alt_link,
      main_ratio: Math.max(1, parseInt(sp.main_ratio) || 8),
      alt_ratio:  Math.max(1, parseInt(sp.alt_ratio)  || 2),
    } : { enabled: false };
  });

  res.json(config);
});

export default router;
