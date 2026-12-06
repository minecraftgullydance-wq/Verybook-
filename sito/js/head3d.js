import * as THREE from 'three';

// La Testa: busto (modello Meshy) cavo con calotta a cerniera, pensieri che escono e orbitano,
// e una sequenza di scroll in cui la camera si tuffa dentro la testa. setProgress(p) con p ∈ [0,1].
export function initHead(canvas, items, { onPick, onDistracted, lowPower }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.25 : 2));
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x5e1a27, 1.0));
  const key = new THREE.DirectionalLight(0xfff4e0, 2.2); key.position.set(-4, 6, 5); scene.add(key);
  const fill = new THREE.PointLight(0xd9a62e, 7, 14); fill.position.set(3, 0, 4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xd4a3a0, 1.6); rim.position.set(5, 2, -4); scene.add(rim);

  const H = 3.6, CUT = 0.86, HEAD_R = H * 0.19, HEAD_Z = H * 0.036;
  const world = new THREE.Group(); scene.add(world);
  const bust = new THREE.Group(); world.add(bust);
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const hinge = new THREE.Group(); hinge.position.set(HEAD_R, H * CUT, HEAD_Z); bust.add(hinge);   // cerniera della calotta sul lato destro

  // ---- oggetti-pensiero (procedurali; candela, barattolo e lettera vengono sostituiti dai modelli) ----
  const mk = {
    fumi:   (c) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 24), new THREE.MeshStandardMaterial({ color: 0xf7e7b0 })));
                     const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 12), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .6 })); f.position.y = .42; g.add(f); return g; },
    te:     (c) => { // tazza tornita smaltata con piattino
      const g = new THREE.Group(), smalto = new THREE.MeshPhysicalMaterial({ color: 0x7c8040, roughness: .25, clearcoat: 1, clearcoatRoughness: .15, side: THREE.DoubleSide });
      const prof = [[0,0],[.2,0],[.24,.03],[.3,.12],[.36,.3],[.39,.48],[.37,.5],[.33,.32],[.27,.14],[.18,.06],[0,.06]].map((p) => new THREE.Vector2(...p));
      g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 48), smalto));
      const ansa = new THREE.Mesh(new THREE.TorusGeometry(.12, .03, 12, 32, Math.PI * 1.3), smalto); ansa.position.set(.38, .3, 0); ansa.rotation.z = -Math.PI * .65; g.add(ansa);
      const piatto = new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.5,0],[.56,.05],[.54,.06],[.45,.02],[0,.02]].map((p) => new THREE.Vector2(...p)), 48), new THREE.MeshPhysicalMaterial({ color: 0xf3ead7, roughness: .3, clearcoat: .8 }));
      piatto.position.y = -.03; g.add(piatto); g.position.y = -.25; const w = new THREE.Group(); w.add(g); return w; },
    casa:   (c) => { // vaso a goccia rosa antico, collo stretto, bordo a labbro
      const prof = [[0,0],[.16,0],[.3,.12],[.38,.32],[.34,.55],[.18,.78],[.12,.9],[.15,1],[.13,1.01],[.1,.92],[0,.92]].map((p) => new THREE.Vector2(...p));
      const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshPhysicalMaterial({ color: 0xd4a3a0, roughness: .45, clearcoat: .6, clearcoatRoughness: .3, side: THREE.DoubleSide }));
      m.position.y = -.5; const w = new THREE.Group(); w.add(m); w.scale.setScalar(.85); return w; },
    carta:  (c) => new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.52, 0.05), new THREE.MeshStandardMaterial({ color: 0xf7e7b0 })),
    pelle:  (c) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.32, 24), new THREE.MeshStandardMaterial({ color: 0xf3ead7 })));
                     const l = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 24), new THREE.MeshStandardMaterial({ color: c })); l.position.y = .2; g.add(l); return g; },
    bijoux: (c) => { // anello in ottone con pietra blu sfaccettata
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TorusGeometry(.3, .055, 20, 64), new THREE.MeshStandardMaterial({ color: 0xd9a62e, metalness: 1, roughness: .22 })));
      const castone = new THREE.Mesh(new THREE.CylinderGeometry(.11, .08, .08, 6), new THREE.MeshStandardMaterial({ color: 0xd9a62e, metalness: 1, roughness: .25 })); castone.position.y = .35; g.add(castone);
      const pietra = new THREE.Mesh(new THREE.OctahedronGeometry(.12, 0), new THREE.MeshPhysicalMaterial({ color: 0x2b3fd6, metalness: 0, roughness: .05, clearcoat: 1, emissive: 0x0a1050, flatShading: true }));
      pietra.position.y = .44; pietra.scale.y = .8; g.add(pietra); return g; },
  };
  const objs = items.map((it, i) => {
    const root = new THREE.Group(); root.add((mk[it.id] || mk.carta)(new THREE.Color(it.colore)));
    root.userData = { id: it.id, nome: it.nome, i, phase: (i / items.length) * Math.PI * 2, home: new THREE.Vector3(), back: 0, s: 0 };
    root.traverse((o) => { o.userData.root = root; }); root.scale.setScalar(0.001);
    scene.add(root); return root;
  });

  // ---- caricamento modelli (formato raw: niente WebAssembly, funziona con CSP restrittivi) ----
  const dec = (b64, T) => { const u = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); return new T(u.buffer); };
  const load = async (n) => {
    const j = await (await fetch(new URL(`../modelli/${n}.json`, import.meta.url))).json();
    const qp = dec(j.pos, Uint16Array), pos = new Float32Array(qp.length);
    for (let i = 0; i < qp.length; i++) pos[i] = j.min[i % 3] + qp[i] * j.scale[i % 3];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(dec(j.nor, Int8Array), 3, true));
    g.setIndex(new THREE.BufferAttribute(dec(j.idx, j.i32 ? Uint32Array : Uint16Array), 1));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(...j.col), roughness: j.rough, metalness: j.metal }));
  };
  let ready = false, t0 = 0;
  (async () => {
    try {
      const [b, dome] = await Promise.all([load('busto'), load('calotta')]);
      b.scale.setScalar(H); b.material.clippingPlanes = [cutPlane];
      b.add(new THREE.Mesh(b.geometry, new THREE.MeshStandardMaterial({ color: 0x24080e, roughness: 1, side: THREE.BackSide, clippingPlanes: [cutPlane] })));
      bust.add(b);
      dome.material.side = THREE.DoubleSide; dome.scale.setScalar(H * 0.41); dome.position.set(-HEAD_R - H * 0.005, 0, 0); hinge.add(dome);
    } catch (e) { console.warn('Busto non caricato', e); }
    ready = true; t0 = clock.elapsedTime;
    const sub = { fumi: ['candela', 0.85], pelle: ['barattolo', 0.8], carta: ['lettera', 1.2] };
    await Promise.all(objs.map(async (o) => { const s = sub[o.userData.id]; if (!s) return;
      try { const m = await load(s[0]); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
        m.scale.setScalar(s[1]); m.position.y = -(bb.max.y - bb.min.y) * s[1] / 2; o.clear(); o.add(m); o.traverse((c) => { c.userData.root = o; }); } catch (e) { console.warn(e); } }));
  })();

  // ---- interazione: hover, click, trascinamento ----
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3();
  let target = { x: 0, y: 0 }, drag = null, down = null, hover = null, idle = 0, distractUntil = 0, progress = 0, pSmooth = 0, visible = true, raf = 0;
  const pos = (e) => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const pick = () => { ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(objs, true)[0]; return h ? h.object.userData.root : null; };
  canvas.addEventListener('pointermove', (e) => {
    pos(e); idle = 0; target.x = ptr.x; target.y = ptr.y;
    if (drag) { ray.setFromCamera(ptr, camera); if (ray.ray.intersectPlane(plane, hit)) drag.position.copy(hit); return; }
    const h = pick(); if (h !== hover) { hover = h; canvas.style.cursor = h ? 'grab' : ''; canvas.dispatchEvent(new CustomEvent('hover', { detail: h && h.userData })); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    pos(e); const h = pick(); if (!h) return;
    canvas.setPointerCapture(e.pointerId); drag = h; down = { x: e.clientX, y: e.clientY };
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), h.position);
  });
  const release = (e) => { if (!drag) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), d = drag; drag = null;
    if (moved < 6) onPick(d.userData.id); else d.userData.back = 1; };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);

  // ---- impaginazione: il busto sta a destra del titolo su desktop, in alto su mobile ----
  let baseZ = 12, offX = 0, offY = -1.6, R = 2.3, narrow = false;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    narrow = w < 900; baseZ = narrow ? (w < 600 ? 16 : 14) : 12.5;
    const halfW = Math.tan(THREE.MathUtils.degToRad(15)) * baseZ * camera.aspect;
    offX = narrow ? 0 : Math.min(halfW * 0.45, 3.6); offY = narrow ? (w < 600 ? 0.5 : -0.4) : -1.9;
    R = Math.max(1.6, Math.min(2.4, halfW - offX - 0.7, narrow ? halfW - 0.5 : 9));
    world.position.set(offX, offY, 0); world.scale.setScalar(narrow && w < 600 ? 0.68 : 1); };
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(canvas);

  // ---- animazione ----
  const clock = new THREE.Clock();
  const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
  const easeOutBack = (x) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const easeInOut = (x) => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const headW = new THREE.Vector3(), camA = new THREE.Vector3(), camB = new THREE.Vector3(), lookA = new THREE.Vector3(), lookB = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3();
  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, te = ready ? t - t0 : 0; idle += dt;
    pSmooth += (progress - pSmooth) * Math.min(1, dt * 6); const p = pSmooth;
    const distracted = performance.now() < distractUntil;
    if (idle > 9 && !distracted && p < .05 && ready) { distractUntil = performance.now() + 2800; idle = 0; onDistracted && onDistracted(); }

    // busto: segue il puntatore, si "distrae", si ferma durante il tuffo
    const calm = 1 - clamp01(p * 3);
    const ty = (distracted ? -.8 : target.x * .45) * calm, tx = (distracted ? .1 : -target.y * .12) * calm;
    bust.rotation.y += (ty - bust.rotation.y) * 3 * dt; bust.rotation.x += (tx - bust.rotation.x) * 3 * dt;
    bust.position.y = Math.sin(t * .8) * .04 * calm;

    // calotta: chiusa all'inizio, si apre di scatto (overshoot), poi vola via durante il tuffo
    const open = easeOutBack(clamp01((te - .15) / .7)) * (1 + (distracted ? .18 : 0)) + Math.sin(t * 1.3) * .02;
    hinge.rotation.z = -1.85 * open - p * 2.4; hinge.position.y = H * CUT + open * .12 + p * 4.5; hinge.position.x = HEAD_R + p * 2.5;

    // taglio della testa (piano in coordinate mondo)
    bust.updateMatrixWorld();
    cutPlane.setFromNormalAndCoplanarPoint(tmp.set(0, -1, 0).transformDirection(bust.matrixWorld), headW.set(0, H * CUT, HEAD_Z).applyMatrix4(bust.matrixWorld));

    // pensieri: escono dalla testa uno alla volta, poi orbitano; durante il tuffo si allargano
    const n = objs.length;
    for (const o of objs) {
      const u = o.userData, a = t * .22 + u.phase, e = easeOutBack(clamp01((te - .55 - u.i * .13) / .9));
      const rr = R * (1 + p * 1.6) * world.scale.x;
      tmp.set(world.position.x + Math.cos(a) * rr, headW.y + .1 + Math.sin(a) * 1.05 + Math.sin(t * .9 + u.i) * .12 + (u.i % 2 ? .18 : -.18) + p * 1.2, Math.sin(a) * rr * .7); // anello inclinato: davanti passa sopra la testa
      u.home.copy(headW).lerp(tmp, e);
      if (o !== drag) {
        if (u.back) { o.position.lerp(u.home, 5 * dt); if (o.position.distanceTo(u.home) < .05) u.back = 0; } else o.position.copy(u.home);
        o.rotation.y += dt * (.5 + u.i * .05); o.rotation.x = Math.sin(t * .7 + u.phase) * .25;
      }
      const k = (o === hover || o === drag ? 1.3 : 1) * Math.max(e, .001) * world.scale.x;
      u.s += (k - u.s) * Math.min(1, 10 * dt); o.scale.setScalar(Math.max(u.s, .001));
    }

    // camera: vista frontale → sopra la testa → dentro la testa
    camA.set(0, .9, baseZ); lookA.set(narrow ? 0 : offX * .35, .6, 0);
    const s1 = easeInOut(clamp01(p / .62)), s2 = easeInOut(clamp01((p - .62) / .38));
    camB.set(headW.x, headW.y + 2.6, headW.z + 2.2); lookB.copy(headW);
    camera.position.copy(camA).lerp(camB, s1); look.copy(lookA).lerp(lookB, s1);
    if (s2 > 0) { camera.position.lerp(tmp.set(headW.x, headW.y - .35, headW.z + .05), s2); look.lerp(tmp.set(headW.x, headW.y - 3, headW.z), s2); }
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  function loop() { cancelAnimationFrame(raf); const step = () => { if (!visible || document.hidden) return; frame(); raf = requestAnimationFrame(step); }; step(); }
  const onVis = () => { if (!document.hidden) loop(); };
  document.addEventListener('visibilitychange', onVis);
  loop();
  return { setProgress: (p) => { progress = p; }, dispose: () => { cancelAnimationFrame(raf); visible = false; document.removeEventListener('visibilitychange', onVis); renderer.dispose(); } };
}
