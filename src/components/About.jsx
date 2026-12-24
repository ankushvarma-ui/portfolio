import { useRef } from 'react';
import { animate, stagger } from 'animejs';
import { calm, useOnScreen } from '../hooks.js';
import Solid from './Solid.jsx';
import { questions } from '../data/site.js';

export default function About() {
  const played = useRef(false);
  // The two loud lines light up in turn, once.
  const box = useOnScreen((seen) => {
    if (!seen || played.current || calm) return;
    played.current = true;
    animate(box.current.querySelectorAll('.beat'), { opacity: [0.1, 1], translateX: [-30, 0], duration: 800, delay: stagger(350), ease: 'out(3)' });
  }, 0.3);

  return (
    <section className="about" id="about">
      <div className="wrap">
        <h2>About me</h2>
        <div className="intro" ref={box}>
          <div className="words">
            <p className="t3 beat">Most tutorials end when the request succeeds.</p>
            <p className="t5 beat">I start there.</p>
          </div>
          <p className="t1">I’m Ankush, a backend developer working with Node.js, Express, MongoDB and Redis. I ask why, break things on purpose, measure, and try again. I care about what my code does on its worst day.</p>
          <Solid kind="torus" color="#5b2eff" className="s-about" />
        </div>
        <dl className="questions">
          {questions.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
