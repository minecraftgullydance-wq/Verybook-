// Template puri (stringhe): usati dal browser e dal prerender Node (tools/prerender.mjs).
import { CASSETTI, PRODOTTI, DISTRAZIONI, GIFT_Q, ARTICOLI, INFO } from './data.js';
import { art } from './art.js';

export const ctx = { favs: [], bag: [], demo: false };
export const eur = (n) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cas = (id) => CASSETTI.find((c) => c.id === id);
export const prod = (id) => PRODOTTI.find((p) => p.id === id);
// Foto reali: file in sito/img/prodotti/, elencati nel campo «foto» del prodotto. Senza foto: illustrazione.
const IMG = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-anteprima') ? 'img/prodotti/' : '/img/prodotti/';
const figura = (p, c, a, alt = '') => p.foto?.length ? `<img src="${IMG}${p.foto[0]}" alt="${esc(alt)}" loading="lazy" decoding="async" width="800" height="1000">` : art(c.glifo, c.colore + a);
const n = (k) => (k === 1 ? '1 reperto' : `${k} reperti`);
const placeholder = '<p class="fascia">Prodotti in arrivo: foto e schede definitive in preparazione. Ordini aperti quando attiviamo il pagamento.</p>';

export const card = (p, i = 0) => {
  const c = cas(p.c);
  return `<li class="reperto" style="--r:${(i % 2 ? 1 : -1) * (0.4 + (i % 3) * 0.3)}deg">
    <a href="/reperto/${p.id}" class="reperto-in" data-cursor="apri" data-morph="${p.id}">
      <span class="fronte"><span class="art" data-art="${p.id}">${figura(p, c, '33')}</span><span class="marca mono">${esc(p.marchio)}</span><span class="nome">${esc(p.nome)}</span><span class="prezzo">${eur(p.prezzo)}${p.varianti.length > 1 ? ` <i class="nvar">· ${p.varianti.length} varianti</i>` : ''}</span>
        ${p.novita ? '<span class="bollo">novità</span>' : ''}${p.disp !== 'disponibile' ? `<span class="bollo b2">${esc(p.disp)}</span>` : ''}</span>
      <span class="retro cartellino"><b>Perché è qui</b><br>${esc(p.perche)}</span>
    </a>
    <button class="cuore" aria-pressed="${ctx.favs.includes(p.id)}" data-fav="${p.id}" aria-label="Preferito: ${esc(p.nome)}">♥</button>
  </li>`;
};
export const grid = (list) => list.length ? `<ul class="reperti">${list.map(card).join('')}</ul>` : '<p class="vuoto">Niente qui. La testa era altrove. Prova un altro filtro.</p>';
const filo = () => '<svg class="filo-mini" viewBox="0 0 200 20" aria-hidden="true"><path d="M0 10 C40 -6,60 26,100 10 S160 -4,200 10" /></svg>';
const frasi = ['Non ti serve. Ma lo vuoi.', 'Una cosa tira l\'altra.', 'Ero venuta solo a dare un\'occhiata.', 'La testa è altrove. Gli occhi qui.', 'Segui il filo. Se lo trovi.', 'Non tutto ha un senso. Per fortuna.'];
const marquee = () => `<div class="marquee" aria-hidden="true"><div class="marquee-in">${[...frasi, ...frasi].map((f) => `<span>${f}</span><i>✦</i>`).join('')}</div></div>`;

