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
  const curtain = useRef(null);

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

  // from: the photo or menu link that was pressed. id: the section to land on, or nothing for a photo.
  const flip = useCallback(async (from, id) => {
    if (busy.current) return;
    busy.current = true;
    const next = other(side);
    const swapSides = () => {
      flushSync(() => setSide(next));
      if (id || from.closest('.end')) jump(id);
      reveal();
    };
    setTurns((t) => t + 1);
    if (calm) {
      swapSides();
      busy.current = false;
      return;
    }

    // Two solid panels close on the photo's vertical axis, the page changes behind them, and they open again.
    // Only transforms move, so the graphics card does the work and a slow page change is never seen.
    const box = from.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const reach = Math.max(x, window.innerWidth - x) + window.innerHeight * 0.1 + 30;
    const el = curtain.current;
    el.style.setProperty('--x', `${x}px`);
    el.style.setProperty('--ground', GROUND[next]);
    el.classList.add('on');
    const slide = (opening, duration, easing) => Promise.all([...el.children].map((panel, i) => {
      const shut = 'translateX(0px) skewX(-10deg)';
      const away = `translateX(${i ? reach : -reach}px) skewX(-10deg)`;
      return panel.animate({ transform: opening ? [shut, away] : [away, shut] }, { duration, easing, fill: 'forwards' }).finished;
    }));
    const frame = () => new Promise((r) => { requestAnimationFrame(r); });
    await slide(false, 420, 'cubic-bezier(.5, 0, .3, 1)');
    swapSides();
    await frame();
    await frame(); // the new side is painted before anyone sees it
    await slide(true, 620, 'cubic-bezier(.6, 0, .2, 1)');
    el.classList.remove('on');
    [...el.children].forEach((panel) => panel.getAnimations().forEach((m) => m.cancel()));
    busy.current = false;
  }, [side, reveal]);

  // Menu links reach every section, whichever side it lives on.
  useEffect(() => {
    const click = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      const id = link?.hash.slice(1);
      if (!id || !HOME_OF[id] || HOME_OF[id] === side) return;
      e.preventDefault();
      flip(link, id);
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [side, flip]);
  useEffect(() => { if (window.location.hash) jump(window.location.hash.slice(1)); }, []);

  return (
    <div className={`side-${side}`}>
      <a className="skip" href="#content">Skip to content</a>
      <Glow />
      <div className="curtain" ref={curtain} aria-hidden="true"><i /><i /></div>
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
      <main>
        <Hub side={side} turns={turns} onFlip={flip} />
        <div id="content">
          {side === 'a' ? <><Home /><About /><Stack /></> : <><Projects /><Coding /><Contact /></>}
        </div>
        <section className={`end ${side}`}>
          <div className="wrap">
            <p className="end-words" aria-hidden="true">{side === 'a' ? 'There is another side' : 'Back to the start'}</p>
            <FlipPhoto small side={side} turns={turns} onFlip={flip} label={SIDES[side].label} />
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
