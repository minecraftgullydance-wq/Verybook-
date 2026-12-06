// Cloudflare Worker dell'assistente «la Testa» (Workers AI, piano gratuito).
// Il prompt e il catalogo stanno qui dentro (impacchettati da tools/deploy-assistente.mjs): il browser manda solo la domanda.
// Pubblicazione: CF_TOKEN=... CF_ACC=... node deploy-assistente.mjs
import { promptConsiglia, promptBiglietto, leggiConsiglio, leggiBiglietto } from '../sito/js/prompt.js';

const MODELLO = '@cf/meta/llama-4-scout-17b-16e-instruct';

const visti = new Map();
function troppe(ip, max = 10, finestra = 60000) {
  const ora = Date.now(), v = (visti.get(ip) || []).filter((t) => ora - t < finestra);
  v.push(ora); visti.set(ip, v);
  if (visti.size > 5000) visti.clear();
  return v.length > max;
}

export default {
  async fetch(req, env) {
    const origine = req.headers.get('Origin') || '';
    const ammesse = (env.ORIGINI || '').split(',').map((s) => s.trim()).filter(Boolean);
    const ok = ammesse.includes('*') || ammesse.includes(origine) || /^https:\/\/([a-z0-9-]+\.)?la-testa-altrove\.pages\.dev$/.test(origine);
    const cors = { 'Access-Control-Allow-Origin': ok ? origine || '*' : 'null', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: cors });
    if (req.method !== 'POST') return new Response('Solo POST', { status: 405, headers: cors });
    if (!ok) return new Response('Origine non ammessa', { status: 403, headers: cors });

    // Limite per persona (IP): evita abusi della quota gratuita. Due livelli: binding Cloudflare + memoria dell'istanza.
    const ip = req.headers.get('CF-Connecting-IP') || 'anon';
    if (troppe(ip)) return Response.json({ errore: 'Troppe domande, riprova tra un minuto.' }, { status: 429, headers: cors });
    if (env.LIMITE) {
      const { success } = await env.LIMITE.limit({ key: ip });
      if (!success) return Response.json({ errore: 'Troppe domande, riprova tra un minuto.' }, { status: 429, headers: cors });
    }
    const corpo = await req.text();
    if (corpo.length > 8000) return new Response('Richiesta troppo lunga', { status: 413, headers: cors });
    let d; try { d = JSON.parse(corpo); } catch { return new Response('JSON non valido', { status: 400, headers: cors }); }

    try {
      if (d.tipo === 'biglietto') {
        const p = promptBiglietto(d);
        const t = await chiama(env, p, 200);
        return Response.json({ testo: leggiBiglietto(t, p.max) }, { headers: cors });
      }
      if (d.tipo === 'consiglia' && typeof d.domanda === 'string' && d.domanda.trim()) {
        const t = await chiama(env, promptConsiglia(d.domanda, d.storia), 350);
        return Response.json(leggiConsiglio(t), { headers: cors });
      }
      return new Response('Richiesta non valida', { status: 400, headers: cors });
    } catch {
      return Response.json({ errore: 'La testa è altrove: riprova tra poco.' }, { status: 503, headers: cors });
    }
  },
};

async function chiama(env, { system, user }, max_tokens) {
  const r = await env.AI.run(MODELLO, { messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens, temperature: 0.6 });
  return typeof r.response === 'string' ? r.response : r.choices?.[0]?.message?.content || JSON.stringify(r.response ?? '');
}