const SHOPVIEWS = {
  scoperte: { tag: 'regalo', titolo: 'Le nostre scoperte', sub: 'Cose trovate in giro che non abbiamo saputo lasciare lì.' },
  'fuori-traccia': { tag: 'fuori-traccia', titolo: 'Fuori traccia', sub: 'Insoliti, novità, strade laterali. Qui la logica è in ferie.' },
  'fatto-qui': { tag: 'fatto-qui', titolo: 'Fatto qui', sub: 'Stampe, cartoline e oggetti nostri. Disegnati, sbagliati, rifatti.' },
};
export const filtra = ({ c = '', tag = '', q = '', o = '', solo = false, max = 0 }) => {
  const l = PRODOTTI.filter((p) => (!c || p.c === c) && (!tag || p.tag.includes(tag)) && (!solo || p.disp !== 'su ordinazione') && (!max || p.prezzo <= max) &&
    (!q || (p.nome + p.marchio + p.perche + p.varianti.join(' ')).toLowerCase().includes(q)));
  if (o === 'p+') l.sort((a, b) => a.prezzo - b.prezzo); if (o === 'p-') l.sort((a, b) => b.prezzo - a.prezzo); if (o === 'n') l.sort((a, b) => b.novita - a.novita);
  return l;
};
const sezione = (inner, cls = '') => `<section class="blocco ${cls}"><div class="wrap">${inner}</div></section>`;
const head = (mono, h1, lead) => `<p class="mono" data-in>${mono}</p><h1 class="h2" data-split>${h1}</h1>${lead ? `<p class="lead" data-in>${lead}</p>` : ''}`;

export function render(path) {
  const [a = '', b] = path.replace(/^\/|\/$/g, '').split('/');
  switch (a) {
    case '': return home();
    case 'cassetti': return b && !cas(b) ? nf() : shop({ c: b || '' });
    case 'scoperte': case 'fuori-traccia': case 'fatto-qui': return shop({ view: a });
    case 'reperto': return reperto(b);
    case 'distraimi': return distraimi();
    case 'per-una-testa-che': return regalo();
    case 'scatole': return scatole();
    case 'chi-siamo': return chiSiamo();
    case 'diario': return b ? articolo(b) : diario();
    case 'info': return INFO[b] ? info(b) : nf();
    case 'cassa': return cassa();
    case 'preferiti': return { title: 'Preferiti', desc: 'I tuoi preferiti.', noindex: true, html: sezione(`${head('La tua lista', 'Preferiti', 'Da lasciare in giro, così qualcuno capisce l\'antifona.')}<div id="lista-fav"></div>`) };
    default: return nf();
  }
}

