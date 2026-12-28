import { useMemo, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { siCodechef, siGithub, siLeetcode } from 'simple-icons';
import { calm, useOnScreen } from '../hooks.js';
import { me, platforms } from '../data/site.js';
import stats from '../data/stats.json';

const ICONS = { leetcode: [siLeetcode, '#ffa116'], codechef: [siCodechef, '#5b4638'] };
const DAY = 86400000;
const say = (iso, opts) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', ...opts });
const level = (n) => (n === 0 ? 0 : n < 3 ? 1 : n < 5 ? 2 : n < 8 ? 3 : 4);
const plural = (n) => `${n} contribution${n === 1 ? '' : 's'}`;

/** Turns { date: count } into weeks of days, Sunday first, the way GitHub draws them. */
function toWeeks({ first, last, days }) {
  const start = Date.parse(first);
  const from = start - new Date(start).getUTCDay() * DAY;
  const weeks = [];
  let month = '';
  for (let t = from, i = 0; t <= Date.parse(last); t += DAY, i += 1) {
    const date = new Date(t).toISOString().slice(0, 10);
    if (i % 7 === 0) weeks.push({ days: [], label: '' });
    const week = weeks[weeks.length - 1];
    week.days.push({ date, n: days[date] || 0 });
    if (i % 7 === 0 && date.slice(0, 7) !== month) {
      if (month || Number(date.slice(8)) < 8) week.label = say(date, { month: 'short' });
      month = date.slice(0, 7);
    }
  }
  return weeks;
}

function Half({ weeks }) {
  return (
    <div className="half">
      {weeks.map((w, x) => [
        w.label && <span key={`m${x}`} style={{ gridColumn: x + 1 }}>{w.label}</span>,
        ...w.days.map((d, y) => (
          <i key={d.date} className={`l${level(d.n)}`} data-date={d.date} data-n={d.n} style={{ gridColumn: x + 1, gridRow: y + 2 }} />
        )),
      ])}
    </div>
  );
}

export default function Coding() {
  const [hint, setHint] = useState('');
  const played = useRef(false);

  const { weeks, total, active, best } = useMemo(() => {
    const list = Object.entries(stats.github.days);
    return {
      weeks: toWeeks(stats.github),
      total: list.reduce((s, [, n]) => s + n, 0),
      active: list.length,
      best: list.reduce((a, b) => (b[1] > a[1] ? b : a), ['', 0]),
    };
  }, []);

  const cal = useOnScreen((seen) => {
    if (!seen || played.current || calm) return;
    played.current = true;
    // Busy days fade in from the oldest to the newest.
    animate(cal.current.querySelectorAll('i:not(.l0)'), { opacity: [0, 1], duration: 500, delay: stagger(40), ease: 'out(2)' });
  }, 0.3);

  const point = (e) => {
    const { date, n } = e.target.dataset;
    if (date) setHint(`${plural(Number(n))} on ${say(date, { day: 'numeric', month: 'long', year: 'numeric' })}`);
  };

  return (
    <section className="coding" id="coding">
      <div className="wrap">
        <h2>Coding and <em>GitHub</em></h2>
        {platforms.map((p) => {
          const [icon, color] = ICONS[p.icon];
          return (
            <div className="platform" key={p.name}>
              <div className="who">
                <svg viewBox="0 0 24 24" fill={color} aria-hidden="true"><path d={icon.path} /></svg>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.url ? <a href={p.url}>{p.handle}</a> : p.handle}</p>
                </div>
              </div>
              <dl className="facts">{p.stats.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
            </div>
          );
        })}
        <div className="git">
          <div className="git-head">
            <div className="who">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={siGithub.path} /></svg>
              <div><h3>GitHub</h3><p><a href={me.github}>{stats.handles.github}</a></p></div>
            </div>
            <p><b>{total}</b> contributions on <b>{active}</b> days in the last year</p>
          </div>
          <div className="calendar" ref={cal} role="img" aria-label={`GitHub calendar: ${plural(total)} on ${active} days in the last year.`} onPointerOver={point} onClick={point}>
            <Half weeks={weeks.slice(0, 27)} />
            <Half weeks={weeks.slice(27)} />
          </div>
          <div className="git-note">
            <p>{hint || `Busiest day: ${plural(best[1])} on ${say(best[0], { day: 'numeric', month: 'long' })}`}</p>
            <p>Updated {say(stats.updated, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="scale">Less <i /><i /><i /><i /><i /> More</p>
          </div>
        </div>
      </div>
    </section>
  );
}
