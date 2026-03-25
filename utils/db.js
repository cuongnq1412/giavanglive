import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR   = join(__dirname, '../data');

export function loadJson(filename, defaults = {}) {
  const file = join(DATA_DIR, filename);
  try {
    if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')) || defaults;
  } catch {}
  return Array.isArray(defaults) ? [...defaults] : { ...defaults };
}

export function saveJson(filename, data) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(join(DATA_DIR, filename), JSON.stringify(data, null, 2), 'utf8');
}