function home() {
  return { title: 'La Testa Altrove — Oggetti per menti curiose', desc: 'Concept store italiano: candele, tè, ceramiche, cartoleria, bijoux e cose che non sapevi di volere. Non tutto ha un senso. Per fortuna.', html: `
  <div class="hero-scroll"><section class="hero" aria-label="Benvenuti">
    <canvas id="testa" aria-hidden="true" data-cursor="trascina"></canvas>
    <div class="hero-testo">
      <p class="mono" data-in>Concept store · Italia</p>
      <h1 class="hero-title"><span class="riga" data-letters>La testa</span> <em class="riga" data-letters>altrove</em></h1>
      <p class="payoff" data-in>Oggetti per menti curiose.<br>Non tutto ha un senso. Per fortuna.</p>
      <div class="hero-cta" data-in><a class="btn btn-blu" data-magnet href="/distraimi">Distraimi</a><a class="btn btn-linea" data-magnet href="/cassetti">Apri i cassetti</a></div>
    </div>
    <p class="hint mono" id="hint" aria-live="polite">Afferra un pensiero. Oppure lascialo girare.</p>
    <nav class="sr-only" aria-label="Cassetti (alternativa alla scena 3D)">${CASSETTI.map((c) => `<a href="/cassetti/${c.id}">${c.nome}</a>`).join('')}</nav>
    <p class="dentro" aria-hidden="true">Benvenuti <em>dentro.</em><span>È un po' in disordine.</span></p>
    <span class="scendi mono" aria-hidden="true">Scorri ↓ per entrare</span>
  </section></div>
  ${marquee()}
  <div class="percorso">
    <svg class="filo" aria-hidden="true" preserveAspectRatio="none"><path id="filo-path" /></svg>
    <section id="cassetti" class="blocco interno"><div class="wrap">
      <p class="mono" data-in>Dentro la testa · i cassetti</p><h2 data-split>Qui dentro c'è tutto. <em>Quasi.</em></h2>
      <ul class="cassettiera">${CASSETTI.map((c, i) => `<li style="--o:${[0, 6, 2, 9, 3, 7][i]}%;--col:${c.colore};--i:${i}" data-in>
        <a href="/cassetti/${c.id}" class="cassetto" data-cursor="apri"><span class="maniglia"></span><span class="cn">${c.nome}</span><span class="cs">${c.sub}</span><span class="ct">${n(PRODOTTI.filter((p) => p.c === c.id).length)}</span></a></li>`).join('')}</ul>
    </div></section>
    ${sezione(`<p class="mono" data-in>Appena arrivati</p><h2 data-split>Reperti <em>freschi</em></h2>
      <p class="lead" data-in>Passa il mouse (o tocca): il cartellino si gira e ti dice perché sta qui.</p>${grid(PRODOTTI.filter((p) => p.novita))}${placeholder}`, 'oliva')}
    <section class="blocco"><div class="wrap duo">
      <div><p class="mono" data-in>Non sai cosa cerchi?</p><h2 data-split>Meglio. <em>Sorprendimi.</em></h2>
        <p class="lead" data-in>Un clic, un oggetto a caso, una frase. Ogni volta una digressione diversa.</p>
        <a class="btn btn-blu" data-magnet href="/distraimi">Distraimi</a></div>
      <div class="cartellino grande" data-in data-tilt><b>PER UNA TESTA CHE…</b><br><br>Tre domande strane, tre oggetti, una scatola.<br><br><a class="btn btn-linea" data-magnet href="/per-una-testa-che">Trova il regalo</a></div>
    </div></section>
    ${sezione(`<div class="duo"><div><p class="mono" data-in>Scatole regalo</p><h2 data-split>Tre cose in una scatola. <em>Il biglietto lo scriviamo noi.</em></h2>
      <a class="btn btn-linea" data-magnet href="/scatole">Componi la scatola</a></div>
      <div class="scatola-anim" aria-hidden="true" data-in><div class="sc-coperchio"></div><div class="sc-corpo"></div><span>✦</span></div></div>`, 'rosa')}
    ${sezione(`<p class="mono" data-in>Dal Diario</p><h2 data-split>Digressioni <em>scritte</em></h2>
      <ul class="articoli">${ARTICOLI.map(artCard).join('')}</ul>`)}
    ${newsletter()}
  </div>` };
}
const artCard = (x) => `<li data-in data-tilt><a href="/diario/${x.slug}" data-cursor="leggi"><span class="mono">${x.occhiello}</span><b>${esc(x.titolo)}</b><span>${esc(x.estratto)}</span></a></li>`;
export const newsletter = () => sezione(`<p class="mono" data-in>La Digressione</p><h2 data-split>Una mail ogni due settimane. <em>Non di più.</em></h2>
  <p class="lead" data-in>1 oggetto, 1 storia, 1 cosa che non c'entra. In regalo: «Il Quaderno delle Distrazioni».</p>
  <form class="news" data-news><label for="em" class="sr-only">Email</label><input id="em" type="email" required placeholder="la-tua@email.it" autocomplete="email">
    <button class="btn btn-senape" data-magnet>Iscrivimi</button>
    <label class="chk consenso"><input type="checkbox" required> Accetto di ricevere la newsletter (<a href="/info/privacy">privacy</a>)</label></form>
  <p class="piccolo" id="news-msg" role="status">Prototipo: nessun dato viene salvato né inviato finché non colleghiamo il servizio newsletter.</p>`, 'bordeaux');

function shop({ c = '', view }) {
  const v = SHOPVIEWS[view], cc = cas(c);
  const titolo = v ? v.titolo : cc ? cc.nome : 'Tutti i cassetti', sub = v ? v.sub : cc ? cc.sub : 'Apri quello che vuoi. Nessuno ti guarda.';
  return { title: titolo, desc: `${titolo}: ${sub}`, html: sezione(`${head(v ? 'Selezione' : 'Cassetti', titolo, sub)}
    <div class="filtri" role="search" data-shop data-tag="${v ? v.tag : ''}" data-in>
      <div class="chips" role="group" aria-label="Categoria">
        <button class="chip" data-c="" aria-pressed="${!c}">Tutto</button>
        ${CASSETTI.map((x) => `<button class="chip" data-c="${x.id}" aria-pressed="${c === x.id}">${x.nome}</button>`).join('')}
      </div>
      <label class="sr-only" for="cerca">Cerca</label><input id="cerca" type="search" placeholder="Cerca un reperto…">
      <label class="sr-only" for="ord">Ordina</label>
      <select id="ord"><option value="">Come capita</option><option value="p+">Prezzo ↑</option><option value="p-">Prezzo ↓</option><option value="n">Novità prima</option></select>
      <label class="sr-only" for="fascia">Prezzo</label><select id="fascia"><option value="">Ogni prezzo</option><option value="10">Pensierini fino a 10 €</option><option value="20">Fino a 20 €</option><option value="40">Fino a 40 €</option></select>
      <label class="chk"><input type="checkbox" id="solo"> solo disponibili subito</label>
    </div>
    <div id="lista" aria-live="polite">${lista(filtra({ c, tag: v?.tag }))}</div>${placeholder}`) };
}
export const lista = (l) => `<p class="conta mono">${n(l.length)}</p>` + grid(l);

