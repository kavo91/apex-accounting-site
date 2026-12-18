// Stands in for Caddy in a local recording run: serves the built web app on :8443 and proxies /api.
import https from 'node:https'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.env.FIN_E2E_WEB_ROOT; const [uh, up] = process.env.FIN_E2E_API_UPSTREAM.split(':');
const dir = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.ico':'image/x-icon', '.webmanifest':'application/manifest+json', '.json':'application/json' };
https.createServer({ key: fs.readFileSync(path.join(process.env.DEMO_CERT_DIR || dir,'key.pem')), cert: fs.readFileSync(path.join(process.env.DEMO_CERT_DIR || dir,'cert.pem')) }, (req, res) => {
  if (req.url.startsWith('/api/')) {
    const p = http.request({ host: uh, port: +up, path: req.url, method: req.method, headers: { ...req.headers, 'x-forwarded-proto': 'https' } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    p.on('error', (e) => { res.writeHead(502); res.end(String(e)); }); req.pipe(p); return;
  }
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(8443, '127.0.0.1');
