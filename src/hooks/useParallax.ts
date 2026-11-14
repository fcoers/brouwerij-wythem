import { RefObject, useEffect } from 'react';

/**
 * Parallax voor de kop: elke laag schuift bij het scrollen een eigen deel van de scrollafstand mee naar beneden,
 * zodat lagen verder weg langzamer lijken te gaan. De waarde volgt de scroll via een kritisch gedempte veer:
 * langzaam op gang, langzaam tot stilstand, nooit doorschieten. Alleen transform, alleen zolang de kop in beeld is.
 */
export function useParallax(kop: RefObject<HTMLElement | null>, lagen: RefObject<(HTMLElement | null)[]>, diepte: number[], uit: boolean) {
  useEffect(() => {
    const el = kop.current;
    if (!el) return;
    const toon = (l: HTMLElement | null, y: number) => { if (l) l.style.transform = y ? `translate3d(0, ${y.toFixed(2)}px, 0)` : ''; };
    const zet = (y: number) => lagen.current?.forEach((l, i) => toon(l, y * diepte[i]));
    if (uit) { zet(0); return; }

    let x = 0, v = 0, frame = 0, vorige = 0, zichtbaar = true;
    const K = 90, D = 2 * Math.sqrt(K); // veerconstante en kritische demping
    // Breed: de lagen staan achter de tekst en schuiven mee terwijl de kop wegscrollt (tot de hele kophoogte).
    // Smal: het beeld staat onder de tekst; de lagen schuiven over de hele doortocht van het beeld,
    // en hooguit een kwart van de beeldhoogte, zodat er boven nooit een rand vrijkomt.
    const doel = () => {
      const beeld = el.querySelector<HTMLElement>('.kop-beeld');
      if (window.innerWidth >= 1100 || !beeld) return Math.min(Math.max(window.scrollY - el.offsetTop, 0), el.offsetHeight);
      const top = el.offsetTop + beeld.offsetTop, h = beeld.offsetHeight, vh = window.innerHeight;
      const p = Math.min(Math.max((window.scrollY + vh - top) / (vh + h), 0), 1);
      return p * h * 0.25;
    };
    // Breed: een laag mag nooit verder omlaag staan dan de pagina gescrold is, anders komt er boven een rand vrij.
    // Bij terugscrollen loopt de veer achter; die achterstand wordt daarom zacht afgetopt (tanh): klein blijft hij
    // gewoon zichtbaar, groot nadert hij de grens zonder die ooit te raken. Geen knik in de snelheid, dus de
    // beweging blijft langzaam in, langzaam uit.
    const plaats = (s: number) => {
      if (window.innerWidth < 1100) { zet(x); return; }
      const e = x - s;
      lagen.current?.forEach((l, i) => {
        const d = diepte[i];
        if (e <= 0 || d <= 0) { toon(l, x * d); return; }
        const grens = Math.max(0, (s * (1 - d)) / d - 1); // ruimte voor achterstand, met 1 px marge
        toon(l, d * s + (grens > 0 ? d * grens * Math.tanh(e / grens) : 0));
      });
    };
    const stap = (t: number) => {
      const dt = Math.min(0.05, vorige ? (t - vorige) / 1000 : 1 / 60);
      vorige = t;
      const s = doel();
      const a = K * (s - x) - D * v;
      v += a * dt; x += v * dt;
      plaats(s);
      if (Math.abs(doel() - x) > 0.1 || Math.abs(v) > 0.1) frame = requestAnimationFrame(stap);
      else { x = doel(); v = 0; zet(x); frame = 0; vorige = 0; }
    };
    const start = () => { if (!frame && zichtbaar) frame = requestAnimationFrame(stap); };
    const io = new IntersectionObserver(([e]) => { zichtbaar = e.isIntersecting; if (zichtbaar) start(); });
    io.observe(el);
    x = doel(); zet(x);
    window.addEventListener('scroll', start, { passive: true });
    window.addEventListener('resize', start);
    return () => { io.disconnect(); window.removeEventListener('scroll', start); window.removeEventListener('resize', start); cancelAnimationFrame(frame); zet(0); };
  }, [kop, lagen, diepte, uit]);
}
