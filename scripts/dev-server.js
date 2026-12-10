#!/usr/bin/env node
// Local dev server: serves the static site and runs the /api functions the same way Vercel does.
// Usage: npm run dev   (reads .env from the project root)
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 5173);

// minimal .env loader (KEY=value, # comments)
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };

function apiHandler(name) {
  if (!/^[a-z0-9-]+$/.test(name)) return null;
  const file = path.join(ROOT, 'api', `${name}.js`);
  return fs.existsSync(file) ? require(file) : null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  // Vercel-style response helpers
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); return res; };

  if (url.pathname.startsWith('/api/')) {
    const fn = apiHandler(url.pathname.slice(5).replace(/\/$/, ''));
    if (!fn) return res.status(404).json({ error: 'Not found' });
    req.query = Object.fromEntries(url.searchParams);
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > 1e6) return res.status(413).json({ error: 'Too large' }); }
    try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = raw; }
    try { await fn(req, res); } catch (e) { console.error(e); if (!res.headersSent) res.status(500).json({ error: 'Server error' }); }
    return;
  }

  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  const blocked = !file.startsWith(ROOT) || /[\\/]\.(env|git)/.test(file) || file.includes(`${path.sep}api${path.sep}`) || file.includes(`${path.sep}scripts${path.sep}`);
  if (blocked || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store'); // dev only: always serve the latest CSS/JS
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, () => {
  const has = (k) => (process.env[k] ? 'set' : 'missing');
  console.log(`\n  HypeCartel running at http://localhost:${PORT}\n`);
  console.log(`  Qikink   ${process.env.QIKINK_ENV || 'sandbox'} · client id ${has('QIKINK_CLIENT_ID')} · secret ${has('QIKINK_CLIENT_SECRET')}`);
  console.log(`  Razorpay key ${has('RAZORPAY_KEY_ID')} · secret ${has('RAZORPAY_KEY_SECRET')}`);
  console.log(`  Signing  ${has('ORDER_SIGNING_SECRET')}\n`);
});
