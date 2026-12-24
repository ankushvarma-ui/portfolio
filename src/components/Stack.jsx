import { useEffect, useRef } from 'react';
import { animate, createDrawable, stagger } from 'animejs';
import { calm, useOnScreen } from '../hooks.js';
import Solid from './Solid.jsx';
import { layers } from '../data/stack.js';

function Logo({ tool, order }) {
  const mark = useRef(null);
  const loop = useRef(null);
  useEffect(() => {
    if (calm) return undefined;
    // Each logo repeats its own motion, offset so only a few move at a time.
    const { back, move } = tool;
    loop.current = animate(mark.current, {
      ...move, delay: 1600 + (order % 7) * 900, loop: true, alternate: Boolean(back), loopDelay: 5200, autoplay: false,
    });
    return () => loop.current.revert();
  }, [tool, order]);
  const li = useOnScreen((seen) => { if (loop.current) seen ? loop.current.play() : loop.current.pause(); });
  const poke = () => { if (!calm) animate(mark.current, { ...tool.move, composition: 'blend' }); };

  return (
    <li ref={li} onPointerEnter={poke}>
      <span className="mark" ref={mark} style={{ color: tool.color }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tool.icon.path} /></svg>
      </span>
      {tool.label}
    </li>
  );
}

function Layer({ layer, start }) {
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
      <div className="layer-head"><Solid kind={layer.solid[0]} color={layer.solid[1]} /><div><h3>{layer.name}</h3><p>{layer.text}</p></div></div>
      <ul>{layer.tools.map((t, i) => <Logo key={t.label} tool={t} order={start + i} />)}</ul>
    </div>
  );
}

export default function Stack() {
  return (
    <section className="stack silver" id="stack">
      <div className="wrap">
        <h2>Tech stack</h2>
        {layers.map((l, i) => <Layer key={l.name} layer={l} start={i * 4} />)}
      </div>
    </section>
  );
}
