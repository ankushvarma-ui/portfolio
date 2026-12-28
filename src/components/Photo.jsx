import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { calm, useOnScreen } from '../hooks.js';
import { me } from '../data/site.js';

/**
 * The portrait, a solid card with a thin cyan edge and a tag in front that says where it leads.
 * It sways gently and leans towards the cursor.
 */
export default function Photo({ href, tag }) {
  const lean = useRef(null);
  const sway = useRef(null);
  const root = useOnScreen((seen) => { if (seen) sway.current?.play(); else sway.current?.pause(); });

  const rock = () => {
    if (calm) return;
    sway.current = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 3.4, ease: 'sine.inOut' } })
      .to(lean.current, { rotationY: -7, rotationX: 1.5, duration: 3.2 })
      .to(lean.current, { rotationY: 7, rotationX: 0, duration: 2.6 })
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
    <div className="photo" ref={root}>
      <a className="pose" href={href} onPointerMove={tilt} onPointerLeave={rest}>
        <span className="lean" ref={lean}>
          <i className="plate" />
          <img src={me.photo} alt="" width="960" height="1200" />
          <span className="cue">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d={href === '#top' ? 'M10 16V4M5 9l5-5 5 5' : 'M10 4v12M5 11l5 5 5-5'} /></svg>
            {tag}
          </span>
        </span>
      </a>
    </div>
  );
}
