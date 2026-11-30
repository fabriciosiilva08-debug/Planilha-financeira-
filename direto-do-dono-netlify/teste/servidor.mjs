// Servidor de teste: arquivos de public/ + a função /api real (armazenamento e login simulados).
import { build } from 'esbuild'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
await build({ entryPoints: ['netlify/functions/api.mts'], bundle: true, format: 'esm', platform: 'node', outfile: 'teste/.api-srv.mjs',
  alias: { '@netlify/blobs': './teste/mock-blobs.js', '@netlify/identity': './teste/mock-identity-srv.js' }, logLevel: 'error' });
globalThis.Netlify = { env: { get: (k) => (k === 'DD_ADMINS' ? 'equipe@teste.com' : '') } };
const { default: api } = await import('./.api-srv.mjs');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    const email = decodeURIComponent((req.headers.cookie || '').match(/(?:^|; )mock_user=([^;]*)/)?.[1] || '');
    globalThis.__user = email ? { id: 'id-' + email.replace(/\W/g, ''), email, roles: [] } : null;
    globalThis.__contas ||= []; if (email && !globalThis.__contas.some((u) => u.email === email)) globalThis.__contas.push({ id: 'id-' + email.replace(/\W/g, ''), email, createdAt: new Date().toISOString(), confirmedAt: email.startsWith('c') ? undefined : new Date().toISOString() });
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await api(new Request('http://localhost' + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), {});
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return; }
  const f = url.pathname === '/auth.js' ? 'teste/mock-auth-browser.js' : path.join('public', url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(8766, () => console.log('servidor de teste na porta 8766'));
