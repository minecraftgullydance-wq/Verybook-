// Server di prova che imita un CSP restrittivo (come una sandbox): niente wasm, connect solo 'self'.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join } from 'node:path';
const root = process.argv[2], port = +process.argv[3];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'";
createServer(async (q, r) => { const p = new URL(q.url, 'http://x').pathname; const f = join(root, p === '/' ? 'index.html' : p);
  try { const b = await readFile(f); r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Content-Security-Policy': CSP }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(port);
