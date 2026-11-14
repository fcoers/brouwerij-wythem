// Zet de pagina na de build als echte HTML in dist/index.html (leesbaar zonder JavaScript), met schema.org,
// robots.txt en sitemap.xml. De testversie krijgt noindex; alleen LIVE=1 npm run build geeft een
// indexeerbare versie.
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const LIVE = process.env.LIVE === '1';
const SITE = 'https://brouwerij-wythem.nl/';

const { render } = await import(url.pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);
const { videos, kanaal } = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'videos.json'), 'utf8'));

const iso8601 = (s) => (s == null ? undefined : `PT${Math.floor(s / 60)}M${s % 60}S`);
const jsonld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': SITE + '#organisatie',
      name: 'Hobbybrouwerij Wythem',
      url: SITE,
      logo: SITE + 'icon-512.png',
      sameAs: [kanaal, 'https://www.instagram.com/brouwerij_wythem/', 'https://www.facebook.com/brouwerijwythem/'],
    },
    ...videos.map((v) => ({
      '@type': 'VideoObject',
      name: v.titel,
      description: v.beschrijving || v.titel,
      thumbnailUrl: [`${SITE}media/videos/${v.id}.jpg`],
      uploadDate: v.datum ?? undefined,
      duration: iso8601(v.duurSeconden),
      embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
      url: `https://www.youtube.com/watch?v=${v.id}`,
      publisher: { '@id': SITE + '#organisatie' },
    })),
  ],
};

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const app = render();
const assets = fs.readdirSync(path.join(dist, 'assets'));
const font = (re) => assets.find((f) => re.test(f));
const preload = [
  font(/^fredoka-latin-600-normal-.*\.woff2$/),
  font(/^inter-latin-400-normal-.*\.woff2$/),
].filter(Boolean).map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`).join('\n    ');

html = html
  .replace('<!--app-->', app)
  .replace('<!--robots-->', LIVE ? '' : '<meta name="robots" content="noindex, nofollow" />')
  .replace('<!--preload-->', preload)
  .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`);
fs.writeFileSync(path.join(dist, 'index.html'), html);

fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
const vandaag = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}</loc><lastmod>${vandaag}</lastmod></url>\n</urlset>\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`voorgerenderd (${LIVE ? 'live, indexeerbaar' : 'testversie, noindex'})`);
