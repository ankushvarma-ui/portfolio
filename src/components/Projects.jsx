import Transfer from './Transfer.jsx';
import Solid from './Solid.jsx';
import { detailed, repo } from '../data/site.js';

export default function Projects() {
  return (
      <section className="projects" id="projects">
        <div className="wrap">
          <h2>Projects</h2>
          <article className="wallet">
            <div className="wallet-copy">
              <div className="wallet-title"><h3 className="name">WalletX</h3><Solid kind="coin" color="#ff7b3a" speed={2.2} /></div>
              <p className="lead">A digital wallet built so that money never disappears and never doubles.</p>
              <p>After 6,446 transfers across 300 wallets, the total was still exactly ₹1.5 crore. Every wallet matched its ledger, with no overdrafts, duplicate charges or deadlocks.</p>
              <div className="fix">
                <h4>One connection-pool bottleneck, found and fixed</h4>
                <div className="bar before"><i /><p><b>7</b> transfers a second, with 56% failing at 50 concurrent requests</p></div>
                <div className="bar after"><i /><p><b>420</b> transfers a second, with no errors at 100 concurrent requests</p></div>
              </div>
              <p className="uses">Node.js, Express, PostgreSQL, Redis, React</p>
              <a className="btn ghost" href={repo('walletX')}>View WalletX code</a>
            </div>
            <Transfer />
          </article>

          <div className="pair">
            {detailed.map((p) => (
              <article key={p.name}>
                <h3 className="name">{p.name}</h3>
                <p>{p.text}</p>
                <dl>{p.facts.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
                <p className="uses">{p.stack}</p>
                {p.repo && <a className="btn ghost" href={repo(p.repo)}>View {p.name} code</a>}
              </article>
            ))}
          </div>

        </div>
      </section>
  );
}
