import { useRef } from 'react';
import { SITE, VIDEOS, datumNL, duur, duurVoluit } from '../data/site';
import { useOnthul } from '../hooks/useOnthul';
import { VideoSpeler } from './VideoSpeler';

export function LaatsteVideo({ minderBeweging }: { minderBeweging: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useOnthul(ref, minderBeweging);
  const v = VIDEOS[0];
  if (!v) return null;
  return (
    <section className="sectie" id="laatste-video" ref={ref} aria-labelledby="laatste-kop">
      <div className="binnen">
        <h2 id="laatste-kop" className="klei">Laatste brouwvideo</h2>
        <VideoSpeler video={v} sizes="(min-width: 1168px) 1120px, calc(100vw - 48px)" prioriteit />
        <div className="video-info">
          <h3 className="video-titel">{v.titel}</h3>
          <p className="video-meta">
            <time dateTime={v.datum ?? undefined}>{datumNL(v.datum)}</time>
            {v.duurSeconden != null && <> · <span aria-label={duurVoluit(v.duurSeconden)}>{duur(v.duurSeconden)}</span></>}
          </p>
          {v.beschrijving && <p className="video-tekst">{v.beschrijving}</p>}
          <a className="tekstlink" href={`https://www.youtube.com/watch?v=${v.id}`}>Bekijk op YouTube</a>
        </div>
      </div>
    </section>
  );
}
