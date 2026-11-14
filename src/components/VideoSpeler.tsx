import { useEffect, useRef, useState } from 'react';
import type { Video } from '../data/site';

// Lichte YouTube-embed: eerst alleen de thumbnail en een rode play-knop. Pas na een klik laadt de speler van
// youtube-nocookie.com. Zo laadt de pagina snel en komt er geen YouTube-code mee zolang niemand op play drukt.
export function VideoSpeler({ video, sizes, prioriteit = false }: { video: Video; sizes: string; prioriteit?: boolean }) {
  const [speelt, setSpeelt] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => { if (speelt) frame.current?.focus(); }, [speelt]);
  const set = (ext: string) => video.breedtes.map((w) => `/media/videos/${video.id}-${w}.${ext} ${w}w`).join(', ');
  const grootste = video.breedtes[video.breedtes.length - 1];

  const inhoud = (
    <>
      <picture>
        <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
        <img
          src={`/media/videos/${video.id}-${grootste}.webp`}
          srcSet={set('webp')}
          sizes={sizes}
          width={1280}
          height={720}
          alt=""
          loading={prioriteit ? 'eager' : 'lazy'}
          decoding="async"
        />
      </picture>
      <span className="play" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
      </span>
    </>
  );

  return (
    <div className="speler">
      {speelt ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={video.titel}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        // De knop zit in een formulier naar youtube.com/watch?v=…: zonder JavaScript opent een klik de video op
        // YouTube, met JavaScript opent hij de speler hier. Een echte knop, dus Safari bereikt hem gewoon met Tab.
        <form className="speler-form" action="https://www.youtube.com/watch" method="get" onSubmit={(e) => { e.preventDefault(); setSpeelt(true); }}>
          <input type="hidden" name="v" value={video.id} />
          <button type="submit" className="speler-knop" aria-label={`Speel de video af: ${video.titel}`}>
            {inhoud}
          </button>
        </form>
      )}
    </div>
  );
}
