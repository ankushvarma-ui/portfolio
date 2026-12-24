import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { calm } from '../hooks.js';

/**
 * A pool of light around the cursor. It changes colour as the cursor crosses the screen
 * and is not there at all until the cursor (or a finger) is.
 * The gradients are painted once; only transform and opacity change after that.
 */
export default function Glow() {
  const root = useRef(null);
  useEffect(() => {
    const blob = root.current.firstChild;
    const layers = [...blob.children];
    const d = calm ? 0.01 : 0.18;
    const x = gsap.quickTo(blob, 'x', { duration: d, ease: 'power3' });
    const y = gsap.quickTo(blob, 'y', { duration: d, ease: 'power3' });
    const show = gsap.quickTo(blob, 'opacity', { duration: 0.5 });
    const fade = layers.map((el) => gsap.quickTo(el, 'opacity', { duration: 0.7 }));
    let on = false;

    const hide = () => { on = false; show(0); };
    const lift = gsap.delayedCall(1.2, hide).pause();
    const move = (e) => {
      const { clientX: px, clientY: py } = e;
      if (!on) { // appear under the cursor instead of flying in
        x(px, px);
        y(py, py);
        on = true;
        show(1);
      }
      x(px);
      y(py);
      const u = px / window.innerWidth;
      fade[0](Math.max(0, 1 - u * 2)); // left: sky
      fade[1](1 - Math.abs(u - 0.5) * 2); // middle: violet
      fade[2](Math.max(0, u * 2 - 1)); // right: pink
      if (e.pointerType === 'mouse') lift.pause();
      else lift.restart(true); // a finger leaves no cursor behind
    };
    // Scrolling with a finger stops pointer events, so follow the touch itself.
    const touch = (e) => move({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY, pointerType: 'touch' });
    const opts = { passive: true };
    window.addEventListener('touchmove', touch, opts);
    window.addEventListener('pointermove', move, opts);
    window.addEventListener('pointerdown', move, opts);
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      window.removeEventListener('touchmove', touch);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      lift.kill();
      gsap.killTweensOf([blob, ...layers]);
    };
  }, []);
  return (
    <div className="glow" ref={root} aria-hidden="true">
      <div className="blob"><i className="sky" /><i className="violet" /><i className="pink" /></div>
    </div>
  );
}
