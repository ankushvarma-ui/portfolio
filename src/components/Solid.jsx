import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { calm } from '../hooks.js';

/* A tiny 3D renderer: real geometry, rotated, lit and depth-sorted on a 2D canvas. No 3D library. */
const TAU = Math.PI * 2;

function tube(n, m, r, at) { // sweep a circle along a closed curve
  const v = [];
  const f = [];
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [at((i / n) * TAU), at(((i + 0.01) / n) * TAU)];
    const t = unit(sub(b, a));
    const u = unit(cross(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
    const w = cross(t, u);
    for (let j = 0; j < m; j += 1) {
      const [c, s] = [Math.cos((j / m) * TAU) * r, Math.sin((j / m) * TAU) * r];
      v.push(a.map((p, k) => p + u[k] * c + w[k] * s));
      const [i2, j2] = [(i + 1) % n, (j + 1) % m];
      f.push([i * m + j, i2 * m + j, i2 * m + j2, i * m + j2]);
    }
  }
  return { v, f };
}
function prism(outline, depth) { // give a flat outline thickness
  const n = outline.length;
  const v = [...outline.map(([x, y]) => [x, y, depth]), ...outline.map(([x, y]) => [x, y, -depth])];
  const front = outline.map((_, i) => i);
  const sides = front.map((i) => [i, i + n, ((i + 1) % n) + n, (i + 1) % n]);
  return { v, f: [front, front.map((i) => i + n).reverse(), ...sides] };
}
const sub = (a, b) => a.map((p, i) => p - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((p) => p / l); };
const ring = (n, r) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * TAU - Math.PI / 2;
  const q = typeof r === 'function' ? r(i) : r;
  return [Math.cos(a) * q, Math.sin(a) * q];
});
// Three well-spread corners give a face its direction, even when its outline folds inwards.
const corners = (face) => (face.length > 4 ? [0, 2 * Math.floor(face.length / 6), 4 * Math.floor(face.length / 6)] : [0, 1, 2]).map((k) => face[k]);
const facing = (face, p) => { const [a, b, c] = corners(face); return cross(sub(p[b], p[a]), sub(p[c], p[a])); };
const G = (1 + Math.sqrt(5)) / 2;

const MESH = {
  torus: () => tube(40, 18, 0.36, (a) => [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0]),
  knot: () => tube(120, 10, 0.2, (a) => {
    const r = 0.56 + 0.24 * Math.cos(3 * a);
    return [r * Math.cos(2 * a), r * Math.sin(2 * a), 0.36 * Math.sin(3 * a)];
  }),
  star: () => prism(ring(10, (i) => (i % 2 ? 0.5 : 1.05)), 0.26),
  coin: () => prism(ring(40, 0.95), 0.16),
  cube: () => prism([[-0.66, -0.66], [0.66, -0.66], [0.66, 0.66], [-0.66, 0.66]], 0.66),
  gem: () => ({ v: [[0, -1.05, 0], [0.8, 0, 0], [0, 0, 0.8], [-0.8, 0, 0], [0, 0, -0.8], [0, 1.05, 0]], f: [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]] }),
  ico: () => ({
    v: [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]].map((p) => p.map((q) => q * 0.52)),
    f: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]],
  }),
};

// Every solid on the page shares one light, and the cursor holds it.
const lamp = { x: -0.4, y: -0.6 };
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    lamp.x = (e.clientX / window.innerWidth) * 2 - 1;
    lamp.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((p, i) => Math.round(p + (b[i] - p) * t));
const SHADE = [28, 6, 74];

export default function Solid({ kind, color, className = '', speed = 1 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const { v, f } = MESH[kind]();
    const base = hex(color);
    const rot = { x: 0.5, y: 0.6 };
    const spin = { x: 0.22 * speed, y: 0.55 * speed };
    let size = 0;
    let seen = true;

    // Wind every face outwards once, so back faces can be skipped.
    const center = (face) => [0, 1, 2].map((k) => face.reduce((s, i) => s + v[i][k], 0) / face.length);
    if (kind !== 'torus' && kind !== 'knot') {
      f.forEach((face) => {
        const n = facing(face, v);
        const flip = face.length > 4 ? n[2] * center(face)[2] < 0 : dot(n, center(face)) < 0;
        if (flip) face.reverse();
      });
    } else {
      const n = cross(sub(v[f[0][1]], v[f[0][0]]), sub(v[f[0][3]], v[f[0][0]]));
      const m = kind === 'torus' ? 18 : 10;
      const mid = [0, 1, 2].map((k) => v.slice(0, m).reduce((s, p) => s + p[k], 0) / m);
      if (dot(n, sub(v[0], mid)) < 0) f.forEach((face) => face.reverse());
    }

    function draw() {
      const [cx, sx, cy, sy] = [Math.cos(rot.x), Math.sin(rot.x), Math.cos(rot.y), Math.sin(rot.y)];
      const p = v.map(([x, y, z]) => {
        const x1 = x * cy + z * sy;
        const z1 = z * cy - x * sy;
        return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
      });
      const light = unit([lamp.x * 1.1, lamp.y * 1.1, 0.9]);
      const half = unit([light[0], light[1], light[2] + 1]);
      const s = size / 2.9;
      const flat = p.map(([x, y, z]) => { const k = 4.2 / (4.2 - z); return [size / 2 + x * k * s, size / 2 + y * k * s]; });
      const list = [];
      for (const face of f) {
        const [a, b, c] = corners(face).map((i) => flat[i]);
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) continue;
        const n = unit(facing(face, p));
        list.push([face.length > 4 ? 9 : face.reduce((t, i) => t + p[i][2], 0) / face.length, face, n]);
      }
      list.sort((a, b) => a[0] - b[0]);
      ctx.clearRect(0, 0, size, size);
      ctx.lineWidth = Math.max(1, size / 260);
      ctx.lineJoin = 'round';
      for (const [, face, n] of list) {
        const d = Math.max(0, dot(n, light));
        const gleam = Math.max(0, dot(n, half)) ** 26;
        const tone = mix(mix(SHADE, base, Math.min(1, 0.55 + d * 0.62)), [255, 255, 255], Math.min(0.85, gleam * 0.8));
        ctx.fillStyle = `rgb(${tone})`;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.beginPath();
        face.forEach((i, k) => (k ? ctx.lineTo(...flat[i]) : ctx.moveTo(...flat[i])));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    const resize = () => {
      size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      canvas.width = size;
      canvas.height = size;
      draw();
    };
    const tick = (_, ms) => {
      if (!seen || !size) return;
      const dt = Math.min(ms, 50) / 1000;
      rot.x += spin.x * dt;
      rot.y += spin.y * dt;
      draw();
    };
    // Give it a push: it spins fast, then settles.
    const push = () => {
      if (calm) return;
      gsap.killTweensOf(spin);
      gsap.fromTo(spin, { x: 5, y: 8 }, { x: 0.22 * speed, y: 0.55 * speed, duration: 2.2, ease: 'power2.out' });
    };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    ro.observe(canvas);
    io.observe(canvas);
    canvas.addEventListener('pointerenter', push);
    if (!calm) gsap.ticker.add(tick);
    return () => {
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerenter', push);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(spin);
    };
  }, [kind, color, speed]);
  return <canvas ref={ref} className={`solid ${className}`} aria-hidden="true" />;
}
