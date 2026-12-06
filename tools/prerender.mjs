// Genera dist/: una pagina HTML statica per ogni rotta (SEO, anteprime social), sitemap e robots.
// Uso: SITE_URL=https://www.dominio.it node prerender.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { render, ROTTE, nf } from '../sito/js/pages.js';
import { build } from 'esbuild';
const SITE = (process.env.SITE_URL || 'https://www.example.com').replace(/\/$/, ''), SRC = '../sito', OUT = '../dist';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
rmSync(OUT, { recursive: true, force: true }); cpSync(SRC, OUT, { recursive: true });
const shell = readFileSync(`${SRC}/index.html`, 'utf8').replace(/<script type="importmap">.*?<\/script>\n/, '');
const page = (path, r) => {
  const title = r.title.includes('La Testa Altrove') ? r.title : `${r.title} · La Testa Altrove`;
  const seo = [`<link rel="canonical" href="${SITE}${path}">`, `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(r.desc)}">`, `<meta property="og:url" content="${SITE}${path}">`,
    r.noindex ? '<meta name="robots" content="noindex">' : '', r.jsonld ? `<script type="application/ld+json">${JSON.stringify(r.jsonld).replace(/</g, '\\u003c')}</script>` : ''].join('\n');
  return shell.replace(/<title>.*<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${esc(r.desc)}`).replace('<!--SEO-->', seo).replace('<!--MAIN-->', r.html);
};
for (const path of ROTTE) { const dir = OUT + (path === '/' ? '' : path); mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/index.html`, page(path, render(path))); }
writeFileSync(`${OUT}/404.html`, page('/404', nf()));
const org = { '@context': 'https://schema.org', '@type': 'Store', name: 'La Testa Altrove', url: SITE, slogan: 'Oggetti per menti curiose.' };
writeFileSync(`${OUT}/index.html`, readFileSync(`${OUT}/index.html`, 'utf8').replace('<!--SEO-->', '').replace('</head>', `<script type="application/ld+json">${JSON.stringify(org)}</script>\n</head>`));
writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROTTE.filter((r) => r !== '/preferiti').map((r) => `<url><loc>${SITE}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
// JS: bundle minificato con code-splitting (la scena 3D si carica solo in home); CSS minificato.
rmSync(`${OUT}/js`, { recursive: true }); rmSync(`${OUT}/vendor`, { recursive: true });
await build({ entryPoints: [`${SRC}/js/app.js`], bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: `${OUT}/js`, alias: { three: `${SRC}/vendor/three.module.js` }, legalComments: 'linked' });
await build({ entryPoints: [`${SRC}/css/style.css`], minify: true, outfile: `${OUT}/css/style.css`, allowOverwrite: true });
console.log(`dist/: ${ROTTE.length} pagine + 404, sitemap, robots (SITE_URL=${SITE})`);

// Anteprima per claude.ai: stessi file della build, percorsi relativi, navigazione interna senza cambiare URL.
const PRE = '../anteprima';
rmSync(PRE, { recursive: true, force: true }); mkdirSync(PRE);
for (const d of ['js', 'css', 'fonts', 'modelli']) cpSync(`${OUT}/${d}`, `${PRE}/${d}`, { recursive: true });
cpSync(`${OUT}/favicon.svg`, `${PRE}/favicon.svg`);
for (const f of (await import('node:fs')).readdirSync(`${PRE}/js`)) if (f.endsWith('.txt')) rmSync(`${PRE}/js/${f}`);
writeFileSync(`${PRE}/index.html`, page('/', render('/')).replace('<html lang="it">', '<html lang="it" data-anteprima>')
  .replace(/(href|src)="\/(css|js|fonts|favicon)/g, '$1="$2').replace('<!--SEO-->', ''));
// claude.ai non serve .glb: converto in glTF JSON con dati incorporati (.json).
{ const { NodeIO } = await import('@gltf-transform/core'); const { EXTMeshoptCompression, KHRMeshQuantization } = await import('@gltf-transform/extensions'); const { MeshoptDecoder, MeshoptEncoder } = await import('meshoptimizer');
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  for (const f of (await import('node:fs')).readdirSync(`${PRE}/modelli`)) { if (!f.endsWith('.glb')) continue;
    const doc = await io.read(`${PRE}/modelli/${f}`); const { json, resources } = await io.writeJSON(doc);
    for (const b of json.buffers || []) if (b.uri && resources[b.uri]) b.uri = 'data:application/octet-stream;base64,' + Buffer.from(resources[b.uri]).toString('base64');
    writeFileSync(`${PRE}/modelli/${f.replace('.glb', '.json')}`, JSON.stringify(json)); rmSync(`${PRE}/modelli/${f}`); } }
console.log('anteprima/: pronta');
