import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { calm } from '../hooks.js';
import { me } from '../data/site.js';
import Solid from './Solid.jsx';

const SLICES = [-9, -6, -3, 0, 3, 6, 9]; // the thickness of the card
const LEVEL = [-0.6, 0.3, 0.52]; // heights that keep clear of the face
const ORBIT = {
  a: [['torus', '#ff7b3a'], ['gem', '#ff5fa8'], ['cube', '#cdbdff']],
  b: [['knot', '#5b2eff'], ['star', '#ff5fa8'], ['ico', '#ffffff']],
};

/**
 * The portrait is the switch between the two sides of the site.
 * It never says "click me". It shows it: it peeks round to its other side, solids orbit it,
 * an arrow runs round its foot, and it leans towards the cursor.
 */
export default function FlipPhoto({ turns, side, onFlip, label, small = false }) {
  const root = useRef(null);
  const card = useRef(null);
  const peek = useRef(null);
  const lean = useRef(null);
  const count = useRef(turns);

  // Turn on the vertical axis whenever the site changes side.
  useEffect(() => {
    count.current = turns;
    peek.current?.kill();
    const spin = gsap.to(card.current, { rotationY: turns * 180, duration: calm ? 0 : 1.1, ease: 'power2.inOut' });
    const hop = calm ? null : gsap.fromTo(root.current, { scale: 1 }, { scale: 1.07, duration: 0.6, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    return () => { spin.kill(); hop?.kill(); gsap.set(root.current, { scale: 1 }); };
  }, [turns]);

  // Every few seconds it glances round, so the other side can be seen.
  useEffect(() => {
    if (calm) return undefined;
    let seen = false;
    const glance = () => {
      const from = count.current * 180;
      peek.current = gsap.timeline()
        .to(card.current, { rotationY: from + 58, duration: 0.75, ease: 'power2.inOut' })
        .to(card.current, { rotationY: from, duration: 1.3, ease: 'elastic.out(1, .45)' }, '+=.12');
    };
    let next;
    const loop = () => { next = gsap.delayedCall(turns ? 7 : 3.6, () => { if (seen) glance(); loop(); }); };
    loop();
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.5 });
    io.observe(root.current);
    return () => { next.kill(); peek.current?.kill(); io.disconnect(); };
  }, [turns]);

  // Solids orbit the same vertical axis, passing in front of the photo and behind it.
  useEffect(() => {
    const moons = [...root.current.querySelectorAll('.moon')];
    const place = (t) => moons.forEach((m, i) => {
      const a = t * 0.5 + (i / moons.length) * Math.PI * 2;
      const z = Math.sin(a);
      const w = root.current.offsetWidth;
      m.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * w * 0.57}px, ${LEVEL[i] * w + z * w * 0.06}px) scale(${0.8 + z * 0.26})`;
      m.style.zIndex = z > 0 ? 3 : 1;
    });
    place(0.6);
    if (calm) return undefined;
    let seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(root.current);
    const tick = (t) => seen && place(t + 0.6);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); };
  }, [side]);

  const tilt = (e) => {
    if (calm || e.pointerType !== 'mouse') return;
    const r = root.current.getBoundingClientRect();
    gsap.to(lean.current, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 26, rotationX: (0.5 - (e.clientY - r.top) / r.height) * 18, duration: 0.5, ease: 'power2.out' });
  };
  const rest = () => gsap.to(lean.current, { rotationY: 0, rotationX: 0, duration: 0.8, ease: 'power2.out' });

  return (
    <div className={`flip ${small ? 'small' : ''}`} ref={root}>
      <button type="button" className="turn" aria-label={label} onClick={() => onFlip(root.current)} onPointerMove={tilt} onPointerLeave={rest}>
        <span className="lean" ref={lean}>
          <span className="card" ref={card}>
            {SLICES.map((z) => <i key={z} className="slice" style={{ transform: `translateZ(${z}px)` }} />)}
            <span className="face front"><img src={me.photo} alt="" width="960" height="1200" /></span>
            <span className="face back"><img src={me.photo} alt="" width="960" height="1200" /></span>
          </span>
        </span>
        <svg className="spin-mark" viewBox="0 0 200 44" aria-hidden="true">
          <path d="M22 13C-14 26 30 41 100 41s114-15 78-28" pathLength="100" />
          <path className="tip" d="m190 24-12-12-6 16" />
        </svg>
      </button>
      {ORBIT[side].map(([kind, color], i) => (
        <span className="moon" key={`${side}${i}`}><Solid kind={kind} color={color} speed={1.3} /></span>
      ))}
    </div>
  );
}
