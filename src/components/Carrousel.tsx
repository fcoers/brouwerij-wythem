import { KeyboardEvent, PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { VIDEOS, datumNL, duur, duurVoluit } from '../data/site';
import { useOnthul } from '../hooks/useOnthul';
import { VideoSpeler } from './VideoSpeler';

// De drie vorige video's. Eén kaart per klik, met een vloeiende beweging (langzaam in, langzaam uit).
// Bediening: knoppen, pijltjestoetsen als de carrousel focus heeft, vegen op een telefoon,
// en met Tab naar een kaart die buiten beeld staat schuift die vanzelf in beeld.
export function Carrousel({ minderBeweging }: { minderBeweging: boolean }) {
  const sectie = useRef<HTMLElement>(null);
  useOnthul(sectie, minderBeweging);
  const venster = useRef<HTMLDivElement>(null);
  const spoor = useRef<HTMLUListElement>(null);
  const videos = VIDEOS.slice(1, 4);
  const [index, setIndex] = useState(0);
  const [maat, setMaat] = useState({ stap: 0, max: 0, laatste: videos.length - 1 });

  const meet = useCallback(() => {
    const s = spoor.current, w = venster.current;
    if (!s || !w || !s.children.length) return;
    const kaarten = Array.from(s.children) as HTMLElement[];
    const stap = kaarten.length > 1 ? kaarten[1].offsetLeft - kaarten[0].offsetLeft : kaarten[0].offsetWidth;
    const max = Math.max(0, s.scrollWidth - w.clientWidth);
    const laatste = stap ? Math.ceil(max / stap - 0.01) : 0;
    setMaat({ stap, max, laatste });
    setIndex((i) => Math.min(i, laatste));
  }, []);

  useEffect(() => {
    meet();
    const ro = new ResizeObserver(meet);
    if (venster.current) ro.observe(venster.current);
    return () => ro.disconnect();
  }, [meet]);

  const naar = (i: number) => setIndex(Math.max(0, Math.min(maat.laatste, i)));
  const verschuiving = Math.min(index * maat.stap, maat.max);

  const toets = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); naar(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); naar(index - 1); }
  };

  // vegen: alleen een duidelijke horizontale beweging telt
  const veeg = useRef<{ x: number; y: number } | null>(null);
  const omlaag = (e: PointerEvent) => { if (e.pointerType !== 'mouse') veeg.current = { x: e.clientX, y: e.clientY }; };
  const omhoog = (e: PointerEvent) => {
    const v = veeg.current; veeg.current = null;
    if (!v) return;
    const dx = e.clientX - v.x, dy = e.clientY - v.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) naar(index + (dx < 0 ? 1 : -1));
  };

  // Tab naar een kaart buiten beeld: schuif die kaart in beeld. Het venster zelf scrollt nooit (overflow: clip);
  // in browsers zonder clip zet onScroll het terug, zodat de browser niet bovenop de transform gaat schuiven.
  const focusKaart = (i: number) => {
    const zichtbaar = (j: number) => j * maat.stap >= verschuiving - 1 && (j + 1) * maat.stap - verschuiving <= (venster.current?.clientWidth ?? 0) + 1;
    if (!zichtbaar(i)) naar(i);
  };

  if (!videos.length) return null;
  return (
    <section className="sectie sectie-eerder" ref={sectie} aria-labelledby="eerder-kop">
      <div className="binnen">
        <div className="carrousel-kop">
          <h2 id="eerder-kop" className="klei">Eerdere video's</h2>
          <div className="pijlen">
            <button type="button" className="pijl" onClick={() => naar(index - 1)} disabled={index === 0} aria-label="Vorige video" aria-controls="eerder-spoor">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className="pijl" onClick={() => naar(index + 1)} disabled={index >= maat.laatste} aria-label="Volgende video" aria-controls="eerder-spoor">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
        <div
          className="carrousel"
          ref={venster}
          role="region"
          aria-roledescription="carrousel"
          aria-label="Eerdere video's. Gebruik de pijltjestoetsen om te bladeren."
          tabIndex={0}
          onKeyDown={toets}
          onPointerDown={omlaag}
          onPointerUp={omhoog}
          onPointerCancel={() => { veeg.current = null; }}
          onScroll={(e) => { if (e.currentTarget.scrollLeft) e.currentTarget.scrollLeft = 0; }}
        >
          <ul
            className={`spoor${minderBeweging ? '' : ' spoor-beweegt'}`}
            id="eerder-spoor"
            ref={spoor}
            style={{ transform: verschuiving ? `translate3d(${-verschuiving}px, 0, 0)` : undefined }}
          >
            {videos.map((v, i) => (
              <li key={v.id} className="kaart" aria-roledescription="dia" aria-label={`${i + 1} van ${videos.length}: ${v.titel}`} onFocus={() => focusKaart(i)}>
                <VideoSpeler video={v} sizes="(min-width: 1100px) 460px, 84vw" />
                <h3 className="kaart-titel">{v.titel}</h3>
                <p className="video-meta">
                  <time dateTime={v.datum ?? undefined}>{datumNL(v.datum)}</time>
                  {v.duurSeconden != null && <> · <span aria-label={duurVoluit(v.duurSeconden)}>{duur(v.duurSeconden)}</span></>}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <p className="carrousel-stand" aria-live="polite">
          <span className="sr-only">Kaart {index + 1} van {videos.length} vooraan.</span>
        </p>
      </div>
    </section>
  );
}
