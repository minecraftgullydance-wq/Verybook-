// Assistente AI «La Testa che consiglia» + generatore di biglietti.
// Sito vero: chiama il Worker Cloudflare (tools/worker-assistente.js), che contiene il prompt e il catalogo.
// Anteprima su claude.ai: usa Claude tramite la capacità «sample» della pagina, con lo stesso prompt.
import { promptConsiglia, promptBiglietto, leggiConsiglio, leggiBiglietto } from './prompt.js';

export const ASSISTENTE_URL = 'https://assistente-la-testa.gully-lumo.workers.dev';

const ANTEPRIMA = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-anteprima');
let motoreP = null;

// Restituisce una funzione (richiesta) => Promise<risultato>, oppure null se l'assistente non è disponibile.
export function motore() {
  motoreP ??= (async () => {
    if (ANTEPRIMA) {
      if (!window.claude?.use) return null;
      try {
        const s = await Promise.race([window.claude.use('sample'), new Promise((r) => setTimeout(() => r(null), 10000))]);
        if (!s) return null;
        const chiedi = async ({ system, user }) => (await s([{ role: 'user', content: `${system}\n\n${user}` }], { modelTier: 'quick', cache: false })).text;
        return async (req) => {
          if (req.tipo === 'biglietto') { const p = promptBiglietto(req); return { testo: leggiBiglietto(await chiedi(p), p.max) }; }
          return leggiConsiglio(await chiedi(promptConsiglia(req.domanda, req.storia)));
        };
      } catch { return null; }
    }
    if (!ASSISTENTE_URL) return null;
    return async (req) => {
      const r = await fetch(ASSISTENTE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) });
      if (!r.ok) throw new Error(r.status === 429 ? 'Troppe domande, riprova tra un minuto.' : 'Assistente non disponibile');
      return r.json();
    };
  })();
  return motoreP;
}

export async function consiglia(domanda, storia = []) {
  const m = await motore(); if (!m) throw new Error('Assistente non disponibile');
  return m({ tipo: 'consiglia', domanda, storia: storia.slice(-6) });
}

export async function biglietto(dati) {
  const m = await motore(); if (!m) throw new Error('Assistente non disponibile');
  return (await m({ tipo: 'biglietto', ...dati })).testo;
}
