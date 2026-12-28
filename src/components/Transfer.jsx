import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { calm } from '../hooks.js';
import { walletSteps } from '../data/site.js';

const START = { from: 50000, to: 50000 };
const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** Shows why a repeated payment is safe: the first tap runs every step, the second stops at the key. */
export default function Transfer() {
  const [phase, setPhase] = useState('ready'); // ready, busy, paid, again
  const [at, setAt] = useState(-1);
  const from = useRef(null);
  const to = useRef(null);
  const money = useRef({ ...START });
  const tl = useRef(null);
  useEffect(() => () => tl.current?.kill(), []);

  const show = () => {
    from.current.textContent = rupees(money.current.from);
    to.current.textContent = rupees(money.current.to);
  };
  const d = calm ? 0.01 : 0.55;

  function send() {
    const repeat = phase === 'paid' || phase === 'again';
    setPhase('busy');
    setAt(-1);
    tl.current?.kill();
    const t = gsap.timeline();
    tl.current = t;
    if (repeat) {
      t.call(() => setAt(0), null, 0.1).call(() => setPhase('again'), null, 0.1 + d);
      return;
    }
    walletSteps.forEach((_, i) => t.call(() => setAt(i), null, 0.1 + i * d));
    t.to(money.current, { from: START.from - 500, duration: d, onUpdate: show }, 0.1 + 2 * d);
    t.to(money.current, { to: START.to + 500, duration: d, onUpdate: show }, 0.1 + 3 * d);
    t.call(() => setPhase('paid'), null, 0.1 + 6 * d);
  }

  function reset() {
    tl.current?.kill();
    Object.assign(money.current, START);
    show();
    setAt(-1);
    setPhase('ready');
  }

  const status = {
    ready: 'Send a payment, then send the same one again.',
    busy: 'Working through the steps.',
    paid: 'Paid once. Now send the same payment again.',
    again: 'Same key, so the first result came back. No money moved.',
  }[phase];

  return (
    <div className="transfer term">
      <p className="term-bar">walletx: transfer</p>
      <div className="wallets">
        <div><span>Your wallet</span><b ref={from}>{rupees(START.from)}</b></div>
        <div><span>Friend’s wallet</span><b ref={to}>{rupees(START.to)}</b></div>
      </div>
      <ol style={{ '--done': (at + 1) / walletSteps.length }}>
        {walletSteps.map((s, i) => <li key={s} className={i <= at ? 'on' : ''}>{s}</li>)}
      </ol>
      <p className="status" aria-live="polite">{status}</p>
      <div className="actions">
        <button type="button" className="btn" disabled={phase === 'busy'} onClick={send}>
          {phase === 'ready' || phase === 'busy' ? 'Send ₹500' : 'Send it again'}
        </button>
        {(phase === 'paid' || phase === 'again') && <button type="button" className="btn ghost" onClick={reset}>Start over</button>}
      </div>
    </div>
  );
}
