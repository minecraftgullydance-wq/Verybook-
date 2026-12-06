import * as THREE from 'three';
import { GLTFLoader } from '../vendor/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/addons/libs/meshopt_decoder.module.js';

// La Testa: busto in "gesso" procedurale + oggetti-pensiero in orbita (trascinabili, cliccabili).
export function initHead(canvas, items, { onPick, onDistracted, lowPower }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'low-power' });
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.25 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.4, 12);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x5e1a27, 1.0));
  const key = new THREE.DirectionalLight(0xfff4e0, 1.9); key.position.set(-4, 5, 5); scene.add(key);
  const fill = new THREE.PointLight(0xd9a62e, 6, 12); fill.position.set(3, -1, 4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xd4a3a0, 1.2); rim.position.set(5, 1, -4); scene.add(rim);

  const gesso = new THREE.MeshStandardMaterial({ color: 0xf3ead7, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  const dark  = new THREE.MeshStandardMaterial({ color: 0x1e1416, roughness: 0.6 });
  const bust = new THREE.Group(); scene.add(bust);

  // testa (sfera allungata), con calotta separata
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.82), gesso);
  skull.scale.set(0.92, 1.12, 0.98); skull.position.y = 0.9; bust.add(skull);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.18), gesso);
  cap.scale.copy(skull.scale); cap.position.set(0.55, 1.35, -0.1); cap.rotation.z = -0.45; bust.add(cap);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.49, 32), dark);
  inner.rotation.x = -Math.PI / 2; inner.position.y = 1.84; inner.scale.set(1, 1.05, 1); bust.add(inner);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.1, 32), gesso); neck.position.y = -0.35; bust.add(neck);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.35, 48), gesso); base.position.y = -1.1; bust.add(base);
  // viso minimale: naso, occhi chiusi (archetti), sguardo "altrove"
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 16), gesso); nose.position.set(0, 0.85, 0.98); nose.rotation.x = Math.PI / 2 - 0.2; bust.add(nose);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 24, Math.PI), dark);
    eye.position.set(0.33 * s, 1.1, 0.86); eye.rotation.set(0, s * 0.35, Math.PI); bust.add(eye);
  }
  bust.position.y = -0.9;

  // oggetti-pensiero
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
    const m = (mk[it.id] || mk.carta)(new THREE.Color(it.colore));
    const root = new THREE.Group(); root.add(m); root.userData = { id: it.id, nome: it.nome, phase: (i / items.length) * Math.PI * 2, speed: .22 + (i % 3) * .05, yo: (i % 2 ? 1 : -1) * (.6 + i * .12), home: new THREE.Vector3(), drag: 0 };
    root.traverse((o) => { o.userData.root = root; });
    scene.add(root); return root;
  });

  let baseZ = 12, offX = 0, offY = -0.9, orbitCx = 0;

  // ---- Modelli reali (GLB ottimizzati da STL Meshy). Se il caricamento fallisce restano le forme procedurali. ----
  const CUT = 0.86, H = 3.6;                 // taglio della testa (frazione dell'altezza) e altezza busto in unità scena
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  let calotta = null;
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const load = (n) => gl.loadAsync(new URL(`../modelli/${n}.${document.documentElement.hasAttribute('data-anteprima') ? 'json' : 'glb'}`, import.meta.url).href).then((g) => g.scene);
  (async () => {
    try {
      const [busto, dome] = await Promise.all([load('busto'), load('calotta')]);
      bust.clear(); bust.scale.setScalar(1);
      busto.scale.setScalar(H); busto.position.y = 0;
      const meshes = []; busto.traverse((o) => { if (o.isMesh) meshes.push(o); });
      for (const o of meshes) {
        o.material.clippingPlanes = [cutPlane];
        o.add(new THREE.Mesh(o.geometry, new THREE.MeshStandardMaterial({ color: 0x2a1015, roughness: 1, side: THREE.BackSide, clippingPlanes: [cutPlane] }))); }
      bust.add(busto);
      dome.traverse((o) => { if (o.isMesh) o.material.side = THREE.DoubleSide; });
      dome.scale.setScalar(H * 0.41); calotta = dome; bust.add(dome);
      bust.userData.model = true; layout(canvas.clientWidth);
    } catch (e) { console.warn('Modelli 3D non caricati, uso forme semplici', e); }
    const sub = { fumi: ['candela', 0.9], pelle: ['barattolo', 0.85], carta: ['lettera', 1.25] };
    for (const o of objs) { const s = sub[o.userData.id]; if (!s) continue;
      try { const m = await load(s[0]); const bb = new THREE.Box3().setFromObject(m); m.scale.multiplyScalar(s[1]); m.position.y = -(bb.max.y - bb.min.y) * s[1] / 2;
        o.clear(); o.add(m); o.traverse((c) => { c.userData.root = o; }); } catch (e) { console.warn(e); } }
  })();

  let baseZ2;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3();
  let target = { x: 0, y: 0 }, drag = null, down = null, hover = null, idle = 0, distractUntil = 0, progress = 0, visible = true, raf = 0;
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
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), h.position); canvas.style.cursor = 'grabbing';
  });
  const release = (e) => {
    if (!drag) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const d = drag; drag = null; canvas.style.cursor = '';
    if (moved < 6) onPick(d.userData.id); else d.userData.drag = 1; // torna in orbita
  };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  // tastiera: gli oggetti sono raggiungibili anche dai link HTML alternativi (vedi app.js)

  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    layout(w); };
  function layout(w){ const wide = w >= 900, narrow = w < 640; baseZ = wide ? 12.5 : narrow ? 17 : 14; offX = wide ? 3.2 : 0; offY = narrow ? 0.9 : -0.9; bust.position.set(offX, offY + (bust.userData.model ? (narrow ? -0.7 : -1.6) : 0), 0); bust.scale.setScalar(bust.userData.model ? (narrow ? .72 : 1) : 1); orbitCx = offX; }
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(canvas);

  const clock = new THREE.Clock(); const R = 3.0;
  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime; idle += dt;
    const distracted = performance.now() < distractUntil;
    if (idle > 8 && !distracted) { distractUntil = performance.now() + 2600; idle = 0; onDistracted && onDistracted(); }
    const ty = distracted ? -.9 : target.x * .5, tx = distracted ? .12 : -target.y * .18;
    bust.rotation.y += (ty - bust.rotation.y) * 3 * dt; bust.rotation.x += (tx - bust.rotation.x) * 3 * dt;
    cap.position.y = 1.35 + Math.sin(t * 1.3) * .05;
    if (calotta) { bust.updateMatrixWorld(); const lift = (distracted ? .55 : .3) + Math.sin(t * 1.3) * .03;
      calotta.position.set(H * 0.005, H * (CUT + lift * .5), H * 0.036); calotta.rotation.set(0, 0, -.35 - Math.sin(t * .9) * .05);
      cutPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, -1, 0).transformDirection(bust.matrixWorld), new THREE.Vector3(0, H * CUT, 0).applyMatrix4(bust.matrixWorld)); }
    const zoom = progress; camera.position.z = baseZ - zoom * 5; camera.position.y = .4 + zoom * 1.2;
    for (const o of objs) {
      const u = o.userData, a = t * u.speed + u.phase;
      u.home.set(orbitCx + Math.cos(a) * R, offY + 2.2 + Math.sin(t * .6 + u.phase) * .3 + u.yo * .35, Math.sin(a) * R * .55);
      if (o === drag) continue;
      o.position.lerp(u.home, u.drag ? 4 * dt : 1);
      if (u.drag && o.position.distanceTo(u.home) < .05) u.drag = 0;
      o.rotation.y += dt * .6; o.rotation.x = Math.sin(t + u.phase) * .3;
      { const k = o === hover || o === drag ? 1.3 : 1; o.scale.setScalar(o.scale.x + (k - o.scale.x) * 8 * dt); }
    }
    renderer.render(scene, camera);
  }
  function loop() { cancelAnimationFrame(raf); const step = () => { if (!visible || document.hidden) return; frame(); raf = requestAnimationFrame(step); }; step(); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  loop();
  return { setProgress: (p) => { progress = p; }, dispose: () => { cancelAnimationFrame(raf); visible = false; renderer.dispose(); } };
}
