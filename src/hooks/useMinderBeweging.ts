import { useEffect, useState } from 'react';

/** true als de bezoeker minder beweging heeft ingesteld. Op de server altijd true: dan staat alles stil tot de browser het weet. */
export function useMinderBeweging() {
  const [minder, setMinder] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const zet = () => setMinder(mq.matches);
    zet();
    mq.addEventListener('change', zet);
    return () => mq.removeEventListener('change', zet);
  }, []);
  return minder;
}
