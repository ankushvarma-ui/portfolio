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

  // from: the photo or menu link that was pressed. id: the section to land on, or nothing for a photo.
  const flip = useCallback((from, id) => {
    if (busy.current) return;
    busy.current = true;
    const next = other(side);
    const done = () => { busy.current = false; };
    const swapSides = () => {
      flushSync(() => { setSide(next); setTurns((t) => t + 1); });
      if (id || from.closest('.end')) jump(id);
      reveal();
    };

    if (calm || !document.startViewTransition) {
      gsap.timeline({ onComplete: done })
        .to(page.current, { opacity: 0, duration: calm ? 0 : 0.2 })
        .call(swapSides)
        .to(page.current, { opacity: 1, duration: calm ? 0 : 0.3 }, '+=.05');
      return;
    }
    // The browser holds a picture of the old side while the new one is built, so nothing stutters.
    // Then the whole screen, menu included, opens like a slanted curtain from the photo's vertical axis.
    // The old side parts first and the new one follows, so a pink edge shows between them.
    const box = from.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const slant = window.innerWidth * 0.08;
    const reach = Math.max(x, window.innerWidth - x) + slant;
    const gap = (w) => `${x - w + slant}px 0px, ${x + w + slant}px 0px, ${x + w - slant}px 100%, ${x - w - slant}px 100%`;
    const hole = (w) => `polygon(evenodd, -9px -9px, calc(100% + 9px) -9px, calc(100% + 9px) calc(100% + 9px), -9px calc(100% + 9px), -9px -9px, ${gap(w)}, ${x - w + slant}px 0px)`;
    const moves = [];
    const open = (layer, shut, wide, delay) => moves.push(document.documentElement.animate(
      { clipPath: [shut, wide] },
      { duration: 900, delay, fill: 'both', easing: 'cubic-bezier(.7, 0, .25, 1)', pseudoElement: `::view-transition-${layer}(root)` },
    ));
    const float = (el, on) => { el.style.viewTransitionName = on ? 'photo' : ''; };
    const hubPhoto = page.current.querySelector('.hub .flip');
    if (!id) float(from, true);
    const change = document.startViewTransition(() => {
      float(from, false);
      swapSides();
      if (!id) float(hubPhoto, true);
    });
    change.ready.then(() => {
      open('old', hole(0), hole(reach), 0);
      open('new', `polygon(${gap(0)})`, `polygon(${gap(reach)})`, 30);
    }).catch(() => {}); // skipped, for example in a hidden tab: the new side is already there
    change.finished.finally(() => { moves.forEach((m) => m.cancel()); float(hubPhoto, false); done(); });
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
