import { PRODOTTI } from './data.js';
import { render, ctx, eur, esc, prod, cas, grid, lista, filtra, distraimi, regalo, SPED } from './pages.js';
import { motore, consiglia, biglietto } from './assistente.js';
import { art } from './art.js';
import { sfx, toggleSuono, initSuono } from './suono.js';
import { reduced, intro, reveal, cursor, magnetsAndTilt, marquee, flyToBag, slot, scatolaScroll, smooth, parallax, microInterazioni, coriandoli } from './fx.js';
import { checkoutAttivo, creaCheckout } from './shop.js';

const $ = (s, r = document) => r.querySelector(s);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
// Anteprima (claude.ai): niente cambi di URL, si naviga solo dentro la pagina.
const ANTEPRIMA = document.documentElement.hasAttribute('data-anteprima');
let corrente = ANTEPRIMA ? '/' : location.pathname;
let bag = store.get('lta-bag', []).filter((i) => i.box || prod(i.id)); ctx.favs = store.get('lta-favs', []); ctx.demo = ANTEPRIMA;
let aiOk = false;
let head = null, cleanup = [], giftState = { step: 0, ans: [] }, box = [];
const main = $('#main');

/* ---------- router (History API) ---------- */
function paint(path, first) {
  cleanup.forEach((f) => f()); cleanup = []; head?.dispose(); head = null;
  ctx.bag = bag;
  const r = render(path);
  main.innerHTML = r.html;
  if (aiOk) main.querySelectorAll('[data-scrivi]').forEach((b) => (b.hidden = false));
  document.title = `${r.title.includes('La Testa Altrove') ? r.title : r.title + ' · La Testa Altrove'}`;
  $('meta[name=description]').setAttribute('content', r.desc || '');
  document.querySelectorAll('[data-nav]').forEach((l) => l.setAttribute('aria-current', path.startsWith('/' + l.dataset.nav) ? 'page' : 'false'));
  if (!first) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  const seg = path.split('/')[1] || '';
  ({ '': initHome, cassetti: initShop, scoperte: initShop, 'fuori-traccia': initShop, 'fatto-qui': initShop, distraimi: () => slot(main), preferiti: initFav, scatole: initBox, cassa: initCassa, 'per-una-testa-che': () => { giftState = { step: 0, ans: [] }; } })[seg]?.();
  reveal(main); parallax(main);
}
function go(url, { x = innerWidth / 2, y = innerHeight / 2, morph = null, push = true } = {}) {
  const u = new URL(url, location.origin);
  if (u.pathname === corrente && push) { if (u.hash) $(u.hash)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
  corrente = u.pathname;
  if (push && !ANTEPRIMA) history.pushState({}, '', u.pathname + u.search);
  toggleBag(false);
  if (push) sfx('pagina');
  const swap = () => paint(u.pathname);
  if (reduced) return swap();
  if (!morph && push) return tenda(render(u.pathname).title.split(' — ')[0], swap);
  if (!document.startViewTransition) return swap();
  const de = document.documentElement;
  de.style.setProperty('--cx', `${x}px`); de.style.setProperty('--cy', `${y}px`);
  de.dataset.vt = !push ? 'fade' : morph ? 'morph' : 'iris';
  if (morph) morph.style.viewTransitionName = 'foto';
  const t = document.startViewTransition(swap);
  t.finished.finally(() => { delete de.dataset.vt; });
}
// Tenda: tre strati (senape, corallo, bordeaux) salgono con il bordo curvo come un liquido, la pagina vecchia arretra;
// sull'ultimo strato compare il nome della pagina e passa il filo; poi gli strati escono verso l'alto e la nuova pagina sale.
let tendaAttiva = null;
async function tenda(label, swap) {
  if (tendaAttiva) { swap(); return; }
  const c = document.createElement('div'); c.className = 'tenda'; c.setAttribute('aria-hidden', 'true');
  let k = 0; const testo = `<p>${label.split(' ').map((w) => `<b class="tw">${[...w].map((ch) => `<span style="--i:${k++}">${esc(ch)}</span>`).join('')}</b>`).join(' ')}</p><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 60 C200 0,300 100,500 50 S800 0,1000 55"/></svg>`;
  c.innerHTML = `<i class="tl t1"></i><i class="tl t2"></i><div class="tl t3">${testo}</div>`;
  document.body.append(c); tendaAttiva = c;
  const L = [...c.querySelectorAll('.tl')], E = 'cubic-bezier(.76,0,.24,1)', curva = '18vh';
  const su = (el, i) => el.animate([{ transform: 'translateY(100%)', borderRadius: `50% 50% 0 0 / ${curva} ${curva} 0 0` }, { transform: 'translateY(0)', borderRadius: '0 0 0 0 / 0 0 0 0' }],
    { duration: 760, delay: i * 85, easing: E, fill: 'both' });
  const via = (el, i) => el.animate([{ transform: 'translateY(0)', borderRadius: '0 0 0 0 / 0 0 0 0' }, { transform: 'translateY(-100%)', borderRadius: `0 0 50% 50% / 0 0 ${curva} ${curva}` }],
    { duration: 820, delay: i * 85, easing: E, fill: 'both' });
  const esce = main.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-7vh) scale(.94)', opacity: .35 }], { duration: 800, easing: E, fill: 'forwards' });
  await Promise.all(L.map((el, i) => su(el, i).finished));
  esce.cancel(); swap(); c.classList.add('piena');
  await new Promise((r) => setTimeout(r, 420));
  main.animate([{ transform: 'translateY(14vh) scale(1.03)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 160, easing: 'cubic-bezier(.2,.9,.1,1)', fill: 'backwards' });
  await Promise.all([...L].reverse().map((el, i) => via(el, i).finished));
  c.remove(); tendaAttiva = null;
}
addEventListener('popstate', () => { if (!ANTEPRIMA) go(location.pathname, { push: false }); });

/* ---------- home ---------- */
async function initHome() {
  const canvas = $('#testa'), hint = $('#hint');
  const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  const lowPower = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2;
  if (!gl || reduced || lowPower) $('.hero-scroll')?.classList.add('statico');
  if (!gl || reduced || lowPower) canvas.replaceWith(Object.assign(document.createElement('div'), { className: 'testa-fallback', innerHTML: fallbackArt() }));
  else {
    const { initHead } = await import('./head3d.js');
    if (!canvas.isConnected) return;
    const { CASSETTI } = await import('./data.js');
    head = initHead(canvas, CASSETTI, { lowPower, onPick: (id) => go(`/cassetti/${id}`),
      onDistracted: () => { hint.textContent = 'La testa è altrove. Lei, almeno.'; setTimeout(() => (hint.textContent = 'Afferra un pensiero. Oppure lascialo girare.'), 2800); } });
    canvas.addEventListener('hover', (e) => { if (e.detail) hint.textContent = `${cas(e.detail.id).nome} — clicca per aprire il cassetto`; });
    canvas.addEventListener('click', (e) => { lastPointer = e; });
    const wrap = $('.hero-scroll'), hero = $('.hero');
    const onScroll = () => { const r = wrap.getBoundingClientRect(), p = Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1);
      hero.style.setProperty('--p', p.toFixed(4)); head?.setProgress(p); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true }); cleanup.push(() => removeEventListener('scroll', onScroll));
  }
  initFilo(); marquee(main, cleanup); scatolaScroll(main, cleanup);
}
let lastPointer = null;
function fallbackArt() {
  return `<svg viewBox="0 0 300 300" role="img" aria-label="Busto con la calotta aperta e oggetti in orbita"><ellipse cx="150" cy="270" rx="70" ry="12" fill="#1E1416" opacity=".3"/><rect x="118" y="190" width="64" height="70" rx="10" fill="#F3EAD7"/><ellipse cx="150" cy="130" rx="62" ry="72" fill="#F3EAD7"/><path d="M96 78 Q150 20 214 56 L200 80 Q150 46 112 92z" fill="#F3EAD7" stroke="#1E1416" stroke-width="3"/><path d="M130 118h18M160 118h18" stroke="#1E1416" stroke-width="4" stroke-linecap="round"/><path d="M152 125v26l-9 3" fill="none" stroke="#1E1416" stroke-width="3"/>${[['#D9A62E', 40, 60], ['#D4A3A0', 240, 90], ['#5C5F2E', 55, 190], ['#2B3FD6', 250, 200], ['#E8573C', 150, 20]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}" stroke="#1E1416" stroke-width="3"/>`).join('')}</svg>`;
}
function initFilo() {
  const box = $('.percorso'), svg = $('.filo'), path = $('#filo-path'); if (!box || reduced) return;
  const draw = () => { const w = box.clientWidth, h = box.clientHeight; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let d = `M ${w * .1} 0`; const n = 8; for (let i = 1; i <= n; i++) d += ` S ${i % 2 ? w * .94 : w * .04} ${(h / n) * (i - .5)}, ${w * (i % 2 ? .5 : .55)} ${(h / n) * i}`;
    path.setAttribute('d', d); const L = path.getTotalLength(); path.style.strokeDasharray = L; return L; };
  let L = draw();
  const on = () => { const r = box.getBoundingClientRect(); const p = Math.min(Math.max((innerHeight * .75 - r.top) / r.height, 0), 1); path.style.strokeDashoffset = L * (1 - p); };
  const rs = () => { L = draw(); on(); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', rs); on();
  const ro = new ResizeObserver(rs); ro.observe(box);
  cleanup.push(() => { removeEventListener('scroll', on); removeEventListener('resize', rs); ro.disconnect(); });
}

/* ---------- shop ---------- */
function initShop() {
  const f = $('[data-shop]'); const st = { c: $('.chip[aria-pressed="true"]')?.dataset.c || '', tag: f.dataset.tag, q: '', o: '', solo: false };
  const upd = () => { const l = $('#lista'); const swap = () => { l.innerHTML = lista(filtra(st)); reveal(l); parallax(main); };
    document.startViewTransition && !reduced ? (document.documentElement.dataset.vt = 'lista', document.startViewTransition(swap).finished.finally(() => delete document.documentElement.dataset.vt)) : swap(); };
  f.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { st.c = b.dataset.c; f.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); upd();
    if (!st.tag && !ANTEPRIMA) history.replaceState({}, '', st.c ? `/cassetti/${st.c}` : '/cassetti'); }));
  let t; $('#cerca').addEventListener('input', (e) => { st.q = e.target.value.trim().toLowerCase(); clearTimeout(t); t = setTimeout(upd, 160); });
  $('#ord').addEventListener('change', (e) => { st.o = e.target.value; upd(); });
  $('#solo').addEventListener('change', (e) => { st.solo = e.target.checked; upd(); });
  $('#fascia').addEventListener('change', (e) => { st.max = +e.target.value; upd(); });
}
function initFav() { $('#lista-fav').innerHTML = grid(ctx.favs.map(prod).filter(Boolean)); }

/* ---------- scatola regalo ---------- */
function initBox() {
  box = [];
  const paintBox = () => {
    document.querySelectorAll('[data-slotbox]').forEach((s, i) => { const p = prod(box[i]); s.classList.toggle('piena', !!p);
      s.innerHTML = p ? `${$(`[data-pick="${p.id}"] svg`).outerHTML}<button class="togli" data-unpick="${p.id}" aria-label="Togli ${esc(p.nome)}">✕</button>` : `<span>${i + 1}</span>`; });
    document.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', box.includes(b.dataset.pick)));
    $('#box-tot').textContent = eur(box.reduce((s, id) => s + prod(id).prezzo, 0));
    $('[data-boxadd]').disabled = !box.length;
  };
  main.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pick]'), u = e.target.closest('[data-unpick]');
    if (p) { const id = p.dataset.pick; if (box.includes(id)) box = box.filter((x) => x !== id); else if (box.length < 3) { box.push(id); sfx('pop'); } else { sfx('errore'); toast('La scatola è piena. Come la testa.'); } paintBox(); }
    if (u) { box = box.filter((x) => x !== u.dataset.unpick); paintBox(); }
    if (e.target.closest('[data-boxadd]') && box.length) { bag.push({ box: [...box], nota: $('#biglietto').value.slice(0, 140), q: 1, id: 'box-' + Date.now() }); saveBag(); flyToBag($('.builder-scatola')); sfx('borsa'); toast('Scatola nella borsa.'); box = []; paintBox(); }
  });
  paintBox();
}

/* ---------- borsa ---------- */
const bagEl = $('#borsa');
const prezzoRiga = (i) => (i.box ? i.box.reduce((s, id) => s + prod(id).prezzo, 0) : prod(i.id).prezzo) * i.q;
const saveBag = () => { store.set('lta-bag', bag); renderBag(); };
function renderBag() {
  const tot = bag.reduce((s, i) => s + prezzoRiga(i), 0), n = bag.reduce((s, i) => s + i.q, 0);
  document.querySelectorAll('[data-bagcount]').forEach((e) => (e.textContent = n));
  const manca = Math.max(50 - tot, 0), pct = Math.min(tot / 50, 1) * 100;
  const primo = bag.find((i) => !i.box);
  const sugg = primo ? PRODOTTI.find((p) => !bag.some((i) => i.id === p.id) && p.c !== prod(primo.id).c && p.prezzo <= Math.max(manca, 12) + 6) : null;
  bagEl.querySelector('.borsa-corpo').innerHTML = bag.length ? `
    <ul>${bag.map((i) => { const nome = i.box ? `Scatola regalo (${i.box.length} reperti)` : prod(i.id).nome;
      return `<li><span>${esc(nome)}${i.v ? ` <small>(${esc(i.v)})</small>` : ''}${i.box ? `<small>${i.box.map((x) => esc(prod(x).nome)).join(' · ')}${i.nota ? ` — «${esc(i.nota)}»` : ''}</small>` : ''}</span>
        <span class="q"><button data-q="${i.id}|${i.v || ''}|-1" aria-label="Meno">−</button>${i.q}<button data-q="${i.id}|${i.v || ''}|1" aria-label="Più">+</button></span><b>${eur(prezzoRiga(i))}</b></li>`; }).join('')}</ul>
    <p class="tot">Totale <b>${eur(tot)}</b></p>
    <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="50" aria-valuenow="${Math.min(tot, 50).toFixed(0)}" aria-label="Verso la spedizione gratuita"><i style="width:${pct}%"></i></div>
    <p class="mono ship">${manca ? `Ti mancano ${eur(manca)} per la spedizione gratuita.` : 'Spedizione gratuita. Brav* tu.'}</p>
    ${sugg ? `<p class="sugg">Una cosa tira l'altra: <a href="/reperto/${sugg.id}">${esc(sugg.nome)}</a> (${eur(sugg.prezzo)})</p>` : ''}
    <button class="btn btn-corallo" data-checkout ${checkoutAttivo() || ANTEPRIMA ? '' : 'disabled'}>Vai alla cassa</button>
    <p class="piccolo">${checkoutAttivo() ? 'Pagamento sicuro sul checkout Shopify.' : ANTEPRIMA ? 'Anteprima: cassa dimostrativa, nessun pagamento reale.' : 'Il pagamento si attiva dopo la configurazione di Shopify (credenziali da inserire). Nessun pagamento reale per ora.'}</p>` : '<p class="vuoto">La borsa è vuota. La testa, no.</p>';
}
function toggleBag(open) { if (open !== bagEl.classList.contains('aperta')) sfx(open ? 'apri' : 'chiudi'); bagEl.classList.toggle('aperta', open); bagEl.setAttribute('aria-hidden', !open); bagEl.inert = !open; $('#velo').hidden = !open; document.body.classList.toggle('bloccato', open); if (open) bagEl.querySelector('.chiudi').focus(); }
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200); }

/* ---------- eventi globali ---------- */
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="/"]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !a.target && !a.hasAttribute('download')) {
    e.preventDefault();
    if (a.dataset.again) { sfx('magia'); const swap = () => { main.innerHTML = distraimi(a.dataset.again).html; reveal(main); slot(main); };
      document.startViewTransition && !reduced ? (document.documentElement.dataset.vt = 'lista', document.startViewTransition(swap).finished.finally(() => delete document.documentElement.dataset.vt)) : swap(); return; }
    const morph = a.dataset.morph && a.pathname.startsWith('/reperto') ? a.querySelector('.art') : null;
    return go(a.getAttribute('href'), { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2, morph });
  }
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-suono')) return toggleSuono();
  if (t.dataset.q || t.dataset.gift || t.matches('.chip') || t.dataset.chiedi || t.dataset.thumb) sfx('tap');
  if (t.dataset.add) { const v = $('input[name="v"]:checked')?.value || ''; const ex = bag.find((i) => i.id === t.dataset.add && (i.v || '') === v); ex ? ex.q++ : bag.push({ id: t.dataset.add, q: 1, v }); saveBag(); sfx('borsa'); flyToBag($('[data-foto]')); toast('Nella borsa. Una cosa tira l\'altra.'); }
  if (t.dataset.q) { const [id, v, d] = t.dataset.q.split('|'); const it = bag.find((i) => i.id === id && (i.v || '') === v); it.q += +d; if (it.q <= 0) bag = bag.filter((i) => i !== it); saveBag(); }
  if (t.dataset.fav) { const id = t.dataset.fav; ctx.favs = ctx.favs.includes(id) ? ctx.favs.filter((x) => x !== id) : [...ctx.favs, id]; sfx(ctx.favs.includes(id) ? 'pop' : 'tap'); store.set('lta-favs', ctx.favs);
    document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', ctx.favs.includes(id)); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
    toast(ctx.favs.includes(id) ? 'Tra i preferiti.' : 'Tolto dai preferiti.'); }
  if (t.dataset.gift) { giftState.ans.push(t.dataset.gift); giftState.step++; const swap = () => { main.innerHTML = regalo(giftState.step, giftState.ans).html; reveal(main); };
    document.startViewTransition && !reduced ? (document.documentElement.dataset.vt = 'lista', document.startViewTransition(swap).finished.finally(() => delete document.documentElement.dataset.vt)) : swap(); }
  if (t.hasAttribute('data-restart')) { giftState = { step: 0, ans: [] }; main.innerHTML = regalo().html; reveal(main); }
  if (t.hasAttribute('data-share')) { const d = { title: document.title, url: location.href }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(location.href); toast('Link copiato.'); } } catch {} }
  if (t.hasAttribute('data-checkout') && !checkoutAttivo() && ANTEPRIMA) { toggleBag(false); go('/cassa'); }
  if (t.hasAttribute('data-svuota')) { bag = []; saveBag(); go('/cassetti'); }
  if (t.hasAttribute('data-scrivi')) apriScrivi(t);
  if (t.hasAttribute('data-assistente')) toggleAs(true);
  if (t.matches('.chiudi-as')) toggleAs(false);
  if (t.dataset.chiedi) chiedi(t.dataset.chiedi);
  if (t.hasAttribute('data-checkout') && checkoutAttivo()) { try { location.href = await creaCheckout(bag.flatMap((i) => (i.box ? i.box.map((id) => ({ variantId: prod(id).variantId, q: i.q })) : [{ variantId: prod(i.id).variantId, q: i.q }]))); } catch (err) { toast(err.message); } }
  if (t.dataset.thumb) { const im = $('.foto-img'); im.animate([{ opacity: .2, scale: '.97' }, { opacity: 1, scale: '1' }], { duration: 450, easing: 'ease-out' }); im.src = t.dataset.thumb; t.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === t)); }
  if (t.matches('[data-openbag]')) toggleBag(true);
  if (t.matches('.chiudi')) toggleBag(false);
  if (t.matches('[data-cookie]')) { store.set('lta-consenso', { stat: t.dataset.cookie === 'si', mkt: t.dataset.cookie === 'si', quando: Date.now() }); $('#cookie').hidden = true; }
});
document.addEventListener('submit', (e) => {
  if (e.target.matches('[data-news]')) { e.preventDefault(); $('#news-msg').textContent = 'Ricevuto (per finta: è un prototipo). Grazie di essere qui.'; e.target.reset(); }
  if (e.target.matches('[data-contact]')) { e.preventDefault(); e.target.querySelector('[role=status]').textContent = 'Prototipo: messaggio non inviato. Il modulo si collega in produzione.'; }
});
$('#velo').addEventListener('click', () => toggleBag(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') { toggleBag(false); toggleAs(false); } });
if (!store.get('lta-consenso', null)) $('#cookie').hidden = false;

bagEl.inert = true; renderBag(); initSuono();
addEventListener('suono-bloccato', (e) => toast(`Il browser tiene l'audio in pausa (${e.detail}). Tocca di nuovo il pulsante del suono.`));

