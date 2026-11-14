import { RefObject, useEffect } from 'react';

/**
 * Secties komen zacht in beeld. De server levert alles zichtbaar (ook zonder JavaScript leesbaar).
 * In de browser krijgen alleen secties die nog onder de vouw staan de klasse "wacht", en bij in beeld komen "zicht".
 */
export function useOnthul(ref: RefObject<HTMLElement | null>, uit: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || uit) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add('wacht');
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('zicht'); io.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove('wacht', 'zicht'); };
  }, [ref, uit]);
}
