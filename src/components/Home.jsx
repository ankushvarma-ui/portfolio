import Engine from './Engine.jsx';
import { results } from '../data/site.js';

export default function Home() {
  return (
    <section className="hero" id="engine">
      <div className="wrap">
        <div className="hero-copy">
          <h2>How I <em>think</em></h2>
          <p className="lead">This backend runs on seven rules. Push the traffic up or crash a server, and watch them hold.</p>
        </div>
        <Engine />
        <dl className="results">
          {results.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
