import { useEffect, useState } from 'react';
import Solid from './Solid.jsx';
import { me } from '../data/site.js';

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;
const EMPTY = { name: '', email: '', project: '', message: '' };
const KEY = 'contact-draft';
const topics = ['WalletX', 'ChatNest', 'OrganConnect', 'API rate limiter', 'An internship', 'Something else'];

const draft = () => {
  try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY)) }; } catch { return EMPTY; }
};

function check(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter an email like name@example.com.';
  if (f.message.trim().length < 10) e.message = 'Write at least 10 characters.';
  return e;
}

export default function Contact() {
  const [form, setForm] = useState(draft);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle, sending, sent, mail, failed

  // An unfinished message survives a reload.
  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(form)); } catch { /* storage is optional */ }
  }, [form]);

  const field = (id) => ({
    id,
    name: id,
    value: form[id],
    onChange: (e) => { setForm({ ...form, [id]: e.target.value }); setErrors({ ...errors, [id]: undefined }); },
    'aria-invalid': Boolean(errors[id]),
    'aria-describedby': errors[id] ? `${id}-error` : undefined,
  });
  const error = (id) => errors[id] && <span className="error" id={`${id}-error`}>{errors[id]}</span>;

  async function submit(e) {
    e.preventDefault();
    if (e.target.elements.website.value) return; // filled in by bots only
    const found = check(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { document.getElementById(first).focus(); return; }

    if (!ENDPOINT) {
      const subject = encodeURIComponent(`Portfolio: ${form.project || 'hello'}`);
      const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`);
      window.location.href = `mailto:${me.email}?subject=${subject}&body=${body}`;
      setState('mail');
      return;
    }
    setState('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(res.status);
      setForm(EMPTY);
      setState('sent');
    } catch {
      setState('failed');
    }
  }

  const status = {
    idle: '',
    sending: 'Sending your message.',
    sent: 'Message sent. I will reply by email.',
    mail: `Your mail app should open with this message ready to send. If it does not, write to ${me.email}.`,
    failed: `The message was not sent. Check your connection and try again, or write to ${me.email}.`,
  }[state];

  return (
    <section className="contact silver" id="contact">
      <div className="wrap">
        <div>
          <h2>Contact</h2>
          <p className="t2">Review a project, or offer me a hard problem. Tell me what you would have built differently.</p>
          <p className="mail"><a href={`mailto:${me.email}`}>{me.email}</a></p>
          <div className="actions">
            <a className="btn ghost" href={me.linkedin}>LinkedIn</a>
            <a className="btn ghost" href={me.github}>GitHub</a>
          </div>
          <Solid kind="knot" color="#ff5fa8" className="s-big" />
        </div>
        <form onSubmit={submit} noValidate>
          <div><label htmlFor="name">Name</label><input {...field('name')} autoComplete="name" />{error('name')}</div>
          <div><label htmlFor="email">Email</label><input {...field('email')} type="email" autoComplete="email" />{error('email')}</div>
          <div className="full">
            <label htmlFor="project">What is it about? (optional)</label>
            <select {...field('project')}><option value="">Choose a topic</option>{topics.map((t) => <option key={t}>{t}</option>)}</select>
          </div>
          <div className="full"><label htmlFor="message">Message</label><textarea {...field('message')} rows="6" />{error('message')}</div>
          <input className="trap" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" />
          <div className="full send">
            <button className="btn" disabled={state === 'sending'}>Send message</button>
            <p aria-live="polite">{status}</p>
          </div>
        </form>
      </div>
    </section>
  );
}
