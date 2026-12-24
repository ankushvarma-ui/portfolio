import { useEffect, useRef } from 'react';

export const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls onChange(true/false) as the element enters and leaves the screen, so loops can pause. */
export function useOnScreen(onChange, threshold = 0) {
  const ref = useRef(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => cb.current(e.isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}
