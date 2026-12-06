// Assistente AI «La Testa che consiglia» + generatore di biglietti.
// Anteprima su claude.ai: usa Claude tramite la capacità «sample» della pagina.
// Sito vero: chiama ASSISTENTE_URL, una piccola funzione serverless (vedi tools/worker-assistente.js,
// Cloudflare Workers AI, piano gratuito). Senza nessuno dei due l'assistente resta nascosto.
import { PRODOTTI, CASSETTI } from './data.js';

export const ASSISTENTE_URL = null; // es. 'https://assistente.latestaaltrove.workers.dev'

const ANTEPRIMA = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-anteprima');
let motoreP = null;

// Restituisce una funzione (prompt) => Promise<string>, oppure null se non disponibile.
export function motore() {
  motoreP ??= (async () => {
    if (ANTEPRIMA && window.claude?.use) {
      try {
        const s = await Promise.race([window.claude.use('sample'), new Promise((r) => setTimeout(() => r(null), 10000))]);
        if (s) return async (prompt) => (await s(prompt, { modelTier: 'quick', cache: false })).text;
      } catch { /* niente assistente */ }
    }
    if (ASSISTENTE_URL) {
      return async (prompt) => {
        const r = await fetch(ASSISTENTE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) });
        if (!r.ok) throw new Error('Assistente non disponibile');
        return (await r.json()).text;
      };
    }
    return null;
  })();
  return motoreP;
}

const catalogo = () => PRODOTTI.map((p) => `${p.id}|${p.nome}|${p.marchio}|${p.prezzo.toFixed(2)}€|${CASSETTI.find((c) => c.id === p.c).nome}|${p.varianti.join('/')}|${p.perche}`).join('\n');

const VOCE = `Sei «la Testa», l'assistente del concept store italiano La Testa Altrove (di Alessandra Monari): candele, incensi, tisane, cosmetica naturale, ceramiche, bijoux, qualche capo. Tono: caldo, ironico, breve, mai invadente. Scrivi in italiano.`;

// Estrae il primo oggetto JSON da un testo.
function json(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('risposta non valida'); return JSON.parse(t.slice(a, b + 1)); }

export async function consiglia(domanda, storia = []) {
  const m = await motore(); if (!m) throw new Error('Assistente non disponibile');
  const conv = storia.slice(-6).map((x) => `${x.chi === 'io' ? 'Cliente' : 'Testa'}: ${x.testo}`).join('\n');
  const prompt = `${VOCE}
Consiglia SOLO prodotti di questo catalogo (id|nome|marca|prezzo IVA inclusa|reparto|varianti|descrizione). Non inventare prodotti, prezzi, disponibilità, tempi di consegna o sconti. Se la domanda non riguarda il negozio, rispondi con garbo e riporta il discorso sui regali. Se chiedono spedizioni, resi o pagamenti, rimanda alle pagine Info.
CATALOGO:
${catalogo()}
${conv ? `CONVERSAZIONE FINORA:\n${conv}\n` : ''}Cliente: ${domanda}
Rispondi SOLO con JSON: {"testo":"massimo 60 parole","prodotti":["id", "..."]} con da 0 a 3 id del catalogo.`;
  const r = json(await m(prompt));
  return { testo: String(r.testo || '').slice(0, 600), prodotti: (r.prodotti || []).filter((id) => PRODOTTI.some((p) => p.id === id)).slice(0, 3) };
}

export async function biglietto({ perChi, occasione, tono, max = 140, oggetti = [] }) {
  const m = await motore(); if (!m) throw new Error('Assistente non disponibile');
  const prompt = `${VOCE}
Scrivi il testo di un biglietto regalo scritto a mano. Destinatario: ${perChi || 'una persona cara'}. Occasione: ${occasione || 'nessuna in particolare'}. Tono: ${tono || 'affettuoso e spiritoso'}.${oggetti.length ? ` Nella scatola: ${oggetti.join(', ')}.` : ''}
Massimo ${max} caratteri, niente firma, niente virgolette, niente emoji. Rispondi SOLO con il testo del biglietto.`;
  return (await m(prompt)).trim().replace(/^["«»“”]+|["«»“”]+$/g, '').slice(0, max);
}
