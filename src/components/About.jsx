import { useRef } from 'react';
import { animate, stagger } from 'animejs';
import { calm, useOnScreen } from '../hooks.js';
import { questions } from '../data/site.js';

export default function About() {
  const played = useRef(false);
  // The two loud lines light up in turn, once.
  const box = useOnScreen((seen) => {
    if (!seen || played.current || calm) return;
    played.current = true;
    animate(box.current.querySelectorAll('.beat'), { opacity: [0.1, 1], translateY: [14, 0], duration: 800, delay: stagger(350), ease: 'out(3)' });
  }, 0.3);

  return (
    <section className="about" id="about">
      <div className="wrap">
        <h2>About <em>me</em></h2>
        <div className="intro" ref={box}>
          <div className="words">
            <p className="t3 beat">Most tutorials end when the request succeeds.</p>
            <p className="t5 beat">I start there.</p>
          </div>
          <p className="t1">I’m Ankush. I work with Node.js, Express, PostgreSQL, MongoDB and Redis. I break things on purpose, measure what happened and fix the cause, because code is judged on its worst day.</p>
        </div>
        <dl className="questions">
          {questions.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
