#!/usr/bin/env python3
"""Bouwt _render/kop-lagen.html: Brams kop-scène (beeld/_bron/kleibeelden.js, ongewijzigd gelezen) met losse lagen.
URL-parameters: laag=g40,glas,hop,mout (welke klei zichtbaar is), wand=zwart (achterwand zwart, voor de matte),
schaduw=uit (achterwand ontvangt geen schaduw). Renderen: node render-lagen.mjs."""
import base64, pathlib
d = pathlib.Path(__file__).parent
sg = d.parents[5] / 'Styleguides' / 'Hobbybrouwerij Wythem'
bron, intro = sg / 'beeld' / '_bron', sg / 'motion' / 'clay-intro'
rd = lambda p: p.read_text()
js = rd(bron / 'kleibeelden.js').replace('/*KIT*/', rd(bron / 'klei-kit.js'))

def vervang(oud, nieuw):
    global js
    assert js.count(oud) == 1, oud
    js = js.replace(oud, nieuw)

vervang("const SCENE = new URLSearchParams(location.search).get('scene') || 'kop';",
        "const SCENE = 'kop'; const LQ = new URLSearchParams(location.search);"
        " const LAAG = (LQ.get('laag') ?? 'g40,glas,hop,mout').split(','); const ZIEN = (n, o) => { o.visible = LAAG.includes(n); return o; };")
vervang("card: '#eceff2',", "card: LQ.get('wand') === 'zwart' ? '#000000' : '#eceff2',")
vervang("card.receiveShadow = true;", "card.receiveShadow = LQ.get('schaduw') !== 'uit';")
vervang("const k = g40(); k.position.set(1.95, 0, -0.3); k.rotation.y = -0.2; scene.add(k);",
        "S.R.grain = 0; S.R.bloom = 0; S.R.vignette = 0;"
        " const k = ZIEN('g40', g40()); k.position.set(1.95, 0, -0.3); k.rotation.y = -0.2; scene.add(k);")
vervang("const t = tulp(); t.position.set(3.0, 0, 0.75); t.scale.setScalar(0.66); scene.add(t);\n          hop(0.85, 0.75, 0.5, 1.25, 50);\n          moutkorrels(scene, 16, [2.15, 1.15], 0.5, 31);",
        "const t = ZIEN('glas', tulp()); t.position.set(3.0, 0, 0.75); t.scale.setScalar(0.66); scene.add(t);\n"
        "          ZIEN('hop', hop(0.85, 0.75, 0.5, 1.25, 50));\n"
        "          { const voor = new Set(scene.children); moutkorrels(scene, 16, [2.15, 1.15], 0.5, 31); scene.children.filter((c) => !voor.has(c)).forEach((c) => ZIEN('mout', c)); }")

html = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Kop in lagen</title>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&display=swap" rel="stylesheet">
<style>html,body{{margin:0;background:#111}}canvas{{width:100vw;height:auto;display:block}}</style>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}}}</script>
</head><body><canvas id="c" width="1920" height="1080"></canvas>
<script type="module">
import * as THREE from 'three';
window.THREE = THREE;
const add = (id) => {{ const s = document.createElement('script'); s.textContent = document.getElementById(id).textContent; document.head.appendChild(s); }};
['kit-stage', 'kit-text3d', 'logo', 'style'].forEach(add);
const q = new URLSearchParams(location.search);
const W = +q.get('w') || 1920, H = +q.get('h') || 1080, cv = document.getElementById('c'); cv.width = W; cv.height = H;
const S = await K.run(cv, window.STYLES[window.STYLES.length - 1], {{ samples: +q.get('s') || 6, width: W, height: H }});
S.seek(0); window.ready = true;
</script>
<script type="text/plain" id="kit-stage">{rd(intro / 'stage.js')}</script>
<script type="text/plain" id="kit-text3d">{rd(intro / 'text3d.js')}</script>
<script type="text/plain" id="logo">{rd(intro / 'logo-paths.js')}</script>
<script type="text/plain" id="style">{js}</script>
</body></html>'''
(d / '_render').mkdir(exist_ok=True)
(d / '_render' / 'kop-lagen.html').write_text(html)
print('ok')
