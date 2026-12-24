import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import Glow from './components/Glow.jsx';
import Hub, { SIDES } from './components/Hub.jsx';
import FlipPhoto from './components/FlipPhoto.jsx';
import Home from './components/Home.jsx';
import About from './components/About.jsx';
import Stack from './components/Stack.jsx';
import Projects from './components/Projects.jsx';
import Coding from './components/Coding.jsx';
import Contact from './components/Contact.jsx';
import ResumeLink from './components/ResumeLink.jsx';
import { calm } from './hooks.js';
import { me } from './data/site.js';

const HOME_OF = { engine: 'a', about: 'a', stack: 'a', projects: 'b', coding: 'b', contact: 'b' };
const GROUND = { a: '#5b2eff', b: '#ff7b3a' };
const other = (s) => (s === 'a' ? 'b' : 'a');
const firstSide = () => HOME_OF[window.location.hash.slice(1)] || 'a';

/**
 * One page with two sides. Turning the photo swaps the sections, the colours and the words.
 * Side a: home, about me, tech stack. Side b: projects, coding, contact.
 */
export default function App() {
  const [side, setSide] = useState(firstSide);
  const [turns, setTurns] = useState(side === 'b' ? 1 : 0);
  const busy = useRef(false);
  const page = useRef(null);

  // The words slide out from behind the photo.
  const reveal = useCallback(() => {
    if (calm) return;
    const wide = window.innerWidth > 720;
    gsap.fromTo('.w1', wide ? { xPercent: 85, opacity: 0 } : { yPercent: 90, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.5)' });
    gsap.fromTo('.w2', wide ? { xPercent: -85, opacity: 0 } : { yPercent: -90, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.5)' });
    gsap.fromTo('.swap', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.25, stagger: 0.1 });
  }, []);
  useEffect(() => { reveal(); }, [reveal]);

  const jump = (id) => {
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // from: the block whose photo was pressed ("hub" or "end"), or nothing when a menu link did it
  const flip = useCallback((from, id) => {
    if (busy.current) return;
    busy.current = true;
    const next = other(side);
    const done = () => { busy.current = false; };
    const swapSides = () => flushSync(() => setSide(next));
    setTurns((t) => t + 1);

    if (calm || !from) {
      gsap.timeline({ onComplete: done })
        .to(page.current, { opacity: 0, duration: calm ? 0 : 0.2 })
        .call(() => { swapSides(); jump(id); reveal(); })
        .to(page.current, { opacity: 1, duration: calm ? 0 : 0.3 }, '+=.05');
      return;
    }
    const block = document.querySelector(`.${from}`);
    const wipe = block.querySelector('.wipe');
    const photo = block.querySelector('.flip').getBoundingClientRect();
    const box = block.getBoundingClientRect();
    const at = `${photo.left + photo.width / 2 - box.left}px ${photo.top + photo.height / 2 - box.top}px`;
    const tl = gsap.timeline({ onComplete: done });
    if (from === 'hub') {
      const wide = window.innerWidth > 720;
      tl.to('.w1', wide ? { xPercent: 85, opacity: 0, duration: 0.4, ease: 'power2.in' } : { yPercent: 90, opacity: 0, duration: 0.4 }, 0)
        .to('.w2', wide ? { xPercent: -85, opacity: 0, duration: 0.4, ease: 'power2.in' } : { yPercent: -90, opacity: 0, duration: 0.4 }, 0)
        .to('.swap', { opacity: 0, duration: 0.25 }, 0);
    }
    // The new colour spreads out from the photo.
    tl.set(wipe, { backgroundColor: GROUND[next] }, 0)
      .fromTo(wipe, { clipPath: `circle(0px at ${at})` }, { clipPath: `circle(${Math.hypot(box.width, box.height)}px at ${at})`, duration: 1, ease: 'power2.in' }, 0.25)
      .call(() => {
        swapSides();
        gsap.set(wipe, { clipPath: 'circle(0px at 50% 50%)' });
        if (from === 'end') jump();
        reveal();
      }, null, 1.27);
  }, [side, reveal]);

  // Menu links reach every section, whichever side it lives on.
  useEffect(() => {
    const click = (e) => {
      const id = e.target.closest?.('a[href^="#"]')?.hash.slice(1);
      if (!id || !HOME_OF[id] || HOME_OF[id] === side) return;
      e.preventDefault();
      flip(null, id);
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [side, flip]);
  useEffect(() => { if (window.location.hash) jump(window.location.hash.slice(1)); }, []);

  return (
    <div className={`side-${side}`}>
      <a className="skip" href="#content">Skip to content</a>
      <Glow />
      <header className="nav">
        <div className="wrap">
          <a className="nav-name" href="#top">{me.name}</a>
          <nav aria-label="Main">
            <a className="wide" href="#about">About me</a>
            <a className="wide" href="#stack">Stack</a>
            <a className="wide" href="#projects">Projects</a>
            <a className="wide" href="#coding">Coding</a>
            <a className="mid" href="#contact">Contact</a>
            <ResumeLink className="btn small" short />
          </nav>
        </div>
      </header>
      <main ref={page}>
        <Hub side={side} turns={turns} onFlip={() => flip('hub')} />
        <div id="content">
          {side === 'a' ? <><Home /><About /><Stack /></> : <><Projects /><Coding /><Contact /></>}
        </div>
        <section className={`end ${side}`}>
          <i className="wipe" aria-hidden="true" />
          <div className="wrap">
            <p className="end-words" aria-hidden="true">{side === 'a' ? 'There is another side' : 'Back to the start'}</p>
            <FlipPhoto small side={side} turns={turns} onFlip={() => flip('end')} label={SIDES[side].label} />
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <p>{me.name}</p>
          <nav aria-label="Elsewhere">
            <a href={me.github}>GitHub</a>
            <a href={me.linkedin}>LinkedIn</a>
            <a href={me.leetcode}>LeetCode</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
