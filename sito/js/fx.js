// Effetti e animazioni. Tutto si spegne con prefers-reduced-motion; il cursore e il tilt solo con puntatore fine.
import { PRODOTTI } from './data.js';
import { art } from './art.js';
import { cas } from './pages.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- intro: la testa che si apre ---------- */
export function intro() {
  try { if (reduced || sessionStorage.getItem('lta-intro')) return Promise.resolve(); sessionStorage.setItem('lta-intro', '1'); } catch { if (reduced) return Promise.resolve(); }
  const el = document.createElement('div'); el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="intro-cap"></div><p class="intro-txt"><span data-scr="La testa"></span><em data-scr="altrove"></em></p><p class="intro-sub mono">Un momento. Stiamo pensando ad altro.</p>';
  document.body.append(el);
  const pool = '✦↯?!*#&%§@abcdefghilmnoprstuvz';
  const spans = el.querySelectorAll('[data-scr]');
  return new Promise((res) => {
    let f = 0;
    const tick = () => {
      f++;
      spans.forEach((s, k) => { const t = s.dataset.scr, done = Math.max(0, f - 6 - k * 10) / 2.2;
        s.textContent = [...t].map((ch, i) => (i < done || ch === ' ' ? ch : pool[(Math.random() * pool.length) | 0])).join(''); });
      if (f < 60) requestAnimationFrame(tick);
      else { el.classList.add('apri'); setTimeout(() => { el.remove(); res(); }, 900); }
    };
    requestAnimationFrame(tick);
    el.addEventListener('click', () => { f = 60; });
  });
}

/* ---------- testo: parole e lettere ---------- */
function wrapWords(node, cls) {
  for (const n of [...node.childNodes]) {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return; if (/^\s+$/.test(w)) { frag.append(w); return; }
        const o = document.createElement('span'); o.className = cls; const i = document.createElement('span'); i.textContent = w; o.append(i); frag.append(o);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') wrapWords(n, cls);
  }
}
export function splitAll(root) {
  root.querySelectorAll('[data-split]:not([data-done])').forEach((h) => {
    h.dataset.done = 1; wrapWords(h, 'w');
    h.querySelectorAll('.w').forEach((w, i) => w.style.setProperty('--d', `${i * 55}ms`));
  });
  root.querySelectorAll('[data-letters]:not([data-done])').forEach((h, k) => {
    h.dataset.done = 1; const t = h.textContent; h.textContent = ''; const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = t; h.append(sr);
    [...t].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'l'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch === ' ' ? ' ' : ch; s.style.setProperty('--d', `${k * 260 + i * 45}ms`); h.append(s); });
  });
}

/* ---------- comparsa allo scroll ---------- */
let io;
export function reveal(root) {
  splitAll(root);
  const els = root.querySelectorAll('[data-in],[data-split],[data-letters],.reperto,.articoli li');
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('vis')); return; }
  io ??= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e, i) => { if (e.classList.contains('reperto')) e.style.setProperty('--d', `${(i % 4) * 70}ms`); io.observe(e); });
}

/* ---------- cursore ---------- */
export function cursor() {
  if (!fine || reduced) return;
  const c = document.createElement('div'); c.className = 'cursore'; c.innerHTML = '<span></span>'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const lab = c.firstChild; let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY;
    const t = e.target.closest?.('[data-cursor],a,button,input,select,textarea,label');
    const label = t?.dataset?.cursor || '';
    c.classList.toggle('su', !!t); c.classList.toggle('etichetta', !!label); lab.textContent = label; }, { passive: true });
  addEventListener('pointerdown', () => c.classList.add('giu')); addEventListener('pointerup', () => c.classList.remove('giu'));
  document.addEventListener('pointerleave', () => c.classList.add('via')); document.addEventListener('pointerenter', () => c.classList.remove('via'));
  (function loop() { cx = lerp(cx, x, .2); cy = lerp(cy, y, .2); c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  document.documentElement.classList.add('ha-cursore');
}

/* ---------- magnetici e tilt (delegati) ---------- */
export function magnetsAndTilt() {
  if (!fine || reduced) return;
  addEventListener('pointermove', (e) => {
    const m = e.target.closest?.('[data-magnet]');
    document.querySelectorAll('[data-magnet].attratto').forEach((b) => { if (b !== m) { b.classList.remove('attratto'); b.style.translate = ''; } });
    if (m) { const r = m.getBoundingClientRect(); m.classList.add('attratto'); m.style.translate = `${(e.clientX - r.left - r.width / 2) * .25}px ${(e.clientY - r.top - r.height / 2) * .35}px`; }
    const t = e.target.closest?.('[data-tilt],.reperto-in');
    document.querySelectorAll('.inclinato').forEach((b) => { if (b !== t) { b.classList.remove('inclinato'); b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); } });
    if (t) { const r = t.getBoundingClientRect(); t.classList.add('inclinato');
      t.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 14}deg`); t.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - .5) * 12}deg`);
      t.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`); t.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`); }
  }, { passive: true });
}

