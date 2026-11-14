import { useRef } from 'react';
import { SITE } from '../data/site';
import { useParallax } from '../hooks/useParallax';

// De kop: Brams kleiscène in vijf lagen (achterwand, G40, glas, hop, mout), elk met zijn eigen schaduw.
// Diepte = welk deel van de scrollafstand een laag meeschuift; hoe verder weg, hoe meer.
const LAGEN = [
  { naam: 'wand', diepte: 0.5 },
  { naam: 'g40', diepte: 0.3 },
  { naam: 'glas', diepte: 0.18 },
  { naam: 'hop', diepte: 0.16 },
  { naam: 'mout', diepte: 0.08 },
] as const;
const DIEPTE = LAGEN.map((l) => l.diepte);
const SRC = (naam: string, ext: string) => [960, 1600, 2400].map((w) => `/media/kop/${naam}-${w}.${ext} ${w}w`).join(', ');

export function Kop({ minderBeweging }: { minderBeweging: boolean }) {
  const kop = useRef<HTMLElement>(null);
  const lagen = useRef<(HTMLElement | null)[]>([]);
  useParallax(kop, lagen, DIEPTE, minderBeweging);

  return (
    <section className="kop" ref={kop} aria-labelledby="kop-titel">
      <div className="kop-beeld" aria-hidden="true">
        {LAGEN.map((l, i) => (
          <picture key={l.naam} className={`laag laag-${l.naam}`} ref={(el) => { lagen.current[i] = el; }}>
            <source type="image/avif" srcSet={SRC(l.naam, 'avif')} sizes="(min-width: 1100px) 100vw, 160vw" />
            <img
              src={`/media/kop/${l.naam}-1600.webp`}
              srcSet={SRC(l.naam, 'webp')}
              sizes="(min-width: 1100px) 100vw, 160vw"
              width={2400}
              height={1350}
              alt=""
              decoding="async"
              fetchPriority={i < 2 ? 'high' : 'auto'}
            />
          </picture>
        ))}
      </div>
      <div className="kop-tekst">
        <h1 id="kop-titel" className="klei klei-l">
          Hobbybrouwerij <span className="nobr">Wythem</span>
        </h1>
        <p className="kop-intro">
          Wij zijn Coen en Frits. We brouwen bier op een Grainfather G40 en filmen onze brouwdagen voor YouTube, van het
          schroten van de mout tot het proeven.
        </p>
        <div className="knoppen">
          <a className="knop knop-primair" href="#laatste-video">Bekijk de laatste brouwdag</a>
          <a className="knop knop-secundair" href={SITE.youtube}>Naar ons YouTube-kanaal</a>
        </div>
      </div>
    </section>
  );
}
