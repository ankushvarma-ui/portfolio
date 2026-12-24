import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { calm, useOnScreen } from '../hooks.js';
import { principles } from '../data/site.js';
import Solid from './Solid.jsx';

const CAP = 200; // requests per second one server can take
const LIMIT = 1000; // what the rate limiter lets through
const SLOTS = 5;
const APIS = Array.from({ length: SLOTS }, (_, i) => `api${i}`);
const FIXED = ['client', 'limiter', 'lb', 'redis', 'db', 'queue'];
const ORDER = Object.keys(principles);
const T = (s) => (calm ? 0 : s);

// Traffic flows top to bottom on every screen. Wide screens only get more room.
const PLANS = {
  wide: {
    w: 680, h: 560,
    client: [340, 32], limiter: [340, 126], lb: [340, 220], redis: [100, 480], db: [340, 480], queue: [580, 480],
    api: (i, n) => [340 + (i - (n - 1) / 2) * 112, 336],
    tag: () => [340, 386],
    label: (id) => (['client', 'limiter', 'lb'].includes(id) ? [48, 0, 'start'] : [0, 48, 'middle']),
  },
  tall: {
    w: 360, h: 540,
    client: [180, 34], limiter: [180, 126], lb: [180, 218], redis: [44, 462], db: [168, 462], queue: [301, 462],
    api: (i, n) => [180 + (i - (n - 1) / 2) * 70, 322],
    tag: () => [180, 372],
    label: (id) => (['client', 'limiter', 'lb'].includes(id) ? [44, 0, 'start'] : [0, 46, 'middle']),
  },
};

const GLYPHS = {
  client: <><rect x="-30" y="-23" width="60" height="46" rx="5" /><path d="M-30-10h60" /></>,
  limiter: <><path d="M-27-28h54L8 2v26H-8V2Z" /></>,
  lb: <><path d="M0-32 29-16v32L0 32-29 16v-32Z" /><path d="M-16 0H0l13-12M0 0h16M0 0l13 12" /></>,
  redis: <>{[13, 0, -13].map((y) => <path key={y} d={`M-30 ${y}L0 ${y - 13} 30 ${y} 0 ${y + 13}Z`} />)}</>,
  db: <><path d="M-25-20v38c0 14 50 14 50 0v-38" /><ellipse cy="-20" rx="25" ry="9" /><path className="open" d="M-25-1c0 12 50 12 50 0" /></>,
  queue: <>{[-30, -9, 12].map((x) => <rect key={x} x={x} y="-20" width="18" height="40" rx="3" />)}</>,
};

