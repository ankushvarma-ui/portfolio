import { useRef } from 'react';
import { calm } from '../hooks.js';
import FlipPhoto from './FlipPhoto.jsx';
import ResumeLink from './ResumeLink.jsx';
import { terminal } from '../data/site.js';

export const SIDES = {
  a: {
    words: ['Ankush', 'Varma'],
    end: ['You know how I think.', 'Now see what I built.'],
    role: 'Backend developer',
    lead: 'I build backends that keep every rupee in place, even when things break.',
    links: [['engine', 'how-i-think'], ['about', 'about-me'], ['stack', 'tech-stack']],
    peek: 'What I built',
    label: 'projects, coding and contact',
  },
  b: {
    words: ['What I', 'built'],
    end: ['You know what I built.', 'Now see how I think.'],
    role: 'Selected work',
    lead: '6,446 transfers. 300 wallets. Not one rupee missing.',
    links: [['projects', 'projects'], ['coding', 'coding'], ['contact', 'contact']],
    peek: 'Who I am',
    label: 'introduction, about me and tech stack',
  },
};

const letters = (word) => [...word].map((c, i) => (c === ' ' ? c : <span className="letter" key={i}>{c}</span>));

/** The first screen of each side: who, a terminal with the facts, and the photo in the middle that turns the page over. */
export default function Hub({ side, onFlip }) {
  const s = SIDES[side];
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
        <h1 ref={title} aria-label={s.words.join(' ')}>
          <span className="word" aria-hidden="true">{letters(s.words[0])}</span>
          <em className="word" aria-hidden="true">{letters(s.words[1])}</em>
        </h1>
        <div className="hub-copy">
          <p className="role swap">{s.role}</p>
          <p className="lead swap">{s.lead}</p>
          <div className="actions swap">
            <ResumeLink />
            <a className="btn ghost" href={side === 'a' ? '#projects' : '#contact'}>{side === 'a' ? 'See projects' : 'Contact me'}</a>
          </div>
        </div>
        <FlipPhoto onFlip={onFlip} peek={s.peek} label={s.label} />
        <div className="term swap">
          <p className="term-bar">ankush@backend: ~</p>
          <div className="term-body">
            {terminal[side].map(([cmd, out]) => (
              <div className="swap" key={cmd}><p className="cmd">{cmd}</p><p>{out}</p></div>
            ))}
            <div className="swap">
              <p className="cmd caret">ls </p>
              <nav aria-label="On this side">{s.links.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
