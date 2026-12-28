import { useEffect, useRef } from 'react';

const CHOICE = 'reduce-motion';
const chosen = () => {
  try { return localStorage.getItem(CHOICE); } catch { return null; }
};

/** No effects: the visitor's choice on this page, or else what their device asks for. */
export const calm = (chosen() ?? String(window.matchMedia('(prefers-reduced-motion: reduce)').matches)) === 'true';
document.documentElement.classList.toggle('calm', calm);

/** Every animation reads `calm` once when it starts, so a new choice begins with a fresh page. */
export function setCalm(value) {
  try { localStorage.setItem(CHOICE, String(value)); } catch { /* storage is optional */ }
  window.location.reload();
}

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
