import { createHash } from 'crypto';
import { loadJson } from './db.js';

export const ADMIN_SALT  = 'giavanglive_admin_salt_2024';
export const ADMIN2_SALT = 'ts_admin2_salt_zerot2';

export const makeToken = (pw, salt) => createHash('sha256').update(pw + salt).digest('hex');

export const getAdminPassword  = () => loadJson('admin_config.json', {}).password        || 'conyeume04';
export const getAdmin2Password = () => loadJson('admin_config.json', {}).admin2_password || 'zerot2dev';

export function adminAuth(req, res, next) {
  const t = req.headers['x-admin-token'] || '';
  if (t !== makeToken(getAdminPassword(), ADMIN_SALT))
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  next();
}

export function admin2Auth(req, res, next) {
  const t = req.headers['x-admin2-token'] || '';
  if (t !== makeToken(getAdmin2Password(), ADMIN2_SALT))
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  next();
}