function reperto(id) {
  const p = prod(id); if (!p) return nf();
  const c = cas(p.c);
  const corr = PRODOTTI.filter((x) => x.id !== p.id && (x.c === p.c || x.tag.some((t) => p.tag.includes(t)))).slice(0, 3);
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.nome, brand: p.marchio, description: p.perche, sku: p.id,
    offers: { '@type': 'Offer', priceCurrency: 'EUR', price: p.prezzo, availability: p.disp === 'disponibile' ? 'https://schema.org/InStock' : 'https://schema.org/LimitedAvailability' } };
  return { title: p.nome, desc: `${p.nome} — ${p.perche}`.slice(0, 155), jsonld: ld, html: `<article class="blocco scheda"><div class="wrap">
    <a class="indietro mono" href="/cassetti/${c.id}">← ${c.nome}</a>
    <div class="scheda-grid">
      <div class="foto" style="--col:${c.colore}">${p.foto?.length
        ? `<img class="foto-img" data-foto src="${IMG}${p.foto[0]}" alt="${esc(p.nome)}" width="1000" height="920" decoding="async">${p.foto.length > 1 ? `<div class="miniature" role="group" aria-label="Altre foto">${p.foto.map((f, i) => `<button data-thumb="${IMG}${f}" aria-pressed="${!i}" aria-label="Foto ${i + 1}"><img src="${IMG}${f}" alt="" loading="lazy" width="64" height="64"></button>`).join('')}</div>` : ''}`
        : `<span class="art" data-foto>${art(c.glifo, c.colore + '44')}</span><p class="didascalia mono">Illustrazione provvisoria · le foto del prodotto arriveranno a breve</p>`}</div>
      <div class="scheda-testo">
        <p class="mono marca-g" data-in>${esc(p.marchio)}${p.origine ? ` <span>· ${esc(p.origine)}</span>` : ''}</p><h1 class="h2" data-split>${esc(p.nome)}</h1>
        <p class="prezzo-g" data-in>${eur(p.prezzo)} <span class="disp d-${p.disp.replace(/\s/g, '')}">${esc(p.disp)}</span></p>
        ${p.varianti.length ? `<fieldset class="varianti" data-in><legend class="mono">Variante</legend>${p.varianti.map((v, i) => `<label><input type="radio" name="v" value="${esc(v)}" ${i ? '' : 'checked'}><span>${esc(v)}</span></label>`).join('')}</fieldset>` : ''}
        <div class="azioni" data-in><button class="btn btn-corallo" data-magnet data-add="${p.id}">Metti nella borsa</button>
          <button class="btn btn-linea" data-fav="${p.id}" aria-pressed="${ctx.favs.includes(p.id)}">♥ Preferito</button>
          <button class="btn btn-linea" data-share aria-label="Condividi">↗ Condividi</button></div>
        <p class="spedizione mono">Spedizione gratuita da 50 € · Reso entro 14 giorni <span>(condizioni da confermare)</span></p>
        <div class="cartellino" data-in data-tilt><b>REPERTO N. ${p.id.slice(1).padStart(4, '0')}</b><br><b>Perché è qui:</b> ${esc(p.perche)}</div>
        <h2 class="h3">Com'è fatto</h2><ul class="lista">${p.caratteristiche.map((x) => `<li>${esc(x)}</li>`).join('')}<li>Misure: ${esc(p.misure)}</li></ul>
        <h2 class="h3">Come si usa</h2><p>${esc(p.uso)}</p>
        <h2 class="h3">Recensioni</h2><p class="piccolo">Le recensioni arriveranno solo da acquisti verificati. Per ora nessuna, e non ne inventiamo.</p>
      </div>
    </div>
    <h2 class="h2 sep" data-split>Una cosa tira l'altra</h2>${filo()}${grid(corr)}
  </div></article>` };
}

