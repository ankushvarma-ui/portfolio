import Engine from './Engine.jsx';
import { results } from '../data/site.js';

export default function Home() {
  return (
    <section className="hero" id="engine">
      <div className="wrap">
        <div className="hero-copy">
          <h2>How I think</h2>
          <p className="lead">Every part of this backend is a rule I work by. Raise the traffic, or crash a server, and watch it cope.</p>
        </div>
        <Engine />
        <dl className="results">
          {results.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
