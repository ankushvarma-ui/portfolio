import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { calm, useOnScreen } from '../hooks.js';
import { me } from '../data/site.js';

/**
 * The portrait is the switch between the two sides of the site, a solid card
 * with a thin edge in the other side's colour and a tag in front.
 * It never tells you to click. The tag names what is on the other side, and now and then
 * the photo swings part of the way round. It also leans towards the cursor.
 * App.jsx turns it, together with the page.
 */
export default function FlipPhoto({ onFlip, peek, label }) {
  const lean = useRef(null);
  const sway = useRef(null);
  const root = useOnScreen((seen) => { if (seen) sway.current?.play(); else sway.current?.pause(); });

  const rock = () => {
    if (calm) return;
    sway.current = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 3.4, ease: 'sine.inOut' } })
      .to(lean.current, { rotationY: -7, rotationX: 1.5, duration: 3.2 })
      .to(lean.current, { rotationY: 20, rotationX: 0, duration: 2.6 })
      .to(lean.current, { rotationY: 5, rotationX: -1.5, duration: 2.8 });
  };
  useEffect(() => {
    rock();
    const el = lean.current;
    return () => { sway.current?.kill(); gsap.killTweensOf(el); };
  }, []);

  const tilt = (e) => {
    if (calm || e.pointerType !== 'mouse') return;
    sway.current?.kill();
    const r = root.current.getBoundingClientRect();
    gsap.to(lean.current, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 16, rotationX: (0.5 - (e.clientY - r.top) / r.height) * 9, duration: 0.5, ease: 'power2.out', overwrite: true });
  };
  const rest = (e) => {
    if (calm || e.pointerType !== 'mouse') return;
    gsap.to(lean.current, { rotationY: 0, rotationX: 0, duration: 0.9, ease: 'power2.out', overwrite: true, onComplete: rock });
  };

  return (
    <div className="flip" ref={root}>
      <button type="button" className="pose" aria-label={`${peek}: ${label}`} onClick={() => onFlip(root.current)} onPointerMove={tilt} onPointerLeave={rest}>
        <span className="lean" ref={lean}>
          <i className="plate" />
          <img src={me.photo} alt="" width="960" height="1200" />
          <span className="cue">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8a6.5 6.5 0 0 1 12-1M16 3v4h-4M16 12a6.5 6.5 0 0 1-12 1M4 17v-4h4" /></svg>
            {peek}
          </span>
        </span>
      </button>
    </div>
  );
}
