// STL (Meshy, Z-up, senza colore) -> GLB leggero: Y-up, base al centro, saldato, semplificato, materiale di palette, compresso meshopt.
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const SRC = '../assets/modelli/sorgenti/', OUT = '../assets/modelli/glb/';
// colore = palette del brand (gli STL non portano colori). tri = triangoli target.
const MODELLI = {
  busto:   { file: 'Serene_Marble_Muse', tri: 26000, col: [0.95, 0.92, 0.85], rough: 0.85, metal: 0, by: 'height' },
  calotta: { file: 'Ivory_Dome',         tri: 3000,  col: [0.95, 0.92, 0.85], rough: 0.85, metal: 0, by: 'width' },
  candela: { file: 'Pastel_Serenity_Candle', tri: 7000, col: [0.83, 0.64, 0.63], rough: 0.55, metal: 0, by: 'max' },
  barattolo:{ file: 'Honey_Glow_Jar',    tri: 9000,  col: [0.85, 0.65, 0.18], rough: 0.32, metal: 0, by: 'max' },
  lettera: { file: 'Pastel_Correspondence', tri: 9000, col: [0.43, 0.46, 0.22], rough: 0.7, metal: 0, by: 'max' },
};
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });

for (const [nome, m] of Object.entries(MODELLI)) {
  const b = readFileSync(SRC + m.file + '.stl'), n = b.readUInt32LE(80), dv = new DataView(b.buffer, b.byteOffset);
  // 1) leggi + converti assi (x,y,z)->(x,z,-y) + salda vertici
  const map = new Map(), pos = [], idx = new Uint32Array(n * 3);
  for (let t = 0; t < n; t++) for (let j = 0; j < 3; j++) {
    const o = 84 + t * 50 + 12 + j * 12, x = dv.getFloat32(o, true), y = dv.getFloat32(o + 4, true), z = dv.getFloat32(o + 8, true);
    const k = `${Math.round(x * 1e3)},${Math.round(y * 1e3)},${Math.round(z * 1e3)}`; let i = map.get(k);
    if (i === undefined) { i = pos.length / 3; map.set(k, i); pos.push(x, z, -y); }
    idx[t * 3 + j] = i;
  }
  let P = new Float32Array(pos);
  // 2) normalizza: base al centro (y=0), dimensione 1 secondo "by"
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[i + k]); mx[k] = Math.max(mx[k], P[i + k]); }
  const sz = mx.map((v, k) => v - mn[k]), ref = m.by === 'height' ? sz[1] : m.by === 'width' ? Math.max(sz[0], sz[2]) : Math.max(...sz);
  const cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;
  for (let i = 0; i < P.length; i += 3) { P[i] = (P[i] - cx) / ref; P[i + 1] = (P[i + 1] - mn[1]) / ref; P[i + 2] = (P[i + 2] - cz) / ref; }
  // 3) semplifica
  const [si] = MeshoptSimplifier.simplify(idx, P, 3, m.tri * 3, 0.02);
  const [remap, nu] = MeshoptSimplifier.compactMesh(si);
  const Q = new Float32Array(nu * 3); for (let i = 0; i < P.length / 3; i++) if (remap[i] !== 0xffffffff) Q.set(P.subarray(i * 3, i * 3 + 3), remap[i] * 3);
  const I = si; // compactMesh ha già rinumerato gli indici sul posto
  // 4) normali morbide
  const N = new Float32Array(nu * 3);
  for (let t = 0; t < I.length; t += 3) {
    const [a, c, d] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
    const u = [Q[c] - Q[a], Q[c + 1] - Q[a + 1], Q[c + 2] - Q[a + 2]], v = [Q[d] - Q[a], Q[d + 1] - Q[a + 1], Q[d + 2] - Q[a + 2]];
    const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const q of [a, c, d]) { N[q] += f[0]; N[q + 1] += f[1]; N[q + 2] += f[2]; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  // 5b) formato "raw" senza WebAssembly (per pagine con CSP restrittivo): posizioni Uint16 quantizzate, normali Int8, indici Uint16/32
  { const mn2 = [Infinity, Infinity, Infinity], mx2 = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < Q.length; i += 3) for (let k = 0; k < 3; k++) { mn2[k] = Math.min(mn2[k], Q[i + k]); mx2[k] = Math.max(mx2[k], Q[i + k]); }
    const sc = mx2.map((v, k) => (v - mn2[k]) / 65535 || 1), qp = new Uint16Array(Q.length), qn = new Int8Array(N.length);
    for (let i = 0; i < Q.length; i++) { const k = i % 3; qp[i] = Math.round((Q[i] - mn2[k]) / sc[k]); qn[i] = Math.round(N[i] * 127); }
    const qi = nu < 65536 ? Uint16Array.from(I) : I, b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
    mkdirSync('../assets/modelli/raw', { recursive: true });
    writeFileSync(`../assets/modelli/raw/${nome}.json`, JSON.stringify({ min: mn2, scale: sc, col: m.col, rough: m.rough, metal: m.metal, i32: !(qi instanceof Uint16Array), pos: b64(qp), nor: b64(qn), idx: b64(qi) })); }
  // 5) glTF
  const doc = new Document(), buf = doc.createBuffer();
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(Q).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(N).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(I).setBuffer(buf))
    .setMaterial(doc.createMaterial(nome).setBaseColorFactor([...m.col, 1]).setRoughnessFactor(m.rough).setMetallicFactor(m.metal));
  const mesh = doc.createMesh(nome).addPrimitive(prim), node = doc.createNode(nome).setMesh(mesh);
  doc.createScene().addChild(node);
  if (!process.env.NOCOMP) await doc.transform(quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(OUT + nome + '.glb', doc);
  console.log(nome.padEnd(10), n, '->', I.length / 3, 'tri', Math.round(statSync(OUT + nome + '.glb').size / 1024), 'KB', 'altezza norm', (sz[1] / ref).toFixed(2));
}
