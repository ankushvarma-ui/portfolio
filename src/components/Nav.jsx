import { useEffect, useRef, useState } from 'react';
import ResumeLink from './ResumeLink.jsx';
import { me } from '../data/site.js';

const SECTIONS = [
  ['stack', 'Tech stack'], ['projects', 'Projects'], ['engine', 'How I think'],
  ['about', 'About me'], ['coding', 'Coding'], ['contact', 'Contact'],
];

/** The bar at the top. On a wide screen it lists every section; on a small one, three lines open the same list as a full menu. */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const button = useRef(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    // Behind the open menu the page neither scrolls nor takes focus.
    const behind = document.querySelectorAll('main, footer');
    behind.forEach((el) => { el.inert = true; });
    document.documentElement.classList.add('menu-open');
    menu.current.querySelector('a').focus({ preventScroll: true });
    const key = (e) => { if (e.key === 'Escape') { close(); button.current.focus(); } };
    const wide = window.matchMedia('(min-width: 961px)');
    document.addEventListener('keydown', key);
    wide.addEventListener('change', close);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      document.documentElement.classList.remove('menu-open');
      document.removeEventListener('keydown', key);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header className={open ? 'nav open' : 'nav'}>
      <div className="wrap">
        <a className="nav-name" href="#top" onClick={close}>{me.name}</a>
        <nav id="menu" aria-label="Main" ref={menu}>
          {SECTIONS.map(([id, name], i) => (
            <a key={id} href={`#${id}`} onClick={close} style={{ '--i': i }}>
              {name}
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" /></svg>
            </a>
          ))}
          <p style={{ '--i': SECTIONS.length }}>
            <a href={me.github}>GitHub</a>
            <a href={me.linkedin}>LinkedIn</a>
            <a href={`mailto:${me.email}`}>Email</a>
          </p>
        </nav>
        <ResumeLink className="btn small" short />
        <button type="button" className="burger" ref={button} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <i /><i /><i />
        </button>
      </div>
    </header>
  );
}
