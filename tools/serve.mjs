// Server di sviluppo: serve una cartella con fallback a index.html per le rotte (History API).
import { createServer } from 'node:http'; import { readFile, stat } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const root = process.argv[2] || '../sito', port = +process.argv[3] || 8080;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let f = join(root, p);
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); } catch { f = join(root, 'index.html'); }
  try { const b = await readFile(f); res.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }); res.end(b); }
  catch { const b = await readFile(join(root, 'index.html')); res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(b); }
}).listen(port, () => console.log(`http://localhost:${port}  (${root})`));
