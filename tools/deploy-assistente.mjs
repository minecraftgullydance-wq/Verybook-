// Pubblica il Worker dell'assistente su Cloudflare via API (niente wrangler).
// Uso: CF_TOKEN=... CF_ACC=... [ORIGINI=https://www.dominio.it] NODE_USE_ENV_PROXY=1 node deploy-assistente.mjs
// Il token NON va mai scritto nei file del progetto.
import { build } from 'esbuild';
const { CF_TOKEN, CF_ACC, ORIGINI = '' } = process.env;
if (!CF_TOKEN || !CF_ACC) { console.error('Mancano CF_TOKEN e CF_ACC'); process.exit(1); }
const NOME = 'assistente-la-testa', API = `https://api.cloudflare.com/client/v4/accounts/${CF_ACC}/workers`;
const auth = { Authorization: `Bearer ${CF_TOKEN}` };

const out = await build({ entryPoints: ['worker-assistente.js'], bundle: true, format: 'esm', platform: 'neutral', minify: true, write: false });
const codice = out.outputFiles[0].text;
const meta = { main_module: 'worker.js', compatibility_date: '2025-09-01',
  bindings: [{ type: 'ai', name: 'AI' }, { type: 'plain_text', name: 'ORIGINI', text: ORIGINI },
    { type: 'ratelimit', name: 'LIMITE', namespace_id: '1001', simple: { limit: 10, period: 60 } }] };
const fd = new FormData();
fd.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
fd.append('worker.js', new Blob([codice], { type: 'application/javascript+module' }), 'worker.js');
const r = await fetch(`${API}/scripts/${NOME}`, { method: 'PUT', headers: auth, body: fd }).then((x) => x.json());
if (!r.success) { console.error('Errore pubblicazione:', JSON.stringify(r.errors)); process.exit(1); }
const s = await fetch(`${API}/scripts/${NOME}/subdomain`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: true, previews_enabled: false }) }).then((x) => x.json());
const sub = await fetch(`${API}/subdomain`, { headers: auth }).then((x) => x.json());
console.log(`Pubblicato (${(codice.length / 1024).toFixed(1)} KB). workers.dev: ${s.success ? 'attivo' : JSON.stringify(s.errors)}`);
console.log(`URL: https://${NOME}.${sub.result?.subdomain}.workers.dev`);
