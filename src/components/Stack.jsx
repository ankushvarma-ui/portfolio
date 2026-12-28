import { useRef } from 'react';
import { animate, createDrawable, stagger } from 'animejs';
import { calm, useOnScreen } from '../hooks.js';
import { layers } from '../data/stack.js';

function Layer({ layer }) {
  const drawn = useRef(false);
  const row = useOnScreen((seen) => {
    if (!seen || drawn.current || calm) return;
    drawn.current = true;
    const paths = row.current.querySelectorAll('path');
    // Outline first, then ink.
    animate(createDrawable(paths), { draw: ['0 0', '0 1'], duration: 1300, delay: stagger(110), ease: 'inOut(2)' });
    animate(paths, { fillOpacity: [0, 1], duration: 600, delay: stagger(110, { start: 800 }), ease: 'linear' });
  }, 0.3);
  return (
    <div className="layer" ref={row}>
      <div><h3>{layer.name}</h3><p>{layer.text}</p></div>
      <ul>
        {layer.tools.map((t) => (
          <li key={t.label} style={{ '--brand': t.color }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon.path} /></svg>
            {t.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Stack() {
  return (
    <section className="stack" id="stack">
      <div className="wrap">
        <h2>Tech <em>stack</em></h2>
        {layers.map((l) => <Layer key={l.name} layer={l} />)}
      </div>
    </section>
  );
}
