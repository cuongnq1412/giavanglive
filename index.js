import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

import adminRoutes   from './routes/admin.js';
import trafficRoutes from './routes/traffic.js';
import popupRoutes   from './routes/popup.js';
import goldRoutes    from './routes/gold.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app       = express();

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Token, X-Admin2-Token');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Uploads ───────────────────────────────────────────────────────────────────
const uploadsDir = join(__dirname, 'uploads');
if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// ── API Routes (keep .php paths — no React changes needed) ───────────────────
app.use('/api', adminRoutes);
app.use('/api', trafficRoutes);
app.use('/api', popupRoutes);
app.use('/api', goldRoutes);

// ── Production: serve built React app ────────────────────────────────────────
const distDir = join(__dirname, 'dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    return res.sendFile(join(distDir, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n  🟡  API Server  → http://localhost:${PORT}/api/...`);
  console.log(`  ⚛️   React Dev   → http://localhost:5175/\n`);
});