/* ---------- marquee legato alla velocità di scroll ---------- */
export function marquee(root, cleanup) {
  const m = root.querySelector('.marquee-in'); if (!m || reduced) return;
  let x = 0, last = scrollY, v = 0, raf;
  const loop = () => { const d = scrollY - last; last = scrollY; v = lerp(v, d, .1); x -= 1 + Math.abs(v) * .6;
    const w = m.scrollWidth / 2; if (-x > w) x += w; m.style.transform = `translateX(${x}px) skewX(${Math.max(-12, Math.min(12, -v * .6))}deg)`; raf = requestAnimationFrame(loop); };
  loop(); cleanup.push(() => cancelAnimationFrame(raf));
}

/* ---------- volo nella borsa ---------- */
export function flyToBag(src) {
  const target = [...document.querySelectorAll('.borsa-btn,.tabbar [data-openbag]')].find((b) => b.offsetParent);
  if (!src || !target || reduced) { target?.classList.add('rimbalzo'); setTimeout(() => target?.classList.remove('rimbalzo'), 500); return; }
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
  const g = src.cloneNode(true); g.className = 'volante'; Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(g);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  g.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * .45}px,${dy * .45 - 160}px) scale(.55) rotate(-18deg)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(30deg)`, opacity: .6 }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' })
    .finished.then(() => { g.remove(); target.classList.add('rimbalzo'); setTimeout(() => target.classList.remove('rimbalzo'), 600); });
}

/* ---------- slot machine di Distraimi ---------- */
import { sfx } from './suono.js';
export function slot(root) {
  const s = root.querySelector('[data-slot]'); if (!s || reduced) return;
  const a = s.querySelector('.art'), finale = a.innerHTML, card = s.querySelector('.reperto-grande');
  card.classList.add('gira'); let k = 0; const N = 11;
  const step = () => {
    if (k++ >= N) { a.innerHTML = finale; card.classList.remove('gira'); card.classList.add('atterra'); sfx('pop'); return; }
    sfx('tick');
    const p = PRODOTTI[(Math.random() * PRODOTTI.length) | 0], c = cas(p.c); a.innerHTML = art(c.glifo, c.colore + '44');
    setTimeout(step, 40 + k * k * 2.2);
  };
  step();
}

/* ---------- scatola regalo che si apre e chiude in loop sullo scroll ---------- */
export function scatolaScroll(root, cleanup) {
  const s = root.querySelector('.scatola-anim'); if (!s || reduced) return;
  const on = () => { const r = s.getBoundingClientRect(); const p = Math.min(Math.max(1 - (r.top + r.height / 2) / innerHeight, 0), 1); s.style.setProperty('--p', p.toFixed(3)); };
  addEventListener('scroll', on, { passive: true }); on(); cleanup.push(() => removeEventListener('scroll', on));
}

/* ---------- scroll morbido (rotella), velocità, parallasse, barra di avanzamento ----------
   Lo scroll resta nativo: con la rotella interpoliamo verso il bersaglio (inerzia leggera).
   Tastiera, barra, touch, ancore: nativi. Con reduced-motion o touch niente interpolazione. */
const par = new Set();
let pio;
export function parallax(root) {
  if (reduced) return;
  pio ??= new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? par.add(e.target) : par.delete(e.target))), { rootMargin: '10% 0px' });
  par.clear();
  root.querySelectorAll('.reperto .art, [data-par]').forEach((el) => pio.observe(el));
}
export function smooth() {
  const de = document.documentElement, bar = document.createElement('div');
  bar.className = 'progresso'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  let cur = scrollY, tgt = scrollY, mine = false, last = scrollY, v = 0, vOut = 0;
  const max = () => de.scrollHeight - innerHeight;
  const annidato = (el) => { for (; el && el !== document.body && el !== de; el = el.parentElement) { const o = getComputedStyle(el).overflowY; if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) return true; } return false; };
  if (fine && !reduced) {
    de.style.scrollBehavior = 'auto';
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.body.classList.contains('bloccato') || document.querySelector('.tenda') || annidato(e.target)) return;
      e.preventDefault();
      if (!mine) cur = tgt = scrollY;
      tgt = Math.max(0, Math.min(max(), tgt + e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)));
      mine = true;
    }, { passive: false });
    addEventListener('scroll', () => { if (mine && Math.abs(scrollY - cur) > 4) mine = false; if (!mine) cur = tgt = scrollY; }, { passive: true });
  }
  const main = document.getElementById('main');
  const loop = () => {
    if (mine) { cur += (tgt - cur) * 0.1; if (Math.abs(tgt - cur) < 0.5) { cur = tgt; mine = false; } scrollTo({ top: cur, behavior: 'instant' }); }
    const y = scrollY; v = lerp(v, y - last, 0.15); last = y;
    const m = max(); bar.style.transform = `scaleX(${m > 0 ? y / m : 0})`;
    if (!reduced) {
      const vc = Math.max(-40, Math.min(40, v));
      if (Math.abs(vc - vOut) > 0.08) { vOut = Math.abs(vc) < 0.08 ? 0 : vc; main.style.setProperty('--vel', vOut.toFixed(2)); }
      const h = innerHeight, rs = [...par].map((el) => [el, el.getBoundingClientRect()]);
      rs.forEach(([el, r]) => { const k = ((r.top + r.height / 2) / h - 0.5); el.style.setProperty('--py', `${(k * -18).toFixed(1)}px`); });
    }
    requestAnimationFrame(loop);
  };
  loop();
}

/* ---------- link del menu che "rotolano" e bottoni che si riempiono dal punto d'ingresso ---------- */
export function microInterazioni() {
  document.querySelectorAll('.menu a').forEach((a) => { const t = a.textContent; a.innerHTML = `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`; });
  if (!fine || reduced) return;
  addEventListener('pointerover', (e) => {
    const b = e.target.closest?.('.btn'); if (!b || b.contains(e.relatedTarget)) return;
    const r = b.getBoundingClientRect(); b.style.setProperty('--bx', `${e.clientX - r.left}px`); b.style.setProperty('--by', `${e.clientY - r.top}px`);
  }, { passive: true });
}

/* ---------- coriandoli (ordine confermato) ---------- */
export function coriandoli(n = 90) {
  if (reduced) return;
  const col = ['#D9A62E', '#E8573C', '#7A2433', '#2B3FD6', '#5C5F2E', '#D4A3A0'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = 'coriandolo'; s.setAttribute('aria-hidden', 'true');
    s.style.background = col[i % col.length]; s.style.left = `${Math.random() * 100}vw`; s.style.width = `${6 + Math.random() * 8}px`;
    document.body.append(s);
    s.animate([{ transform: 'translate(0,-12vh) rotate(0)' }, { transform: `translate(${(Math.random() - 0.5) * 40}vw,112vh) rotate(${Math.random() * 1440 - 720}deg)` }],
      { duration: 2300 + Math.random() * 1900, delay: Math.random() * 500, easing: 'cubic-bezier(.25,.55,.45,1)' }).finished.then(() => s.remove());
  }
}
