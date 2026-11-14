// Rendert de kop-scène in lagen en zet ze om naar transparante PNG's (object + eigen schaduw) en een achterwand.
// node render-lagen.mjs [samples] [breedte]   Nodig: Chrome en puppeteer-core in /Users/fcoers/Claude-tools/video/render/.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import url from 'url';
const require = createRequire('/Users/fcoers/Claude-tools/video/render/');
const puppeteer = require('puppeteer-core');
const here = path.dirname(url.fileURLToPath(import.meta.url));
const s = +(process.argv[2] || 32), W = +(process.argv[3] || 2400), H = Math.round(W * 9 / 16);
const uit = path.join(here, '_render'); fs.mkdirSync(uit, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 0,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`] });
const pas = async (naam, q) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('[pageerror]', naam, e.message));
  await page.goto(url.pathToFileURL(path.join(uit, 'kop-lagen.html')).href + `?s=${s}&w=${W}&h=${H}&${q}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.ready === true', { timeout: 0 });
  const b = await page.evaluate(() => document.getElementById('c').toDataURL('image/png').split(',')[1]);
  fs.writeFileSync(path.join(uit, `${naam}.png`), Buffer.from(b, 'base64'));
  console.log('klaar', naam); await page.close();
};
const t0 = Date.now();
await pas('wand', 'laag=');
await pas('wand-zw', 'laag=&wand=zwart&schaduw=uit');
await pas('alles', 'laag=g40,glas,hop,mout');
for (const l of ['g40', 'glas', 'hop', 'mout']) {
  await pas(`${l}-zw`, `laag=${l}&wand=zwart&schaduw=uit`);
  await pas(`${l}-los`, `laag=${l}&schaduw=uit`);
  await pas(`${l}-sch`, `laag=${l}`);
}
await browser.close();
console.log('tijd', Math.round((Date.now() - t0) / 1000), 's');
