# Site Hobbybrouwerij Wythem

Onepager voor brouwerij-wythem.nl in de kleistijl (`Styleguides/Hobbybrouwerij Wythem/DESIGN.md`).
React, TypeScript en Vite. De pagina wordt bij de build voorgerenderd tot gewone HTML, dus de inhoud is ook zonder JavaScript leesbaar.

## Bekijken

```
npm install          # eenmalig
npm run build        # bouwt dist/ (testversie, met noindex)
npm run preview      # open http://localhost:4173
```

Tijdens het bouwen aan de site: `npm run dev` (http://localhost:5173).

## Live zetten

`LIVE=1 npm run build` bouwt de versie zonder noindex. Alleen die versie gaat naar brouwerij-wythem.nl, en pas na de keuring.
De inhoud van `dist/` is een statische site: elke webhost of GitHub Pages kan hem tonen.

## Video's verversen

Na een nieuwe video op YouTube:

```
npm run videos       # haalt de nieuwste vier video's op met yt-dlp (Homebrew)
npm run build
```

Dit vult `src/data/videos.json` en zet de thumbnails als avif en webp in `public/media/videos/`. De nieuwste komt groot in beeld, de drie daarvoor in de carrousel.

## Beelden

- Kop: Brams kleiscène `kop` in vijf lagen (achterwand, G40, glas, hop, mout), elk met eigen schaduw. De lagen komen uit
  `scripts/lagen/`: `python3 bouw-lagen-html.py`, `node render-lagen.mjs 40 2880`, `node matte-lagen.mjs`. Brams bronbestanden
  worden alleen gelezen, niet gewijzigd. Daarna `npm run beelden` voor de webbeelden, favicons en de deelafbeelding.
- Verandert de kleiscène (bijvoorbeeld een nieuwe bierkleur), dan deze drie stappen opnieuw draaien.

## Beweging

Parallax op de kop (alleen transform, een gedempte veer zodat de beweging langzaam begint en stopt), secties die zacht in beeld komen,
en de carrousel die per klik één kaart opschuift. Bij "minder beweging" staat alles stil.

---
Transparantie GenAI: deze site is gebouwd door Roel, een AI-teamlid (Claude), op basis van de huisstijl en de kleibeelden van het team en
de video's van het eigen YouTube-kanaal. De kleibeelden zijn met code gebouwd en gerenderd, niet als foto gegenereerd. Frits heeft de
opdracht en de richting bepaald en beoordeelt het resultaat. Human-AI Agency-label: Creative Director.
