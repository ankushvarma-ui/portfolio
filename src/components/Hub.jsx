import FlipPhoto from './FlipPhoto.jsx';
import ResumeLink from './ResumeLink.jsx';

export const SIDES = {
  a: {
    words: ['Ankush', 'Varma'],
    lead: 'Backend developer. I build systems that stay correct when things go wrong.',
    links: [['engine', 'How I think'], ['about', 'About me'], ['stack', 'Tech stack']],
    label: 'Turn the photo to see projects, coding profiles and contact',
  },
  b: {
    words: ['What I', 'built'],
    lead: 'After 6,446 transfers, WalletX still held exactly ₹1.5 crore. See how, then tell me what you would change.',
    links: [['projects', 'Projects'], ['coding', 'Coding'], ['contact', 'Contact me']],
    label: 'Turn the photo back to the home side',
  },
};

/** The first screen of each side: the words sit behind the photo and slide out from it. */
export default function Hub({ side, turns, onFlip }) {
  const s = SIDES[side];
  return (
    <section className={`hub ${side}`} id="top">
      <i className="wipe" aria-hidden="true" />
      <div className="wrap">
        <h1 className="words-behind" aria-label={s.words.join(' ')}>
          <span className="w1" aria-hidden="true">{s.words[0]}</span>
          <span className="w2" aria-hidden="true">{s.words[1]}</span>
        </h1>
        <FlipPhoto side={side} turns={turns} onFlip={onFlip} label={s.label} />
        <div className="hub-copy swap">
          <p className="lead">{s.lead}</p>
          <div className="actions">
            <ResumeLink />
          </div>
        </div>
        <nav className="hub-links swap" aria-label="On this side">
          {s.links.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}
        </nav>
      </div>
    </section>
  );
}
