/* Suoni generati dal vivo con Web Audio: nessun file, nessuna licenza da verificare.
   Accesi di default (partono al primo tocco); il pulsante "Suoni" li spegne e la scelta viene ricordata. */
let ac = null, master = null, musBus = null, sfxBus = null, attivo = false, timer = null, passo = 0, prossimo = 0;
const KEY = 'lta-suono';
const leggi = () => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } };
const scrivi = (v) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {} };

/* WAV muto in loop: su iPhone fa trattare il suono come "media", così si sente anche col tasto silenzioso */
let muto = null;
function wavMuto() {
  const sr = 8000, n = sr / 2, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  const w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function sblocca() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  try { if (!muto) { muto = new Audio(wavMuto()); muto.loop = true; muto.setAttribute('playsinline', ''); } muto.play().catch(() => {}); } catch {}
  try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch {}
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function avvia() {
  if (ac) return sblocca();
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC();
  master = ac.createGain(); master.gain.value = 0.0001; master.connect(ac.destination);
  const eco = ac.createDelay(1); eco.delayTime.value = 0.36;
  const fb = ac.createGain(); fb.gain.value = 0.32; const lp = ac.createBiquadFilter(); lp.frequency.value = 1800;
  musBus = ac.createGain(); musBus.gain.value = 0.55; sfxBus = ac.createGain(); sfxBus.gain.value = 0.8;
  musBus.connect(master); sfxBus.connect(master);
  musBus.connect(eco); eco.connect(lp); lp.connect(fb); fb.connect(eco); lp.connect(master);
  sblocca();
}

/* una nota: oscillatore + inviluppo */
function nota(f, t, dur, { tipo = 'sine', vol = 0.2, bus = sfxBus, a = 0.008, slide = 0 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
function rumore(t, dur, { vol = 0.15, da = 400, a2 = 3000 } = {}) {
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(da, t); f.frequency.exponentialRampToValueAtTime(a2, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.buffer = b; n.connect(f); f.connect(g); g.connect(sfxBus); n.start(t);
}

/* musichetta: carillon distratto in re maggiore pentatonico, 4 accordi che girano */
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const ACCORDI = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]];
const SCALA = [62, 64, 66, 69, 71, 74, 76, 78, 81];
const BPM = 84, SEDIC = 60 / BPM / 2;
let mel = 4;
function suonaPasso(t) {
  const acc = ACCORDI[Math.floor(passo / 16) % 4], p = passo % 16;
  if (p === 0) acc.forEach((m, i) => nota(hz(m), t + i * 0.02, SEDIC * 15, { tipo: 'triangle', vol: 0.05, bus: musBus, a: 0.6 }));
  if (p === 0 || p === 8) nota(hz(acc[0] - 12), t, SEDIC * 7, { tipo: 'sine', vol: 0.09, bus: musBus, a: 0.02 });
  const suona = [0, 3, 6, 8, 10, 13, 14].includes(p) ? 0.85 : 0.15;
  if (Math.random() < suona) {
    mel = Math.max(0, Math.min(SCALA.length - 1, mel + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
    nota(hz(SCALA[mel]), t, 0.9, { tipo: 'sine', vol: 0.1, bus: musBus, a: 0.004 });
    nota(hz(SCALA[mel] + 12), t, 0.4, { tipo: 'sine', vol: 0.012, bus: musBus, a: 0.004 });
  }
  passo++;
}
function pianifica() {
  while (prossimo < ac.currentTime + 0.25) { suonaPasso(prossimo); prossimo += SEDIC; }
}

function musica(on) {
  clearInterval(timer); timer = null;
  if (!ac) return;
  const t = ac.currentTime;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t);
  if (on) { prossimo = t + 0.1; timer = setInterval(pianifica, 90); master.gain.exponentialRampToValueAtTime(1, t + 1.2); }
  else master.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
}

/* effetti */
const EFFETTI = {
  tap: (t) => nota(1400, t, 0.06, { tipo: 'triangle', vol: 0.07 }),
  pop: (t) => { nota(500, t, 0.14, { vol: 0.2, slide: 2.4 }); nota(1300, t + 0.06, 0.12, { vol: 0.06 }); },
  borsa: (t) => { [hz(74), hz(78), hz(81), hz(86)].forEach((f, i) => nota(f, t + i * 0.07, 0.35, { tipo: 'triangle', vol: 0.12 })); rumore(t, 0.12, { vol: 0.05, da: 2000, a2: 6000 }); },
  apri: (t) => rumore(t, 0.35, { vol: 0.1, da: 300, a2: 2500 }),
  chiudi: (t) => rumore(t, 0.3, { vol: 0.08, da: 2500, a2: 300 }),
  pagina: (t) => { rumore(t, 0.5, { vol: 0.09, da: 200, a2: 1800 }); nota(hz(69), t + 0.18, 0.5, { vol: 0.04 }); },
  tick: (t) => nota(2200 + Math.random() * 400, t, 0.03, { tipo: 'square', vol: 0.025 }),
  magia: (t) => [86, 90, 93, 98].forEach((m, i) => nota(hz(m), t + i * 0.05, 0.5, { vol: 0.05 })),
  festa: (t) => { [74, 78, 81, 86, 90].forEach((m, i) => nota(hz(m), t + i * 0.09, 0.6, { tipo: 'triangle', vol: 0.12 })); rumore(t + 0.4, 0.5, { vol: 0.06, da: 3000, a2: 8000 }); },
  errore: (t) => { nota(220, t, 0.18, { tipo: 'triangle', vol: 0.12, slide: 0.8 }); nota(180, t + 0.12, 0.22, { tipo: 'triangle', vol: 0.1, slide: 0.8 }); },
};
export function sfx(nome) {
  if (!attivo || !ac || !EFFETTI[nome]) return;
  if (ac.state !== 'running') sblocca();
  try { EFFETTI[nome](ac.currentTime + 0.01); } catch {}
}
export const suonoAttivo = () => attivo;

function aggiornaBtn() {
  document.querySelectorAll('[data-suono]').forEach((b) => {
    b.setAttribute('aria-pressed', attivo);
    b.setAttribute('aria-label', attivo ? 'Suoni accesi: tocca per spegnerli' : 'Suoni spenti: tocca per accenderli');
    b.classList.toggle('on', attivo);
    const t = b.querySelector('.suono-txt'); if (t) t.textContent = attivo ? 'Suoni sì' : 'Suoni no';
  });
}
function parti() { avvia(); musica(true); setTimeout(() => sfx('magia'), 200);
  setTimeout(() => { if (attivo && (!ac || ac.state !== 'running')) dispatchEvent(new CustomEvent('suono-bloccato', { detail: ac ? ac.state : 'assente' })); }, 900); }
export function toggleSuono(forza) {
  attivo = forza ?? !attivo; scrivi(attivo);
  if (attivo) parti(); else { musica(false); try { muto?.pause(); } catch {} }
  aggiornaBtn();
}

/* acceso di default: la musica parte al primo tocco ovunque (i browser vietano l'audio prima di un gesto).
   Su iPhone serve un evento "touchend"/"click", non basta "pointerdown": li ascoltiamo tutti. */
const GESTI = ['pointerdown', 'touchend', 'click', 'keydown'];
export function initSuono() {
  attivo = leggi(); aggiornaBtn();
  const primo = (e) => {
    if (!attivo || e.target.closest?.('[data-suono]')) return;
    if (!ac || !timer) parti(); else sblocca();
    if (ac && ac.state === 'running') GESTI.forEach((g) => removeEventListener(g, primo, true));
  };
  GESTI.forEach((g) => addEventListener(g, primo, true));
  addEventListener('pointerdown', () => { if (attivo && ac && ac.state !== 'running') sblocca(); }, true);
  document.addEventListener('visibilitychange', () => { if (ac && attivo) document.hidden ? ac.suspend() : ac.resume(); });
}