export function distraimi(skip) {
  const pool = PRODOTTI.filter((p) => p.id !== skip);
  const p = pool[Math.floor(Math.random() * pool.length)], c = cas(p.c);
  const frase = DISTRAZIONI[Math.floor(Math.random() * DISTRAZIONI.length)];
  return { title: 'Distraimi', desc: 'Un oggetto a caso, una frase. Ogni clic una digressione.', html: `<section class="blocco distr"><div class="wrap centro">
    <p class="mono">Distrazione n. ${Math.floor(Math.random() * 900 + 100)}</p>
    <h1 class="h2" data-split>${frase}</h1>
    <div class="slot" data-slot="${p.id}"><a class="reperto-grande" href="/reperto/${p.id}" style="--col:${c.colore}" data-morph="${p.id}"><span class="art" data-art="${p.id}">${art(c.glifo, c.colore + '44')}</span><span class="marca mono">${esc(p.marchio)}</span><span class="nome">${esc(p.nome)}</span><span class="prezzo">${eur(p.prezzo)}${p.varianti.length > 1 ? ` <i class="nvar">· ${p.varianti.length} varianti</i>` : ''}</span></a></div>
    <p class="perche">${esc(p.perche)}</p>
    <div class="azioni c"><a class="btn btn-blu" data-magnet href="/distraimi" data-again="${p.id}">Ancora una</a><a class="btn btn-linea" href="/reperto/${p.id}">Guardalo da vicino</a></div>
  </div></section>` };
}

export function regalo(step = 0, ans = []) {
  const base = { title: 'Per una testa che… — Trova il regalo', desc: 'Tre domande strane, tre oggetti, una scatola. Il gift finder de La Testa Altrove.' };
  if (step >= GIFT_Q.length) {
    const [a, b, bud] = ans; const max = +bud;
    let ris = PRODOTTI.filter((p) => p.prezzo <= max && (p.c === a || p.c === b));
    if (ris.length < 3) ris = ris.concat(PRODOTTI.filter((p) => p.prezzo <= max && !ris.includes(p)));
    return { ...base, html: sezione(`${head('Per una testa che…', 'Tre idee. <em>Una scatola.</em>')}${grid(ris.slice(0, 3))}
      <div class="azioni"><button class="btn btn-linea" data-restart>Ricomincia</button><a class="btn btn-senape" href="/scatole">Mettile in una scatola</a></div>${placeholder}`) };
  }
  const Q = GIFT_Q[step];
  return { ...base, html: sezione(`<div class="centro"><div class="passi" aria-hidden="true">${GIFT_Q.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
    <p class="mono">Domanda ${step + 1} di ${GIFT_Q.length}</p><h1 class="h2" data-split>${Q.q}</h1>
    <div class="risposte">${Q.o.map(([t, v], i) => `<button class="risposta" style="--i:${i}" data-gift="${v}">${t}</button>`).join('')}</div></div>`) };
}

function scatole() {
  return { title: 'Scatole regalo — Componi la tua', desc: 'Scegli tre oggetti, li mettiamo in scatola con un biglietto.', html: sezione(`${head('Scatole regalo', 'Componi la <em>scatola</em>', 'Scegli fino a 3 reperti. Scrivi il biglietto. Al resto pensiamo noi.')}
    <div class="builder">
      <div class="builder-scatola" aria-live="polite"><div class="slots" id="slots">${[0, 1, 2].map((i) => `<div class="slot-box" data-slotbox="${i}"><span>${i + 1}</span></div>`).join('')}</div>
        <label for="biglietto" class="mono">Biglietto (max 140)</label><textarea id="biglietto" maxlength="140" rows="3" placeholder="Non ti serve. Ma lo vuoi."></textarea><button type="button" class="btn btn-linea mini-btn" data-scrivi="#biglietto" data-max="140" hidden>✦ Scrivilo tu per me</button>
        <p class="tot">Totale <b id="box-tot">${eur(0)}</b></p><p class="piccolo">Confezione: prezzo da definire [DA COMPLETARE].</p>
        <button class="btn btn-corallo" data-boxadd data-magnet disabled>Metti la scatola nella borsa</button></div>
      <ul class="picker">${PRODOTTI.map((p) => { const c = cas(p.c); return `<li><button class="pick" data-pick="${p.id}" aria-pressed="false">${art(c.glifo, c.colore + '33')}<span>${esc(p.nome)}</span><b>${eur(p.prezzo)}</b></button></li>`; }).join('')}</ul>
    </div>${placeholder}`) };
}

