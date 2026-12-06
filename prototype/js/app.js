import { CASSETTI, PRODOTTI, DISTRAZIONI, GIFT_Q } from './data.js';
import { art } from './art.js';

const $ = (s, r = document) => r.querySelector(s);
const eur = (n) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cas = (id) => CASSETTI.find((c) => c.id === id);
const prod = (id) => PRODOTTI.find((p) => p.id === id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
let bag = store.get('lta-bag', []), favs = store.get('lta-favs', []);
let head = null, cleanup = [];

/* ---------- componenti ---------- */
const card = (p, i = 0) => {
  const c = cas(p.c);
  return `<li class="reperto" style="--r:${(i % 2 ? 1 : -1) * (0.4 + (i % 3) * 0.3)}deg">
    <a href="#/reperto/${p.id}" class="reperto-in">
      <span class="fronte">${art(c.glifo, c.colore + '33')}<span class="nome">${esc(p.nome)}</span><span class="prezzo">${eur(p.prezzo)}</span>
        ${p.novita ? '<span class="bollo">novità</span>' : ''}${p.disp !== 'disponibile' ? `<span class="bollo b2">${esc(p.disp)}</span>` : ''}</span>
      <span class="retro cartellino"><b>Perché è qui</b><br>${esc(p.perche)}</span>
    </a>
    <button class="cuore" aria-pressed="${favs.includes(p.id)}" data-fav="${p.id}" aria-label="Aggiungi ai preferiti: ${esc(p.nome)}">♥</button>
  </li>`;
};
const grid = (list) => list.length ? `<ul class="reperti">${list.map(card).join('')}</ul>` : '<p class="vuoto">Niente qui. La testa era altrove. Prova un altro filtro.</p>';
const filo = (a, b) => `<svg class="filo-mini" viewBox="0 0 200 20" aria-hidden="true"><path d="M0 10 C40 -6,60 26,100 10 S160 -4,200 10" /></svg>`;

/* ---------- pagine ---------- */
const pages = {
  home() {
    return `
    <section class="hero" aria-label="Benvenuti">
      <canvas id="testa" aria-hidden="true"></canvas>
      <div class="hero-testo">
        <p class="mono">Concept store · Italia · prototipo</p>
        <h1><span>La testa</span> <em>altrove</em></h1>
        <p class="payoff">Oggetti per menti curiose.<br>Non tutto ha un senso. Per fortuna.</p>
        <div class="hero-cta"><a class="btn btn-blu" href="#/distraimi">Distraimi</a><a class="btn btn-linea" href="#/cassetti">Apri i cassetti</a></div>
      </div>
      <p class="hint mono" id="hint" aria-live="polite">Afferra un pensiero. Oppure lascialo girare.</p>
      <nav class="sr-only" aria-label="Cassetti (alternativa alla scena 3D)">${CASSETTI.map((c) => `<a href="#/cassetti/${c.id}">${c.nome}</a>`).join('')}</nav>
      <a class="scroll mono" href="#cassetti">scendi ↓</a>
    </section>

    <div class="percorso">
      <svg class="filo" aria-hidden="true" preserveAspectRatio="none"><path id="filo-path" /></svg>

      <section id="cassetti" class="blocco"><div class="wrap">
        <p class="mono">I cassetti</p><h2>Qui dentro c'è tutto. <em>Quasi.</em></h2>
        <ul class="cassettiera">${CASSETTI.map((c, i) => `<li style="--o:${[0, 6, 2, 9, 3, 7][i]}%;--col:${c.colore}">
          <a href="#/cassetti/${c.id}" class="cassetto"><span class="maniglia"></span><span class="cn">${c.nome}</span><span class="cs">${c.sub}</span><span class="ct">${PRODOTTI.filter((p) => p.c === c.id).length === 1 ? "1 reperto" : PRODOTTI.filter((p) => p.c === c.id).length + " reperti"}</span></a></li>`).join('')}</ul>
      </div></section>

      <section class="blocco oliva"><div class="wrap">
        <p class="mono">Appena arrivati</p><h2>Reperti <em>freschi</em></h2>
        <p class="lead">Passa il mouse (o tocca): il cartellino si gira e ti dice perché sta qui.</p>
        ${grid(PRODOTTI.filter((p) => p.novita))}
        <p class="fascia">⚠ Prodotti, marchi e prezzi sono segnaposto del prototipo.</p>
      </div></section>

      <section class="blocco"><div class="wrap duo">
        <div><p class="mono">Non sai cosa cerchi?</p><h2>Meglio. <em>Sorprendimi.</em></h2>
          <p class="lead">Un clic, un oggetto a caso, una frase. Ogni volta una digressione diversa.</p>
          <a class="btn btn-blu" href="#/distraimi">Distraimi</a></div>
        <div class="cartellino grande"><b>PER UNA TESTA CHE…</b><br><br>Tre domande strane, tre oggetti, una scatola.<br><br><a class="btn btn-linea" href="#/per-una-testa-che">Trova il regalo</a></div>
      </div></section>

      <section class="blocco bordeaux"><div class="wrap">
        <p class="mono">La Digressione</p><h2>Una mail ogni due settimane. <em>Non di più.</em></h2>
        <p class="lead">1 oggetto, 1 storia, 1 cosa che non c'entra. In regalo: «Il Quaderno delle Distrazioni».</p>
        <form class="news" data-news><label for="em" class="sr-only">Email</label><input id="em" type="email" required placeholder="la tua@email.it" autocomplete="email">
          <button class="btn btn-senape">Iscrivimi</button></form>
        <p class="piccolo" id="news-msg">Prototipo: nessun dato viene salvato né inviato.</p>
      </div></section>
    </div>`;
  },

  shop({ id, tag, titolo, sottotitolo }) {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const sel = id || q.get('c') || '';
    return `<section class="blocco"><div class="wrap">
      <p class="mono">${tag ? 'Selezione' : 'Cassetti'}</p><h1 class="h2">${titolo || (sel ? cas(sel).nome : 'Tutti i cassetti')}</h1>
      <p class="lead">${sottotitolo || (sel ? cas(sel).sub : 'Apri quello che vuoi. Nessuno ti guarda.')}</p>
      <div class="filtri" role="search">
        <div class="chips" role="group" aria-label="Categoria">
          <button class="chip" data-c="" aria-pressed="${!sel}">Tutto</button>
          ${CASSETTI.map((c) => `<button class="chip" data-c="${c.id}" aria-pressed="${sel === c.id}">${c.nome}</button>`).join('')}
        </div>
        <label class="sr-only" for="cerca">Cerca</label><input id="cerca" type="search" placeholder="Cerca un reperto…">
        <label class="sr-only" for="ord">Ordina</label>
        <select id="ord"><option value="">Come capita</option><option value="p+">Prezzo ↑</option><option value="p-">Prezzo ↓</option><option value="n">Novità prima</option></select>
        <label class="chk"><input type="checkbox" id="solo"> solo disponibili</label>
      </div>
      <div id="lista" aria-live="polite"></div>
      <p class="fascia">⚠ Prodotti, marchi e prezzi sono segnaposto del prototipo.</p>
    </div></section>`;
  },

  reperto(id) {
    const p = prod(id); if (!p) return pages.nf();
    const c = cas(p.c);
    const corr = PRODOTTI.filter((x) => x.id !== p.id && (x.c === p.c || x.tag.some((t) => p.tag.includes(t)))).slice(0, 3);
    return `<article class="blocco scheda"><div class="wrap">
      <a class="indietro mono" href="#/cassetti/${c.id}">← ${c.nome}</a>
      <div class="scheda-grid">
        <div class="foto" style="--col:${c.colore}">${art(c.glifo, c.colore + '44')}<p class="didascalia mono">Immagine segnaposto · le foto reali arriveranno dallo shooting</p></div>
        <div>
          <p class="mono">${esc(p.marchio)}</p><h1 class="h2">${esc(p.nome)}</h1>
          <p class="prezzo-g">${eur(p.prezzo)} <span class="disp d-${p.disp.replace(/\s/g, '')}">${esc(p.disp)}</span></p>
          ${p.varianti.length ? `<fieldset class="varianti"><legend class="mono">Variante</legend>${p.varianti.map((v, i) => `<label><input type="radio" name="v" value="${esc(v)}" ${i ? '' : 'checked'}><span>${esc(v)}</span></label>`).join('')}</fieldset>` : ''}
          <div class="azioni"><button class="btn btn-corallo" data-add="${p.id}" ${p.disp === 'su ordinazione' ? '' : ''}>Metti nella borsa</button>
            <button class="btn btn-linea" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}">♥ Preferito</button></div>
          <p class="spedizione mono">Spedizione gratuita da 50 € · Reso entro 14 giorni <span>(testi da confermare)</span></p>
          <div class="cartellino"><b>REPERTO N. ${p.id.slice(1).padStart(4, '0')}</b><br><b>Perché è qui:</b> ${esc(p.perche)}</div>
          <h2 class="h3">Com'è fatto</h2><ul class="lista">${p.caratteristiche.map((x) => `<li>${esc(x)}</li>`).join('')}<li>Misure: ${esc(p.misure)}</li></ul>
          <h2 class="h3">Come si usa</h2><p>${esc(p.uso)}</p>
        </div>
      </div>
      <h2 class="h2 sep">Una cosa tira l'altra</h2>${filo()}${grid(corr)}
    </div></article>`;
  },

  distraimi(skip) {
    const pool = PRODOTTI.filter((p) => p.id !== skip);
    const p = pool[Math.floor(Math.random() * pool.length)], c = cas(p.c);
    const frase = DISTRAZIONI[Math.floor(Math.random() * DISTRAZIONI.length)];
    return `<section class="blocco distr"><div class="wrap centro">
      <p class="mono">Distrazione n. ${Math.floor(Math.random() * 900 + 100)}</p>
      <h1 class="h2">${frase}</h1>
      <a class="reperto-grande" href="#/reperto/${p.id}" style="--col:${c.colore}">${art(c.glifo, c.colore + '44')}<span class="nome">${esc(p.nome)}</span><span class="prezzo">${eur(p.prezzo)}</span></a>
      <p class="perche">${esc(p.perche)}</p>
      <div class="azioni c"><a class="btn btn-blu" href="#/distraimi" data-again="${p.id}">Ancora una</a><a class="btn btn-linea" href="#/reperto/${p.id}">Guardalo da vicino</a></div>
    </div></section>`;
  },

  regalo(step = 0, ans = []) {
    if (step >= GIFT_Q.length) {
      const [a, b, bud] = ans; const max = +bud;
      let ris = PRODOTTI.filter((p) => p.prezzo <= max && (p.c === a || p.c === b));
      if (ris.length < 3) ris = ris.concat(PRODOTTI.filter((p) => p.prezzo <= max && !ris.includes(p)));
      return `<section class="blocco"><div class="wrap"><p class="mono">Per una testa che…</p><h1 class="h2">Tre idee. <em>Una scatola.</em></h1>
        ${grid(ris.slice(0, 3))}<div class="azioni"><button class="btn btn-linea" data-restart>Ricomincia</button></div>
        <p class="fascia">⚠ Prototipo: le gift box personalizzabili arriveranno con Shopify.</p></div></section>`;
    }
    const Q = GIFT_Q[step];
    return `<section class="blocco"><div class="wrap centro"><p class="mono">Domanda ${step + 1} di ${GIFT_Q.length}</p><h1 class="h2">${Q.q}</h1>
      <div class="risposte">${Q.o.map(([t, v]) => `<button class="risposta" data-gift="${v}">${t}</button>`).join('')}</div></div></section>`;
  },

  info(titolo, testo) {
    return `<section class="blocco"><div class="wrap stretto"><h1 class="h2">${titolo}</h1><p class="lead">${testo}</p>
      <p class="fascia">Pagina non ancora scritta nel prototipo. Verrà redatta nella Fase 4 con i dati reali del negozio (nessun dato aziendale inventato).</p></div></section>`;
  },
  nf() { return pages.info('Qui non c\'è niente.', 'La testa era altrove. <a href="#/">Torna a casa</a>.'); },
};

/* ---------- router ---------- */
let giftState = { step: 0, ans: [] };
function route() {
  const h = location.hash.replace(/^#\/?/, '').split('?')[0], [a, b] = h.split('/');
  cleanup.forEach((f) => f()); cleanup = []; head?.dispose(); head = null;
  const main = $('#main'); let html, after;
  switch (a) {
    case '': html = pages.home(); after = initHome; break;
    case 'cassetti': html = pages.shop({ id: b }); after = initShop; break;
    case 'scoperte': html = pages.shop({ tag: 'regalo', titolo: 'Le nostre scoperte', sottotitolo: 'Cose che abbiamo trovato in giro e non abbiamo saputo lasciare lì.' }); after = initShop; break;
    case 'fuori-traccia': html = pages.shop({ tag: 'fuori-traccia', titolo: 'Fuori traccia', sottotitolo: 'Insoliti, novità, strade laterali.' }); after = initShop; break;
    case 'fatto-qui': html = pages.shop({ tag: 'fatto-qui', titolo: 'Fatto qui', sottotitolo: 'Stampe, cartoline e oggetti nostri.' }); after = initShop; break;
    case 'reperto': html = pages.reperto(b); break;
    case 'distraimi': html = pages.distraimi(); break;
    case 'per-una-testa-che': giftState = { step: 0, ans: [] }; html = pages.regalo(); break;
    case 'scatole': html = pages.info('Scatole regalo', 'Combinazioni curate, con biglietto scritto da noi.'); break;
    case 'chi-siamo': html = pages.info('Chi siamo', 'La filosofia di un negozio con la testa altrove.'); break;
    case 'diario': html = pages.info('Il Diario', 'Storie di oggetti, idee regalo, digressioni.'); break;
    case 'info': html = pages.info('Informazioni', 'Spedizioni, resi, pagamenti, privacy, cookie, contatti.'); break;
    case 'preferiti': html = `<section class="blocco"><div class="wrap"><h1 class="h2">Preferiti</h1>${grid(favs.map(prod).filter(Boolean))}</div></section>`; break;
    default: html = pages.nf();
  }
  const apply = () => { main.innerHTML = html; main.focus({ preventScroll: true }); window.scrollTo(0, 0); after?.(); document.title = `${$('h1', main)?.textContent.replace(/\s+/g, ' ').trim() || 'La Testa Altrove'} · La Testa Altrove (prototipo)`; markNav(a); };
  if (document.startViewTransition && !reduced) document.startViewTransition(apply); else apply();
}
function markNav(a) { document.querySelectorAll('[data-nav]').forEach((l) => l.setAttribute('aria-current', l.dataset.nav === a ? 'page' : 'false')); }

/* ---------- home ---------- */
async function initHome() {
  const canvas = $('#testa'), hint = $('#hint');
  const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  const lowPower = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2;
  if (!gl || reduced || lowPower) { canvas.replaceWith(Object.assign(document.createElement('div'), { className: 'testa-fallback', innerHTML: fallbackArt() })); }
  else {
    const { initHead } = await import('./head3d.js');
    head = initHead(canvas, CASSETTI, { lowPower, onPick: (id) => { location.hash = `#/cassetti/${id}`; },
      onDistracted: () => { hint.textContent = 'La testa è altrove. Lei, almeno.'; setTimeout(() => (hint.textContent = 'Afferra un pensiero. Oppure lascialo girare.'), 2800); } });
    canvas.addEventListener('hover', (e) => { if (e.detail) hint.textContent = `Pensiero: ${cas(e.detail.id).nome} — clicca per aprire`; });
    const onScroll = () => head?.setProgress(Math.min(scrollY / innerHeight, 1) * 0.8);
    addEventListener('scroll', onScroll, { passive: true }); cleanup.push(() => removeEventListener('scroll', onScroll));
  }
  initFilo(); bindNews();
}
function fallbackArt() {
  return `<svg viewBox="0 0 300 300" role="img" aria-label="Busto con la calotta aperta e oggetti in orbita"><ellipse cx="150" cy="270" rx="70" ry="12" fill="#1E1416" opacity=".3"/><rect x="118" y="190" width="64" height="70" rx="10" fill="#F3EAD7"/><ellipse cx="150" cy="130" rx="62" ry="72" fill="#F3EAD7"/><path d="M96 78 Q150 20 214 56 L200 80 Q150 46 112 92z" fill="#F3EAD7" stroke="#1E1416" stroke-width="3"/><path d="M130 118h18M160 118h18" stroke="#1E1416" stroke-width="4" stroke-linecap="round"/><path d="M152 125v26l-9 3" fill="none" stroke="#1E1416" stroke-width="3"/>${[['#D9A62E', 40, 60], ['#D4A3A0', 240, 90], ['#5C5F2E', 55, 190], ['#2B3FD6', 250, 200], ['#E8573C', 150, 20]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}" stroke="#1E1416" stroke-width="3"/>`).join('')}</svg>`;
}
function initFilo() {
  const box = $('.percorso'), svg = $('.filo'), path = $('#filo-path'); if (!box || reduced) return;
  const draw = () => {
    const w = box.clientWidth, h = box.clientHeight; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let d = `M ${w * .1} 0`; const n = 6; for (let i = 1; i <= n; i++) d += ` S ${i % 2 ? w * .92 : w * .06} ${(h / n) * (i - .5)}, ${w * (i % 2 ? .5 : .55)} ${(h / n) * i}`;
    path.setAttribute('d', d); const L = path.getTotalLength(); path.style.strokeDasharray = L; return L;
  };
  let L = draw();
  const on = () => { const r = box.getBoundingClientRect(); const p = Math.min(Math.max((innerHeight * .7 - r.top) / r.height, 0), 1); path.style.strokeDashoffset = L * (1 - p); };
  const rs = () => { L = draw(); on(); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', rs); on();
  cleanup.push(() => { removeEventListener('scroll', on); removeEventListener('resize', rs); });
}

/* ---------- shop ---------- */
function initShop() {
  const root = $('#main'); const st = { c: $('.chip[aria-pressed="true"]')?.dataset.c || '', q: '', o: '', solo: false };
  const tagMap = { 'Le nostre scoperte': 'regalo', 'Fuori traccia': 'fuori-traccia', 'Fatto qui': 'fatto-qui' };
  const tag = tagMap[$('h1', root)?.textContent];
  const paint = () => {
    let l = PRODOTTI.filter((p) => (!st.c || p.c === st.c) && (!tag || p.tag.includes(tag)) && (!st.solo || p.disp !== 'su ordinazione') &&
      (!st.q || (p.nome + p.marchio + p.perche).toLowerCase().includes(st.q)));
    if (st.o === 'p+') l.sort((a, b) => a.prezzo - b.prezzo); if (st.o === 'p-') l.sort((a, b) => b.prezzo - a.prezzo); if (st.o === 'n') l.sort((a, b) => b.novita - a.novita);
    $('#lista').innerHTML = `<p class="conta mono">${l.length} reperti</p>` + grid(l);
  };
  root.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { st.c = b.dataset.c; root.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); paint(); }));
  $('#cerca').addEventListener('input', (e) => { st.q = e.target.value.trim().toLowerCase(); paint(); });
  $('#ord').addEventListener('change', (e) => { st.o = e.target.value; paint(); });
  $('#solo').addEventListener('change', (e) => { st.solo = e.target.checked; paint(); });
  paint();
}

/* ---------- borsa / preferiti / news ---------- */
const bagEl = () => $('#borsa');
function renderBag() {
  const tot = bag.reduce((s, i) => s + prod(i.id).prezzo * i.q, 0), n = bag.reduce((s, i) => s + i.q, 0);
  document.querySelectorAll('[data-bagcount]').forEach((e) => (e.textContent = n));
  const manca = Math.max(50 - tot, 0);
  const sugg = bag.length ? PRODOTTI.find((p) => !bag.some((i) => i.id === p.id) && p.prezzo <= Math.max(manca, 12) + 6 && p.c !== prod(bag[0].id).c) : null;
  bagEl().querySelector('.borsa-corpo').innerHTML = bag.length ? `
    <ul>${bag.map((i) => { const p = prod(i.id); return `<li><span>${esc(p.nome)}${i.v ? ` <small>(${esc(i.v)})</small>` : ''}</span><span class="q"><button data-q="${i.id}|-1" aria-label="Meno">−</button>${i.q}<button data-q="${i.id}|1" aria-label="Più">+</button></span><b>${eur(p.prezzo * i.q)}</b></li>`; }).join('')}</ul>
    <p class="tot">Totale <b>${eur(tot)}</b></p>
    <p class="mono ship">${manca ? `Ti mancano ${eur(manca)} per la spedizione gratuita.` : 'Spedizione gratuita. Bravə.'}</p>
    ${sugg ? `<p class="sugg">Una cosa tira l'altra: <a href="#/reperto/${sugg.id}" data-close>${esc(sugg.nome)}</a> (${eur(sugg.prezzo)})</p>` : ''}
    <button class="btn btn-corallo" disabled>Vai al pagamento</button>
    <p class="piccolo">Prototipo: il pagamento verrà gestito da Shopify Checkout, solo dopo configurazione delle credenziali. Nessun pagamento reale.</p>` : '<p class="vuoto">La borsa è vuota. La testa, no.</p>';
}
function toggleBag(open) { const b = bagEl(); b.classList.toggle('aperta', open); b.setAttribute('aria-hidden', !open); b.inert = !open; $('#velo').hidden = !open; if (open) b.querySelector('.chiudi').focus(); }
function bindNews() { const f = $('[data-news]'); f?.addEventListener('submit', (e) => { e.preventDefault(); $('#news-msg').textContent = 'Fatto. (Per finta: è un prototipo.) Grazie di essere qui.'; f.reset(); }); }
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200); }

document.addEventListener('click', (e) => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.dataset.add) { const v = $('input[name="v"]:checked')?.value || ''; const ex = bag.find((i) => i.id === t.dataset.add && i.v === v); ex ? ex.q++ : bag.push({ id: t.dataset.add, q: 1, v }); store.set('lta-bag', bag); renderBag(); toast('Nella borsa. Una cosa tira l\'altra.'); }
  if (t.dataset.q) { const [id, d] = t.dataset.q.split('|'); const it = bag.find((i) => i.id === id); it.q += +d; if (it.q <= 0) bag = bag.filter((i) => i !== it); store.set('lta-bag', bag); renderBag(); }
  if (t.dataset.fav) { const id = t.dataset.fav; favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]; store.set('lta-favs', favs); document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', favs.includes(id))); toast(favs.includes(id) ? 'Tra i preferiti.' : 'Tolto dai preferiti.'); e.preventDefault(); }
  if (t.dataset.gift) { giftState.ans.push(t.dataset.gift); giftState.step++; $('#main').innerHTML = pages.regalo(giftState.step, giftState.ans); $('#main').focus({ preventScroll: true }); }
  if (t.dataset.restart !== undefined) { giftState = { step: 0, ans: [] }; $('#main').innerHTML = pages.regalo(); }
  if (t.dataset.again) { e.preventDefault(); const m = $('#main'); const go = () => { m.innerHTML = pages.distraimi(t.dataset.again); }; document.startViewTransition && !reduced ? document.startViewTransition(go) : go(); }
  if (t.matches('[data-openbag]')) toggleBag(true);
  if (t.matches('.chiudi,[data-close]')) toggleBag(false);
});
$('#velo').addEventListener('click', () => toggleBag(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleBag(false); });
addEventListener('hashchange', () => { toggleBag(false); route(); });
bagEl().inert = true; renderBag(); route();
