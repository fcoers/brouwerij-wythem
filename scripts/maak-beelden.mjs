// Zet bronbeelden om naar webbeelden in public/: kleilagen van de kop (avif + webp in drie breedtes),
// logo, favicons en de deelafbeelding. npm run beelden   (de lagen zelf: scripts/lagen/, zie README)
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import sharp from 'sharp';
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const claude = path.resolve(root, '../../../..');
const sg = path.join(claude, 'Styleguides', 'Hobbybrouwerij Wythem');
const lagen = path.join(root, 'scripts', 'lagen', '_render');
const pub = path.join(root, 'public');
const kop = path.join(pub, 'media', 'kop'); fs.mkdirSync(kop, { recursive: true });

// 1. kop in lagen. Alle lagen zijn even groot (2880x1620) zodat ze op elkaar passen.
const BREEDTES = [960, 1600, 2400];
// De render is iets lichter dan de achterwand van de site (onderrand #F7EDDE tegen #EFE6D6). Alle lagen gaan met
// dezelfde factor omlaag, zodat de onderrand naadloos overloopt in de pagina en de lagen onderling blijven kloppen.
const TOON = 0.968;
const bronnen = { wand: 'wand.png', g40: 'laag-g40.png', glas: 'laag-glas.png', hop: 'laag-hop.png', mout: 'laag-mout.png' };
for (const [naam, f] of Object.entries(bronnen)) {
  for (const w of BREEDTES) {
    const b = sharp(path.join(lagen, f)).linear([TOON, TOON, TOON, ...(naam === 'wand' ? [] : [1])], [0, 0, 0, ...(naam === 'wand' ? [] : [0])]).resize({ width: w });
    await b.clone().avif({ quality: naam === 'wand' ? 40 : 55, effort: 6 }).toFile(path.join(kop, `${naam}-${w}.avif`));
    await b.clone().webp({ quality: naam === 'wand' ? 72 : 80, alphaQuality: 90 }).toFile(path.join(kop, `${naam}-${w}.webp`));
  }
  console.log('laag', naam);
}

// 2. logo (horizontaal, op licht) voor de kopregel: 2x van 48 px hoog
const logoH = path.join(sg, 'bronmateriaal', 'wythem-logo-horizontaal-op-licht.png');
await sharp(logoH).resize({ height: 96 }).webp({ quality: 90 }).toFile(path.join(pub, 'media', 'logo-wythem.webp'));
await sharp(logoH).resize({ height: 96 }).png().toFile(path.join(pub, 'media', 'logo-wythem.png'));

// 3. favicons uit het beeldmerk
const merkPng = path.join(sg, 'bronmateriaal', 'wythem-beeldmerk-kleur.png');
const vierkant = (n) => sharp(merkPng).resize({ width: n, height: n, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
await vierkant(180).flatten({ background: '#EFE6D6' }).png().toFile(path.join(pub, 'apple-touch-icon.png'));
await vierkant(512).png().toFile(path.join(pub, 'icon-512.png'));
const ico32 = await vierkant(32).png().toBuffer();
const hdr = Buffer.alloc(22); hdr.writeUInt16LE(0, 0); hdr.writeUInt16LE(1, 2); hdr.writeUInt16LE(1, 4);
hdr.writeUInt8(32, 6); hdr.writeUInt8(32, 7); hdr.writeUInt16LE(1, 10); hdr.writeUInt16LE(32, 12);
hdr.writeUInt32LE(ico32.length, 14); hdr.writeUInt32LE(22, 18);
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([hdr, ico32]));
const svg = fs.readFileSync(path.join(sg, 'bronmateriaal', 'wythem-beeldmerk-kleur.svg'), 'utf8')
  .replace(/(\d+)\.0(?=[ ,"LZMC])/g, '$1').replace(/ width="\d+" height="\d+"/, '');
fs.writeFileSync(path.join(pub, 'favicon.svg'), svg);

// 4. deelafbeelding 1200x630: de kleiscène met het logo links op de lege achterwand
const alles = await sharp(path.join(lagen, 'alles.png')).resize({ width: 1200, height: 630, fit: 'cover', position: 'right' }).toBuffer();
const logo = await sharp(logoH).resize({ width: 520 }).toBuffer();
await sharp(alles).composite([{ input: logo, left: 64, top: 96 }]).jpeg({ quality: 85 }).toFile(path.join(pub, 'og-wythem.jpg'));
console.log('klaar');

// 5. los glas (met eigen schaduw) voor de sectie "niet te koop": bijgesneden op de dekking
{
  const { data, info } = await sharp(path.join(lagen, 'laag-glas.png')).raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const m = 8, box = { left: Math.max(0, x0 - m), top: Math.max(0, y0 - m), width: Math.min(info.width, x1 + m) - Math.max(0, x0 - m), height: Math.min(info.height, y1 + m) - Math.max(0, y0 - m) };
  // de schaduw loopt in de render tegen de rechterrand van het beeld; laat hem daar zacht uitlopen in plaats van hard af te breken
  const uit = await sharp(path.join(lagen, 'laag-glas.png')).linear([TOON, TOON, TOON, 1], [0, 0, 0, 0]).extract(box).raw().toBuffer();
  const zone = Math.round(box.width * 0.35);
  for (let y = 0; y < box.height; y++) for (let x = box.width - zone; x < box.width; x++) {
    const t = (box.width - 1 - x) / zone, f = t * t * (3 - 2 * t);
    uit[(y * box.width + x) * 4 + 3] = Math.round(uit[(y * box.width + x) * 4 + 3] * f);
  }
  for (const w of [240, 480]) {
    const b = sharp(uit, { raw: { width: box.width, height: box.height, channels: 4 } }).resize({ width: w });
    await b.clone().avif({ quality: 55 }).toFile(path.join(pub, 'media', `glas-${w}.avif`));
    await b.clone().webp({ quality: 82 }).toFile(path.join(pub, 'media', `glas-${w}.webp`));
  }
  fs.writeFileSync(path.join(root, 'src', 'data', 'glas.json'), JSON.stringify({ breedte: box.width, hoogte: box.height }) + '\n');
  console.log('glas', box);
}