function chiSiamo() {
  return { title: 'Chi siamo', desc: 'La filosofia de La Testa Altrove: non siamo una cosa sola.', html: `<section class="blocco manifesto"><div class="wrap stretto">
    <p class="mono" data-in>Chi siamo</p><h1 class="h2" data-split>Non siamo <em>una cosa sola.</em></h1>
    <p class="lead" data-in>Siamo un negozio per chi entra a cercare una candela ed esce con una cartolina, un tè affumicato e un anello a forma di ingranaggio. Senza sapere bene come.</p>
    <ol class="punti">
      <li data-in><b>La curiosità è un valore.</b> Anche quando non porta da nessuna parte. Soprattutto allora.</li>
      <li data-in><b>Non serve appartenere a uno stile.</b> Puoi amare il vintage francese e i calzini fluo. Nessuno ti chiede coerenza.</li>
      <li data-in><b>Non tutto deve essere utile.</b> Alcune cose servono solo a farti stare bene. Ci sembra già abbastanza.</li>
      <li data-in><b>Scegliamo tutto uno per uno.</b> Ogni oggetto ha un cartellino che spiega perché è qui. Se non sappiamo scriverlo, non entra.</li>
      <li data-in><b>Le cose belle possono essere strane.</b> E ironiche. E inaspettate. Per fortuna.</li>
    </ol>
    <p class="firma" data-in>La Testa Altrove è un progetto di <b>Alessandra Monari</b>.</p>
    <p class="fascia">Storia e luogo del negozio: [DA COMPLETARE con Alessandra — non li inventiamo].</p>
  </div></section>` };
}
function diario() {
  return { title: 'Il Diario', desc: 'Storie di oggetti, idee regalo, piccole guide e digressioni.', html: sezione(`${head('Il Diario', 'Storie, guide e <em>digressioni</em>')}<ul class="articoli grande">${ARTICOLI.map(artCard).join('')}</ul>`) };
}
function articolo(slug) {
  const x = ARTICOLI.find((a) => a.slug === slug); if (!x) return nf();
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: x.titolo, datePublished: x.data, description: x.estratto };
  return { title: x.titolo, desc: x.estratto, jsonld: ld, html: `<article class="blocco"><div class="wrap stretto">
    <a class="indietro mono" href="/diario">← Diario</a><p class="mono" data-in>${x.occhiello} · ${new Date(x.data).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    <h1 class="h2" data-split>${esc(x.titolo)}</h1><p class="lead" data-in>${esc(x.estratto)}</p>
    <div class="corpo">${x.corpo.map((t) => `<p data-in>${esc(t)}</p>`).join('')}</div>
    <p class="fascia">Bozza editoriale del prototipo.</p></div>
    <div class="wrap"><h2 class="h2 sep" data-split>Gli oggetti del racconto</h2>${grid(x.prodotti.map(prod))}</div></article>` };
}
function info(k) {
  const x = INFO[k];
  return { title: x.titolo, desc: `${x.titolo} — La Testa Altrove`, html: sezione(`<nav class="info-nav" aria-label="Informazioni">${Object.entries(INFO).map(([s, v]) => `<a href="/info/${s}" ${s === k ? 'aria-current="page"' : ''}>${v.titolo}</a>`).join('')}</nav>
    ${head('Informazioni', x.titolo)}${x.testo.map((t) => `<p>${esc(t)}</p>`).join('')}
    ${k === 'contatti' ? `<form class="contatto" data-contact><label>Nome<input required autocomplete="name"></label><label>Email<input type="email" required autocomplete="email"></label><label>Messaggio<textarea rows="4" required></textarea></label><button class="btn btn-blu">Invia</button><p class="piccolo" role="status">Prototipo: il modulo non invia ancora nulla.</p></form>` : ''}`) };
}
export function nf() { return { title: 'Qui non c\'è niente', desc: '', noindex: true, html: sezione(`${head('Errore 404', 'Qui non c\'è <em>niente.</em>', 'La testa era altrove. Succede.')}<div class="azioni"><a class="btn btn-blu" href="/distraimi">Distraimi</a><a class="btn btn-linea" href="/">Torna a casa</a></div>`) }; }

