// Maakt van de renderpassen transparante lagen: object met zijn eigen schaduw, en de lege achterwand.
// Methode: object op een zwarte en op de gewone achterwand (zonder schaduw) geeft de dekking (alpha);
// de pas mét schaduw geeft daarnaast hoeveel de achterwand donkerder wordt. node matte-lagen.mjs
import fs from 'fs'; import path from 'path'; import url from 'url';
import { createRequire } from 'module';
const require = createRequire(path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../../package.json'));
const sharp = require('sharp');
const here = path.dirname(url.fileURLToPath(import.meta.url)), r = path.join(here, '_render');
const lees = async (n) => { const { data, info } = await sharp(path.join(r, `${n}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const P = await lees('wand');
const Z = await lees('wand-zw');
const { w, h } = P, N = w * h;
const lagen = {};
for (const l of ['g40', 'glas', 'hop', 'mout']) {
  const A = (await lees(`${l}-los`)).d, B = (await lees(`${l}-zw`)).d, S = (await lees(`${l}-sch`)).d;
  const out = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) {
    let q = 0, sh = 0, pw = 0;
    for (let c = 0; c < 3; c++) {
      const z = Z.d[i * 3 + c] / 255, p = P.d[i * 3 + c] / 255 - z, a = A[i * 3 + c] / 255, b = B[i * 3 + c] / 255, s = S[i * 3 + c] / 255;
      q += (a - b) * p; pw += p * p;            // kleinste-kwadraten (1-alpha)
      sh += s;
    }
    let inv = Math.min(1, Math.max(0, q / pw));     // 1 - alpha
    if (inv > 0.985) inv = 1;
    const alpha = 1 - inv;
    // schaduwfactor op de wand: S = alpha*F + inv*P*s
    // object voorvermenigvuldigd: B - inv*Z
    const F = [0, 1, 2].map((c) => Math.max(0, B[i * 3 + c] / 255 - inv * Z.d[i * 3 + c] / 255));
    let sch = 1;
    if (inv > 0.08) {
      let num = 0, den = 0;
      for (let c = 0; c < 3; c++) { const p = P.d[i * 3 + c] / 255; num += (S[i * 3 + c] / 255 - F[c]) * inv * p; den += (inv * p) ** 2; }
      sch = Math.min(1, Math.max(0, num / den));
    }
    const tot = alpha + inv * (1 - sch);
    if (tot < 0.004) continue;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.min(255, Math.round(255 * F[c] / tot));
    out[i * 4 + 3] = Math.round(tot * 255);
  }
  lagen[l] = out;
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toFile(path.join(r, `laag-${l}.png`));
  console.log('laag', l);
}
// controle: alle lagen over de wand tegen de pas met alles
const ALL = (await lees('alles')).d; const comp = Buffer.from(P.d);
for (const l of ['g40', 'hop', 'mout', 'glas']) { const L = lagen[l]; for (let i = 0; i < N; i++) { const a = L[i * 4 + 3] / 255; if (!a) continue; for (let c = 0; c < 3; c++) comp[i * 3 + c] = Math.round(L[i * 4 + c] * a + comp[i * 3 + c] * (1 - a)); } }
let som = 0, max = 0; for (let i = 0; i < comp.length; i++) { const e = Math.abs(comp[i] - ALL[i]); som += e; if (e > max) max = e; }
console.log('afwijking samengesteld vs alles: gemiddeld', (som / comp.length).toFixed(2), 'max', max);
await sharp(comp, { raw: { width: w, height: h, channels: 3 } }).png().toFile(path.join(r, 'controle-samengesteld.png'));