/* ---------- cassa dimostrativa (solo anteprima) ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function initCassa() {
  const f = $('[data-cassa]'); if (!f) return;
  const sub = bag.reduce((s, i) => s + prezzoRiga(i), 0);
  const upd = () => {
    const sp = f.sped.value === 'express' ? SPED.express : sub >= SPED.soglia ? 0 : SPED.standard;
    $('[data-sped]').textContent = sp ? eur(sp) : 'Gratis'; $('[data-costo=standard]').textContent = sub >= SPED.soglia ? 'Gratis' : eur(SPED.standard);
    document.querySelectorAll('[data-tot]').forEach((e) => e.animate([{ opacity: .3, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], 350) && (e.textContent = eur(sub + sp)));
  };
  const tappe = [...document.querySelectorAll('.tappe li')];
  const setTappa = (k) => tappe.forEach((li, i) => { li.classList.toggle('on', i <= k); li.classList.toggle('ora', i === k); });
  f.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tappa]'); if (t) setTappa(+t.dataset.tappa); });
  f.addEventListener('change', (e) => {
    if (e.target.name === 'sped') upd();
    if (e.target.id === 'regalo-chk') { const b = $('.regalo-box'); b.hidden = !e.target.checked; if (e.target.checked) b.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], 400); }
    if (e.target.name === 'metodo') { const c = e.target.value === 'carta'; $('.carta-demo').hidden = !c; $('.altro-metodo').hidden = c; }
  });
  f.addEventListener('input', (e) => {
    const c = e.target.closest('.campo'); c?.classList.remove('errore');
    if (e.target.id === 'nome' || e.target.id === 'cognome') $('[data-cvnome]').textContent = (`${f.nome.value} ${f.cognome.value}`.trim() || 'Nome Cognome').toUpperCase();
    if (e.target.id === 'prov') e.target.value = e.target.value.toUpperCase();
  });
  const cvc = $('[data-cvc]'), cv = $('.carta-viva');
  cvc.addEventListener('focus', () => cv.classList.add('gira')); cvc.addEventListener('blur', () => cv.classList.remove('gira'));
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = [...f.querySelectorAll('input')].filter((i) => !i.checkValidity());
    if (bad.length) { bad.forEach((i) => i.closest('.campo')?.classList.add('errore')); bad[0].focus(); sfx('errore'); toast('Controlla i campi evidenziati.'); return; }
    const b = f.querySelector('.paga'); b.disabled = true; b.innerHTML = '<span class="spin" aria-hidden="true"></span> Pagamento in corso (simulazione)…';
    await sleep(1700);
    const codice = 'DEMO-' + Math.random().toString(36).slice(2, 7).toUpperCase(), v = (k) => esc(f[k].value.trim());
    main.innerHTML = `<section class="blocco conferma"><div class="wrap centro">
      <div class="pacco" aria-hidden="true"><span class="p-corpo"></span><span class="p-coperchio"></span><span class="p-nastro"></span></div>
      <p class="mono" data-in>Ordine ${codice} · simulazione</p>
      <h1 class="h2" data-split>Grazie, <em>${v('nome')}</em>. Il pacco è pronto a partire.</h1>
      <p class="lead" data-in>Sul sito vero riceveresti la conferma a <b>${v('email')}</b> e il pacco andrebbe a: ${v('via')}, ${v('cap')} ${v('citta')} (${v('prov')}).</p>
      <p class="avviso-demo mono" data-in>Nessun addebito e nessun dato salvato: è l'anteprima del negozio.</p>
      <button class="btn btn-corallo" data-svuota data-magnet>Svuota la borsa e torna ai cassetti</button>
    </div></section>`;
    scrollTo(0, 0); reveal(main); coriandoli(); sfx('festa');
  });
  upd();
}

/* ---------- assistente AI ---------- */
const asEl = $('#assistente'), asLog = $('.as-log');
const storia = [];
function toggleAs(open) {
  if (!asEl) return; if (open !== asEl.classList.contains('aperta')) sfx(open ? 'apri' : 'chiudi'); asEl.classList.toggle('aperta', open); asEl.setAttribute('aria-hidden', !open); asEl.inert = !open;
  if (open) { if (!asLog.children.length) bolla('testa', 'Ciao! Dimmi per chi cerchi un regalo, quanto vuoi spendere o che umore hai: ti porto al cassetto giusto.'); $('#as-in').focus(); }
}
function bolla(chi, testo, prodotti = []) {
  const d = document.createElement('div'); d.className = `bolla ${chi}`;
  const p = document.createElement('p'); d.append(p); asLog.append(d);
  if (chi === 'testa') sfx('magia');
  if (chi === 'io' || reduced) p.textContent = testo;
  else { let i = 0; const t = setInterval(() => { p.textContent = testo.slice(0, (i += 3)); asLog.scrollTop = asLog.scrollHeight; if (i >= testo.length) { clearInterval(t); mostra(); } }, 16); }
  function mostra() {
    if (!prodotti.length) return;
    const ul = document.createElement('ul'); ul.className = 'as-prodotti';
    ul.innerHTML = prodotti.map((id, k) => { const x = prod(id), c = cas(x.c); return `<li style="--k:${k}"><a href="/reperto/${x.id}"><span class="mini" style="--col:${c.colore}">${art(c.glifo, c.colore + '33')}</span><span><small>${esc(x.marchio)}</small>${esc(x.nome)}</span><b>${eur(x.prezzo)}</b></a></li>`; }).join('');
    d.append(ul); asLog.scrollTop = asLog.scrollHeight;
  }
  if (chi === 'io' || reduced) mostra();
  asLog.scrollTop = asLog.scrollHeight; return d;
}
async function chiedi(q) {
  q = q.trim(); if (!q) return;
  bolla('io', q); storia.push({ chi: 'io', testo: q });
  const att = document.createElement('div'); att.className = 'bolla testa pensa'; att.innerHTML = '<span></span><span></span><span></span>'; asLog.append(att);
  try { const r = await consiglia(q, storia); att.remove(); bolla('testa', r.testo, r.prodotti); storia.push({ chi: 'testa', testo: r.testo }); }
  catch { att.remove(); bolla('testa', 'La testa è davvero altrove in questo momento. Riprova tra poco.'); }
}
$('.as-form')?.addEventListener('submit', (e) => { e.preventDefault(); const i = $('#as-in'); chiedi(i.value); i.value = ''; });
function apriScrivi(btn) {
  const nx = btn.nextElementSibling; if (nx?.classList.contains('scrivi-form')) { nx.remove(); return; }
  const f = document.createElement('div'); f.className = 'scrivi-form';
  f.innerHTML = `<label class="campo"><span>Per chi</span><input data-k="perChi" placeholder="mia sorella, un collega…"></label>
    <label class="campo"><span>Occasione</span><select data-k="occasione">${['Compleanno', 'Natale', 'Per dire grazie', 'Così, per niente', 'Anniversario', 'Scusa'].map((o) => `<option>${o}</option>`).join('')}</select></label>
    <label class="campo"><span>Tono</span><select data-k="tono">${['Affettuoso', 'Spiritoso', 'Poetico', 'Sobrio'].map((o) => `<option>${o}</option>`).join('')}</select></label>
    <button type="button" class="btn btn-corallo mini-btn" data-vai>Scrivi</button>`;
  btn.after(f); f.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], 350);
  f.querySelector('[data-vai]').addEventListener('click', async (e) => {
    const go = e.currentTarget, ta = $(btn.dataset.scrivi), k = (n) => f.querySelector(`[data-k=${n}]`).value;
    go.disabled = true; go.textContent = 'Sto scrivendo…';
    try {
      const t = await biglietto({ perChi: k('perChi'), occasione: k('occasione'), tono: k('tono'), max: +btn.dataset.max || 140, oggetti: (corrente === '/scatole' ? box : bag.flatMap((i) => i.box || [i.id])).map((id) => prod(id).nome) });
      ta.value = ''; for (let i = 0; i <= t.length; i += 2) { ta.value = t.slice(0, i); await sleep(reduced ? 0 : 14); } ta.value = t; ta.dispatchEvent(new Event('input', { bubbles: true }));
      f.remove();
    } catch { toast('Il biglietto non è venuto. Riprova.'); go.disabled = false; go.textContent = 'Scrivi'; }
  });
}
motore().then((m) => { if (!m) return; aiOk = true; document.querySelectorAll('[data-assistente],[data-scrivi]').forEach((b) => (b.hidden = false)); });
cursor(); magnetsAndTilt(); smooth(); microInterazioni();
const first = corrente;
if (first === '/') { main.innerHTML = ''; await intro(); }
paint(first, true);
