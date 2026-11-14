// Ververst de videolijst: de nieuwste vier video's van @brouwerijwythem.
// Gebruik: npm run videos   (daarna npm run build)
// Nodig: yt-dlp (Homebrew). Schrijft src/data/videos.json en de thumbnails in public/media/videos/.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import sharp from 'sharp';

const KANAAL = 'https://www.youtube.com/@brouwerijwythem/videos';
const AANTAL = 4;
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const uitMap = path.join(root, 'public', 'media', 'videos');
const json = path.join(root, 'src', 'data', 'videos.json');
const BREEDTES = [480, 960, 1280];

const ytdlp = (args) => execFileSync('yt-dlp', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const lijst = JSON.parse(ytdlp(['--flat-playlist', '--playlist-end', String(AANTAL), '-J', KANAAL]));
const ids = lijst.entries.slice(0, AANTAL).map((e) => e.id);
fs.mkdirSync(uitMap, { recursive: true });

const videos = [];
for (const id of ids) {
  const v = JSON.parse(ytdlp(['-J', '--skip-download', `https://www.youtube.com/watch?v=${id}`]));
  const d = v.upload_date; // JJJJMMDD
  const datum = d ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : null;
  // grootste beschikbare thumbnail; 4:3 met zwarte balken wordt hieronder naar 16:9 bijgesneden
  let buf = null;
  for (const q of ['maxresdefault', 'hq720', 'sddefault', 'hqdefault']) {
    const res = await fetch(`https://i.ytimg.com/vi/${id}/${q}.jpg`);
    if (res.ok) { buf = Buffer.from(await res.arrayBuffer()); break; }
  }
  if (!buf) throw new Error(`geen thumbnail voor ${id}`);
  const meta = await sharp(buf).metadata();
  const maxB = Math.max(...BREEDTES.filter((b) => b <= (meta.width || 0)), 480);
  for (const w of BREEDTES.filter((b) => b <= maxB)) {
    const basis = sharp(buf).resize({ width: w, height: Math.round((w * 9) / 16), fit: 'cover' });
    await basis.clone().webp({ quality: 78 }).toFile(path.join(uitMap, `${id}-${w}.webp`));
    await basis.clone().avif({ quality: 52 }).toFile(path.join(uitMap, `${id}-${w}.avif`));
    if (w === maxB) await basis.clone().jpeg({ quality: 82 }).toFile(path.join(uitMap, `${id}.jpg`));
  }
  videos.push({
    id,
    titel: v.title,
    datum,
    duurSeconden: v.duration ?? null,
    beschrijving: (v.description || '').split('\n').map((r) => r.trim()).filter(Boolean)[0] || '',
    breedtes: BREEDTES.filter((b) => b <= maxB),
  });
  console.log('video', id, datum, v.title);
}

fs.mkdirSync(path.dirname(json), { recursive: true });
fs.writeFileSync(json, JSON.stringify({ kanaal: 'https://www.youtube.com/@brouwerijwythem', opgehaald: new Date().toISOString().slice(0, 10), videos }, null, 2) + '\n');
// oude thumbnails opruimen
const houd = new Set(ids);
for (const f of fs.readdirSync(uitMap)) if (!houd.has(f.replace(/(-\d+)?\.(webp|avif|jpg)$/, ''))) fs.rmSync(path.join(uitMap, f));
console.log('klaar:', json);