export default function Engine() {
  const svg = useRef(null);
  const canvas = useRef(null);
  const slider = useRef(null);
  const out = { rate: useRef(null), servers: useRef(null), refused: useRef(null), retried: useRef(null) };
  const api = useRef({});
  const visible = useRef(true);
  const picked = useRef('client');
  const [pick, setPick] = useState('client');
  const [touched, setTouched] = useState(false);
  const [note, setNote] = useState('');
  const [tall, setTall] = useState(false);
  const box = useOnScreen((v) => { visible.current = v; });
  picked.current = pick;

  // Walks through the principles in request order until someone picks a node.
  useEffect(() => {
    if (touched || calm) return undefined;
    const c = gsap.delayedCall(6, () => setPick((p) => ORDER[(ORDER.indexOf(p) + 1) % ORDER.length]));
    return () => c.kill();
  }, [pick, touched]);

  const choose = (id) => { setTouched(true); setPick(id); };
  const press = (id) => ({
    role: 'button',
    tabIndex: 0,
    'aria-pressed': pick === id,
    'aria-label': `${principles[id].title}, ${principles[id].part}`,
    onClick: () => choose(id),
    onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(id); } },
  });

  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    const el = {};
    svg.current.querySelectorAll('[data-node]').forEach((g) => { el[g.dataset.node] = g; });
    const fills = APIS.map((id) => el[id].querySelector('.load'));

    const S = { rate: 120, retried: 0, refused: 0 };
    const node = {};
    FIXED.forEach((id) => { node[id] = { x: 0, y: 0, s: 1, o: 1, state: 'up' }; });
    APIS.forEach((id) => { node[id] = { x: 0, y: 0, s: 0.4, o: 0, state: 'off', load: 0 }; });
    node.tag = { x: 0, y: 0, s: 1, o: 1 };

    let plan = PLANS.wide;
    let scale = 1;
    let packets = [];
    let spawn = 0;
    let turn = 0;
    let shown = 0;
    let shrink = null;
    let alive = true;
    const later = [];
    const wait = (s, fn) => later.push(gsap.delayedCall(s, () => alive && fn()));

    const used = () => APIS.filter((id) => node[id].state !== 'off');
    const up = () => APIS.filter((id) => node[id].state === 'up');
    const wanted = () => Math.min(SLOTS, Math.max(1, Math.ceil(Math.min(S.rate, LIMIT) / CAP)));
    const slide = (n, x, y, time) => {
      gsap.killTweensOf(n, 'x,y');
      if (time) gsap.to(n, { x, y, duration: time, ease: 'power3.inOut' });
      else Object.assign(n, { x, y });
    };

    function arrange(time) {
      const ids = used();
      ids.forEach((id, i) => slide(node[id], ...plan.api(i, ids.length), node[id].o === 0 ? 0 : T(time)));
      slide(node.tag, ...plan.tag(Math.max(1, ids.length)), T(time));
    }

    function pop(id, vars) {
      gsap.killTweensOf(node[id], 's,o');
      if (calm) Object.assign(node[id], { s: vars.s, o: vars.o });
      else gsap.to(node[id], vars);
    }

    function boot(id) {
      node[id].state = 'boot';
      arrange(0.6);
      pop(id, { s: 1, o: 1, duration: 0.6, ease: 'back.out(1.8)' });
      wait(T(0.6), () => {
        if (node[id].state !== 'boot') return;
        node[id].state = 'up';
      });
    }

    function retire(id) {
      node[id].state = 'off';
      pop(id, { s: 0.4, o: 0, duration: 0.4 });
      arrange(0.6);
    }

    // The autoscaler: compare what is running with what the traffic needs.
    function reconcile() {
      const have = APIS.filter((id) => ['up', 'boot'].includes(node[id].state));
      if (have.length < wanted()) {
        const free = APIS.find((id) => node[id].state === 'off');
        if (free) boot(free);
      } else if (have.length > wanted() && !shrink) {
        shrink = gsap.delayedCall(T(0.8), () => {
          shrink = null;
          const ups = up();
          if (alive && ups.length > wanted()) retire(ups[ups.length - 1]);
        });
        later.push(shrink);
      }
    }

    api.current.setRate = (v) => { S.rate = v; };
    api.current.crash = () => {
      const ups = up();
      if (!ups.length) return;
      const id = ups[Math.floor(ups.length / 2)];
      const others = ups.length - 1;
      node[id].state = 'dead';
      el[id].classList.add('dead');
      if (!calm) gsap.fromTo(node[id], { s: 1.3 }, { s: 1, duration: 0.7, ease: 'elastic.out(1.2,.3)' });
      setNote(others
        ? 'One server crashed. Its requests went back to the router and on to a healthy server.'
        : 'The only server crashed. Requests wait at the router until a new one starts.');
      wait(2.2, () => {
        el[id].classList.remove('dead');
        retire(id);
        wait(0.5, () => { reconcile(); setNote('Recovered. A replacement server is running and no request was lost.'); });
      });
    };

    const HOP = 0.46;
    const enter = (p, from, to, stage) => { p.from = from; p.to = to; p.stage = stage; p.t = 0; };
    function advance(p) {
      switch (p.stage) {
        case 'in':
          if (S.rate > LIMIT && Math.random() < 1 - LIMIT / S.rate) {
            p.refused = true;
            S.refused += 1;
            enter(p, 'limiter', 'client', 'out');
          } else enter(p, 'limiter', 'lb', 'route');
          break;
        case 'route': {
          const ups = up();
          p.held = !ups.length;
          if (p.held) { p.t = 1; return; }
          p.api = ups[turn % ups.length];
          turn += 1;
          enter(p, 'lb', p.api, 'work');
          break;
        }
        case 'work': {
          const r = Math.random();
          enter(p, p.api, r < 0.5 ? 'redis' : r < 0.85 ? 'db' : 'queue', 'store');
          break;
        }
        case 'store': enter(p, p.to, p.api, 'reply'); break;
        case 'reply': enter(p, p.api, 'lb', 'home'); break;
        case 'home': enter(p, 'lb', 'limiter', 'home2'); break;
        case 'home2': enter(p, 'limiter', 'client', 'out'); break;
        default: p.done = true;
      }
    }

    function step(dt) {
      spawn += dt * (5 + S.rate / 36);
      while (spawn > 1) {
        spawn -= 1;
        if (packets.length < 180) {
          const p = { x: 0, y: 0, j: Math.random() * 10 - 5, v: 0.85 + Math.random() * 0.35 };
          enter(p, 'client', 'limiter', 'in');
          packets.push(p);
        }
      }
      for (const p of packets) {
        if (['work', 'store', 'reply', 'home'].includes(p.stage) && p.api && node[p.api].state === 'dead' && p.stage !== 'home') {
          // The server died holding this request: send it back and try another one.
          enter(p, { x: p.x, y: p.y }, 'lb', 'route');
          p.retry = true;
          S.retried += 1;
        }
        p.t += (dt / HOP) * p.v;
        if (p.t >= 1) advance(p);
        const a = typeof p.from === 'string' ? node[p.from] : p.from;
        const b = node[p.to];
        const t = Math.min(1, p.t);
        p.x = a.x + (b.x - a.x) * t;
        p.y = a.y + (b.y - a.y) * t;
        if (p.held) { // waiting in a ring round the router
          p.x += Math.cos(p.j * 9) * 44;
          p.y += Math.sin(p.j * 9) * 44;
        }
      }
      packets = packets.filter((p) => !p.done);
    }

    function draw() {
      const { w, h } = plan;
      const hot = picked.current;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const line = (a, b, o, on) => {
        if (o < 0.02) return;
        ctx.lineWidth = on ? 2.5 : 1.5;
        ctx.strokeStyle = `rgba(211,214,223,${on ? Math.min(0.95, o * 2.6) : o})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      };
      line(node.client, node.limiter, 0.36, hot === 'client' || hot === 'limiter');
      line(node.limiter, node.lb, 0.36, hot === 'limiter' || hot === 'lb');
      for (const id of APIS) {
        const n = node[id];
        const o = n.state === 'dead' ? 0.15 : n.o;
        line(node.lb, n, o * 0.32, hot === 'lb' || hot === 'api');
        for (const s of ['redis', 'db', 'queue']) line(n, node[s], o * 0.18, hot === s);
      }
      for (const p of packets) {
        const back = ['reply', 'home', 'home2', 'out'].includes(p.stage);
        ctx.fillStyle = p.refused || p.retry ? '#ff8c4a' : back ? '#ffb3d6' : '#fff';
        ctx.beginPath();
        ctx.arc(p.x, p.y + p.j * 0.5, p.refused || p.retry ? 4.4 : back ? 2.5 : 3.4, 0, 6.283);
        ctx.fill();
      }
      for (const id in node) {
        const n = node[id];
        const key = `${n.x.toFixed(1)} ${n.y.toFixed(1)} ${n.s.toFixed(2)} ${n.o.toFixed(2)}`;
        if (key !== n.key) {
          n.key = key;
          el[id].setAttribute('transform', `translate(${n.x} ${n.y}) scale(${n.s})`);
          el[id].style.opacity = n.o;
          el[id].style.visibility = n.o < 0.02 ? 'hidden' : '';
        }
      }
    }

    function report() {
      const n = up().length;
      out.rate.current.textContent = Math.round(S.rate).toLocaleString('en-IN');
      out.servers.current.textContent = n;
      out.refused.current.textContent = S.refused;
      out.retried.current.textContent = S.retried;
      const load = Math.min(1, Math.min(S.rate, LIMIT) / (Math.max(1, n) * CAP));
      APIS.forEach((id, i) => {
        const v = node[id].state === 'up' ? load : 0;
        if (Math.abs(v - node[id].load) > 0.01) {
          node[id].load = v;
          gsap.to(fills[i], { scaleY: v, duration: T(0.5), overwrite: true });
        }
      });
    }

    function tick(_, ms) {
      if (!visible.current) return;
      const dt = Math.min(ms / 1000, 0.05);
      if (!calm) step(dt);
      shown += dt;
      if (shown > 0.15) { shown = 0; reconcile(); report(); }
      draw();
    }

    function resize() {
      const host = canvas.current.parentElement;
      const width = host.clientWidth;
      const isTall = width < 540;
      plan = isTall ? PLANS.tall : PLANS.wide;
      setTall(isTall);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const height = (width * plan.h) / plan.w;
      host.style.height = `${height}px`;
      canvas.current.width = width * dpr;
      canvas.current.height = height * dpr;
      scale = (width * dpr) / plan.w;
      svg.current.setAttribute('viewBox', `0 0 ${plan.w} ${plan.h}`);
      FIXED.forEach((id) => { [node[id].x, node[id].y] = plan[id]; });
      arrange(0);
      draw();
    }
    gsap.set(fills, { scaleY: 0, transformOrigin: '50% 100%' });
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.current.parentElement);
    resize();
    reconcile();
    if (calm) for (let i = 0; i < 90; i += 1) step(0.05); // a still frame with requests in place
    gsap.ticker.add(tick);

    // Opening scene: traffic climbs and the system scales with it.
    const intro = gsap.to(S, {
      rate: 760, duration: T(5), delay: T(0.6), ease: 'power1.inOut',
      onUpdate: () => { slider.current.value = S.rate; },
    });
    api.current.stopIntro = () => intro.kill();

    return () => {
      alive = false;
      intro.kill();
      later.forEach((c) => c.kill());
      gsap.ticker.remove(tick);
      gsap.killTweensOf(Object.values(node));
      ro.disconnect();
    };
    // The simulation owns its own state, so it is set up once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const plan = tall ? PLANS.tall : PLANS.wide;
  const Label = ({ id, at }) => {
    const [x, y, anchor] = at;
    return (
      <text x={x} y={y} textAnchor={anchor}>
        <tspan className="principle">{principles[id].title}</tspan>
        <tspan x={x} dy="17">{principles[id].part}</tspan>
      </text>
    );
  };
  const info = principles[pick];

  return (
    <div className="engine">
      <div className="stage" ref={box}>
        <Solid kind="knot" color="#ff5fa8" className="s-knot" />
        <Solid kind="star" color="#ff7b3a" className="s-star" speed={1.4} />
        <canvas ref={canvas} aria-hidden="true" />
        <svg ref={svg} className={tall ? 'tall' : ''} aria-label="A backend. Select a part to read its principle." role="group">
          <defs>
            <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffffff" /><stop offset=".45" stopColor="#d9ccff" /><stop offset="1" stopColor="#9b80ff" /></linearGradient>
            <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffc39e" /><stop offset=".5" stopColor="#ff7b3a" /><stop offset="1" stopColor="#d94a0c" /></linearGradient>
            <linearGradient id="charge" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ff9fcb" /><stop offset="1" stopColor="#ff3d94" /></linearGradient>
          </defs>
          {APIS.map((id, i) => (
            <g key={id} data-node={id} className={`server ${pick === 'api' ? 'on' : ''}`} onClick={() => choose('api')}>
              <rect className="case" x="-23" y="-29" width="46" height="58" rx="6" />
              <rect className="load" x="-18" y="-24" width="36" height="48" rx="3" />
              <text y="6" textAnchor="middle">{i + 1}</text>
            </g>
          ))}
          <g data-node="tag" className={`node ${pick === 'api' ? 'on' : ''}`} {...press('api')}>
            <rect className="hit" x="-70" y="-16" width="140" height="42" />
            <Label id="api" at={[0, 0, 'middle']} />
          </g>
          {FIXED.map((id) => (
            <g key={id} data-node={id} className={`node ${pick === id ? 'on' : ''}`} {...press(id)}>
              <rect className="hit" x="-46" y="-36" width="92" height="104" />
              <g className="glyph">{GLYPHS[id]}</g>
              <Label id={id} at={plan.label(id)} />
            </g>
          ))}
        </svg>
      </div>

      <div className="principle-card" aria-live={touched ? 'polite' : 'off'}>
        <h2>{info.title}</h2>
        <p>{info.text} <span>Used in {info.used}.</span></p>
      </div>

      <div className="controls">
        <label htmlFor="traffic">Traffic</label>
        <input ref={slider} id="traffic" type="range" min="60" max="1400" step="20" defaultValue="120"
          onInput={(e) => { api.current.stopIntro(); api.current.setRate(+e.target.value); }} />
        <button type="button" className="btn alarm" onClick={() => { api.current.stopIntro(); api.current.crash(); }}>Crash a server</button>
      </div>
      <dl className="readout">
        <div><dt>Requests a second</dt><dd ref={out.rate}>120</dd></div>
        <div><dt>Servers running</dt><dd ref={out.servers}>1</dd></div>
        <div><dt>Refused with 429</dt><dd ref={out.refused}>0</dd></div>
        <div><dt>Retried after a crash</dt><dd ref={out.retried}>0</dd></div>
      </dl>
      <p className="note" aria-live="polite">{note || 'A simulation running in your browser. Tap any part to read its principle.'}</p>
    </div>
  );
}
