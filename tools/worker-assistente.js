// Cloudflare Worker per l'assistente del sito vero (piano gratuito Workers AI: 10.000 neuroni/giorno).
// NON pubblicato: serve l'account Cloudflare di Alessandra. Passi:
//   1. npm create cloudflare@latest assistente  (oppure dashboard Cloudflare → Workers → Crea)
//   2. incolla questo file, aggiungi in wrangler.toml:  [ai]  binding = "AI"
//   3. imposta ORIGINE qui sotto sul dominio del negozio, pubblica, copia l'URL in sito/js/assistente.js (ASSISTENTE_URL)
// Il modello va verificato nel catalogo Workers AI al momento della pubblicazione.
const ORIGINE = 'https://www.example.com'; // dominio del negozio
const MODELLO = '@cf/meta/llama-3.1-8b-instruct';

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': ORIGINE, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || req.headers.get('Origin') !== ORIGINE) return new Response('Vietato', { status: 403 });
    const corpo = await req.text();
    if (corpo.length > 20000) return new Response('Troppo lungo', { status: 413, headers: cors });
    let prompt; try { prompt = JSON.parse(corpo).prompt; } catch { return new Response('JSON non valido', { status: 400, headers: cors }); }
    if (typeof prompt !== 'string' || !prompt) return new Response('Manca il prompt', { status: 400, headers: cors });
    try {
      const r = await env.AI.run(MODELLO, { messages: [{ role: 'user', content: prompt }], max_tokens: 400 });
      return Response.json({ text: r.response || '' }, { headers: cors });
    } catch {
      return new Response('Assistente non disponibile', { status: 503, headers: cors });
    }
  },
};