export const ROTTE = ['/', '/cassetti', ...CASSETTI.map((c) => `/cassetti/${c.id}`), '/scoperte', '/fuori-traccia', '/fatto-qui', ...PRODOTTI.map((p) => `/reperto/${p.id}`),
  '/distraimi', '/per-una-testa-che', '/scatole', '/chi-siamo', '/diario', ...ARTICOLI.map((a) => `/diario/${a.slug}`), ...Object.keys(INFO).map((k) => `/info/${k}`), '/preferiti'];

/* ---------- cassa (solo dimostrativa nell'anteprima) ---------- */
export const SPED = { soglia: 50, standard: 5.9, express: 9.9 }; // costi di ESEMPIO, da confermare
export const rigaPrezzo = (i) => (i.box ? i.box.reduce((s, id) => s + prod(id).prezzo, 0) : prod(i.id).prezzo) * i.q;
function cassa() {
  const t = { title: 'Cassa', desc: 'Completa l\'ordine.', noindex: true };
  if (!ctx.demo) return { ...t, html: sezione(`${head('Cassa', 'La cassa apre <em>presto</em>', 'Il pagamento si attiva quando colleghiamo Shopify. Per ora puoi riempire la borsa e tornare a trovarci.')}<a class="btn btn-corallo" href="/cassetti">Torna ai cassetti</a>`) };
  if (!ctx.bag.length) return { ...t, html: sezione(`${head('Cassa', 'La borsa è <em>vuota</em>', 'Prima i reperti, poi la cassa.')}<a class="btn btn-corallo" href="/cassetti">Apri i cassetti</a>`) };
  const sub = ctx.bag.reduce((x, i) => x + rigaPrezzo(i), 0);
  const righe = ctx.bag.map((i) => { const nome = i.box ? `Scatola regalo (${i.box.length})` : prod(i.id).nome, c = i.box ? cas('carta') : cas(prod(i.id).c);
    return `<li><span class="mini" style="--col:${c.colore}">${art(c.glifo, c.colore + '33')}<b>${i.q}</b></span><span>${esc(nome)}${i.v ? `<small>${esc(i.v)}</small>` : ''}</span><b>${eur(rigaPrezzo(i))}</b></li>`; }).join('');
  const campo = (id, lab, attr = '', w = '') => `<label class="campo ${w}"><span>${lab}</span><input id="${id}" name="${id}" ${attr}></label>`;
  return { ...t, html: `<section class="blocco cassa"><div class="wrap">
    <p class="avviso-demo mono" data-in>⚠ Anteprima dimostrativa · nessun pagamento reale · i dati non vengono salvati né inviati · usa dati di fantasia</p>
    ${head('Cassa', 'Ultimo <em>passo</em>', 'Quattro tappe e il pacco parte. (Per finta, per ora.)')}
    <ol class="tappe" aria-hidden="true"><li class="on">Contatti</li><li>Indirizzo</li><li>Spedizione</li><li>Pagamento</li></ol>
    <div class="cassa-grid">
      <form class="cassa-form" data-cassa novalidate>
        <fieldset data-tappa="0" data-in><legend><i>1</i> Contatti</legend>
          ${campo('email', 'Email', 'type="email" required autocomplete="email" placeholder="nome@esempio.it"', 'w2')}
          ${campo('tel', 'Telefono per il corriere <small>(facoltativo)</small>', 'type="tel" autocomplete="tel" inputmode="tel"', 'w2')}
        </fieldset>
        <fieldset data-tappa="1" data-in><legend><i>2</i> Indirizzo di spedizione</legend>
          ${campo('nome', 'Nome', 'required autocomplete="given-name"')}${campo('cognome', 'Cognome', 'required autocomplete="family-name"')}
          ${campo('via', 'Via e numero civico', 'required autocomplete="street-address"', 'w2')}
          ${campo('cap', 'CAP', 'required inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code"')}
          ${campo('citta', 'Città', 'required autocomplete="address-level2"')}
          ${campo('prov', 'Provincia', 'required maxlength="2" pattern="[A-Za-z]{2}" placeholder="BO" autocomplete="address-level1"')}
          <label class="campo"><span>Paese</span><input value="Italia" readonly></label>
        </fieldset>
        <fieldset data-tappa="2" data-in><legend><i>3</i> Spedizione</legend>
          <label class="scelta"><input type="radio" name="sped" value="standard" checked><span><b>Standard</b> 3–5 giorni lavorativi</span><em data-costo="standard"></em></label>
          <label class="scelta"><input type="radio" name="sped" value="express"><span><b>Express</b> 1–2 giorni lavorativi</span><em>${eur(SPED.express)}</em></label>
          <p class="piccolo">Costi e tempi di esempio, da confermare.</p>
          <label class="chk"><input type="checkbox" id="regalo-chk"> È un regalo: aggiungi un biglietto scritto a mano</label>
          <div class="regalo-box" hidden><label class="campo w2"><span>Messaggio (max 200)</span><textarea id="msg-regalo" maxlength="200" rows="3"></textarea></label>
            <button type="button" class="btn btn-linea mini-btn" data-scrivi="#msg-regalo" data-max="200" hidden>✦ Scrivilo tu per me</button></div>
        </fieldset>
        <fieldset data-tappa="3" data-in><legend><i>4</i> Pagamento</legend>
          <div class="metodi" role="radiogroup" aria-label="Metodo di pagamento">
            ${[['carta', 'Carta'], ['paypal', 'PayPal'], ['wallet', 'Apple Pay / Google Pay'], ['satispay', 'Satispay']].map(([v, l], i) => `<label class="scelta corta"><input type="radio" name="metodo" value="${v}" ${i ? '' : 'checked'}><span>${l}</span></label>`).join('')}
          </div>
          <div class="carta-demo" data-metodo="carta">
            <div class="carta-viva" aria-hidden="true"><div class="cv-f"><span class="chip"></span><span class="cv-num">4242 4242 4242 4242</span><span class="cv-nome" data-cvnome>NOME COGNOME</span><span class="cv-exp">12/34</span><span class="cv-logo">TEST</span></div><div class="cv-r"><span class="banda"></span><span class="cvc">123</span></div></div>
            <div class="campi-carta">
              ${campo('cc', 'Numero carta', 'value="4242 4242 4242 4242" readonly aria-describedby="nota-carta"', 'w2')}
              ${campo('exp', 'Scadenza', 'value="12/34" readonly')}${campo('cvc', 'CVC', 'value="123" readonly data-cvc')}
            </div>
            <p class="piccolo" id="nota-carta">🔒 Carta di prova bloccata: qui non si possono inserire carte vere. Sul sito vero i dati della carta li raccoglie il modulo sicuro di Shopify Payments e non passano mai dal nostro sito.</p>
          </div>
          <p class="piccolo altro-metodo" hidden>Sul sito vero verrai portato alla pagina sicura del metodo scelto. Si attiva con Shopify.</p>
        </fieldset>
        <button class="btn btn-corallo paga" data-magnet>Paga <span data-tot></span> <small>(simulazione)</small></button>
      </form>
      <aside class="riepilogo" data-in><h2 class="h3">Il tuo ordine</h2><ul>${righe}</ul>
        <dl><dt>Subtotale</dt><dd>${eur(sub)}</dd><dt>Spedizione</dt><dd data-sped></dd><dt class="tot">Totale <small>IVA inclusa</small></dt><dd class="tot" data-tot></dd></dl>
      </aside>
    </div></div></section>` };
}
