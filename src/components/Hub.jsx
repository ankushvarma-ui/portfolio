import { useRef } from 'react';
import { calm } from '../hooks.js';
import Photo from './Photo.jsx';
import ResumeLink from './ResumeLink.jsx';
import MotionSwitch from './MotionSwitch.jsx';
import { me, terminal } from '../data/site.js';

const LINKS = [['stack', 'skills'], ['projects', 'projects'], ['contact', 'contact']];

const [first, last] = me.name.split(' ');
const letters = (word) => [...word].map((c, i) => (c === ' ' ? c : <span className="letter" key={i}>{c}</span>));

/** The first screen: who, a terminal with the facts, and the photo in the middle. */
export default function Hub() {
  const title = useRef(null);
  // -1 to 1 across the first screen. The title drifts against it.
  const follow = (e) => {
    if (calm || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    title.current.style.setProperty('--dx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2));
    title.current.style.setProperty('--dy', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2));
  };
  return (
    <section className="hub" id="top" onPointerMove={follow}>
      <div className="wrap">
        <h1 ref={title} aria-label={me.name}>
          <span className="word" aria-hidden="true">{letters(first)}</span>
          <em className="word" aria-hidden="true">{letters(last)}</em>
        </h1>
        <div className="hub-copy">
          <p className="role swap">Backend developer</p>
          <p className="lead swap">I build backends that keep every rupee in place, even when things break.</p>
          <div className="actions swap">
            <ResumeLink />
            <a className="btn ghost" href="#projects">See projects</a>
          </div>
        </div>
        <Photo href="#projects" tag="What I built" />
        <div className="term swap">
          <div className="term-bar"><p>ankush@backend: ~</p><MotionSwitch /></div>
          <div className="term-body">
            {terminal.map(([cmd, out]) => (
              <div className="swap" key={cmd}><p className="cmd">{cmd}</p><p>{out}</p></div>
            ))}
            <div className="swap">
              <p className="cmd caret">ls </p>
              <nav aria-label="On this page">{LINKS.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
