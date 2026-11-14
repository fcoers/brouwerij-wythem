import { useRef } from 'react';
import { SITE } from '../data/site';
import { useOnthul } from '../hooks/useOnthul';
import glas from '../data/glas.json';

export function NietTeKoop({ minderBeweging }: { minderBeweging: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useOnthul(ref, minderBeweging);
  return (
    <section className="sectie sectie-koop" ref={ref} aria-labelledby="koop-kop">
      <div className="binnen koop">
        <div className="koop-tekst">
          <h2 id="koop-kop" className="klei">Ons bier is niet te koop</h2>
          <p>
            Wij zijn hobbybrouwers. Het bier dat we hier brouwen, verkopen we niet. Voor de verkoop hebben we een eigen
            brouwerij: CO&amp;CO Craft Beers.
          </p>
          <a className="knop knop-secundair" href={SITE.coco}>Naar CO&amp;CO Craft Beers</a>
        </div>
        <picture className="koop-beeld">
          <source type="image/avif" srcSet="/media/glas-240.avif 240w, /media/glas-480.avif 480w" sizes="200px" />
          <img
            src="/media/glas-480.webp"
            srcSet="/media/glas-240.webp 240w, /media/glas-480.webp 480w"
            sizes="200px"
            width={glas.breedte}
            height={glas.hoogte}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
    </section>
  );
}
