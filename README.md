# La Testa Altrove — sito

Concept store "Oggetti per menti curiose". Sito statico, veloce, senza framework, con scena 3D in home.

## Avvio
```bash
cd tools && npm install
npm run dev        # sviluppo: http://localhost:8080 (cartella sito/)
npm run build      # produzione: genera dist/ (SITE_URL=https://www.tuodominio.it npm run build)
npm run anteprima  # serve dist/ su http://localhost:8080
npm run modelli    # rigenera i GLB da assets/modelli/sorgenti/*.stl
```
`dist/` si pubblica su qualunque hosting statico (Netlify, Vercel, Cloudflare Pages). Serve la regola "tutte le rotte → /index.html" solo per URL non generati; le pagine note esistono già come file.

## Struttura
| Percorso | Cosa |
|---|---|
| `sito/index.html` | guscio: testata, footer, borsa, tab bar mobile, banner cookie |
| `sito/js/pages.js` | tutte le pagine come template puri (usati anche dal prerender) |
| `sito/js/app.js` | router History API, transizioni, borsa, preferiti, filtri, scatole, gift finder |
| `sito/js/fx.js` | animazioni: intro, testo rivelato, cursore, magnetici, tilt, volo nella borsa, marquee, slot |
| `sito/js/head3d.js` | La Testa 3D (Three.js): busto Meshy cavo, calotta, 6 pensieri in orbita |
| `sito/js/data.js` | **catalogo segnaposto**, Diario, testi info |
| `sito/js/shop.js` | adattatore Shopify (checkout) — da configurare |
| `tools/prerender.mjs` | build: HTML per ogni rotta + meta/OG/JSON-LD + sitemap + robots + JS minificato |
| `assets/modelli/` | STL sorgenti + GLB ottimizzati (vedi licenza) |

## Animazioni (tutte spente con "riduci movimento")
Intro con nome che si "riordina" e calotta che si apre · transizione a iride dal punto del clic · morph della foto dalla card alla scheda prodotto ·
parole che salgono · lettere del titolo che saltano · cursore con etichette · pulsanti magnetici · card con tilt e riflesso ·
filo senape disegnato allo scroll · marquee che accelera con lo scroll · slot machine di Distraimi · volo del prodotto nella borsa ·
scatola regalo che si apre scorrendo · cassetti che scivolano.

## Cosa manca per andare online (non inventato, da fornire)
1. **Prodotti reali** (nome, marchio, prezzo, varianti, foto, «perché è qui»). Oggi sono segnaposto marcati.
2. **Shopify** (o altro provider): approvazione del costo mensile, poi dominio + token Storefront in `sito/js/shop.js` e `variantId` nei prodotti. Il checkout è ospitato dal provider: nessun pagamento passa dal sito. L'adattatore è scritto ma **non testato** senza credenziali.
3. **Dati legali**: ragione sociale, P.IVA, privacy, cookie, condizioni, resi (segnati `[DA COMPLETARE]`, testi da far verificare).
4. **Newsletter**: servizio (es. Shopify Email/Klaviyo) per collegare il modulo.
5. **Licenza modelli Meshy**: vedi `assets/modelli/README.md`.
6. Dominio → `SITE_URL` nella build.

## Qualità verificata
37 rotte, desktop e mobile: 0 errori JS, 0 scroll orizzontale, 1 solo H1 per pagina, 0 violazioni axe WCAG 2 A/AA. Home: CLS 0, JS iniziale ~17 KB gzip, scena 3D caricata dopo (~170 KB gzip).

## Assistente AI «Chiedi alla Testa»
- Sito vero: Cloudflare Worker `assistente-la-testa` (Workers AI, modello Llama 4 Scout, piano gratuito ~120 consigli/giorno).
  URL: https://assistente-la-testa.gully-lumo.workers.dev — il prompt e il catalogo stanno nel Worker (`sito/js/prompt.js` impacchettato).
- Siti ammessi: `*.la-testa-altrove.pages.dev` + variabile ORIGINI (dominio definitivo). Limite: 10 domande/minuto per IP.
- Ripubblicare dopo aver cambiato prodotti o prompt (il token NON va mai nei file):
  `cd tools && CF_TOKEN=... CF_ACC=... ORIGINI=https://www.dominio.it NODE_USE_ENV_PROXY=1 node deploy-assistente.mjs`
- Anteprima su claude.ai: stesso prompt, risponde Claude (capacità `sample`).
