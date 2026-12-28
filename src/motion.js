import gsap from 'gsap';

/** Each letter of the title travels out from behind the photo: sideways, or upwards on a phone. */
export function riseLetters(delay = 0) {
  const letters = [...document.querySelectorAll('h1 .letter')];
  const photo = document.querySelector('.hub .pose').getBoundingClientRect();
  const wide = window.innerWidth > 720;
  gsap.killTweensOf(letters);
  gsap.set(letters, { clearProps: 'all' });
  // Only inline-blocks can move, but they lose the kerning between letters, so each one is nudged back to its place.
  const home = letters.map((l) => l.getBoundingClientRect());
  letters.forEach((l) => { l.style.display = 'inline-block'; });
  const now = letters.map((l) => l.getBoundingClientRect().left);
  letters.forEach((l, i) => { l.style.left = `${home[i].left - now[i]}px`; });

  const middle = photo.left + photo.width / 2;
  const first = letters.filter((l) => l.closest('span.word')).length;
  gsap.fromTo(letters, {
    x: (i) => (wide ? middle - home[i].left - home[i].width / 2 : 0),
    y: wide ? 24 : photo.width * 0.4,
    opacity: 0,
  }, {
    x: 0,
    y: 0,
    duration: 1.25,
    ease: 'expo.out',
    // The outermost letter has the longest way to go, so it leaves first on both sides.
    delay: (i) => delay + (i < first ? i : letters.length - 1 - i) * 0.06,
    onComplete() { gsap.set(this.targets(), { clearProps: 'all' }); },
  });
  gsap.to(letters, { opacity: 1, duration: 0.2, delay: (i) => delay + (i < first ? i : letters.length - 1 - i) * 0.06 });
}

const RISE = [
  'section:not(.hub) h2:not(.principle-card h2)', '.hero-copy .lead', '.principle-card', '.controls', '.readout', '.stage', '.results div',
  '.words', '.intro > p', '.questions div', '.layer', '.wallet-copy > *', '.transfer', '.pair article',
  '.platform', '.git', '.contact .wrap > div > :not(h2)', 'form > div', '.end-words',
].join();
const COUNT = '.results dd, .facts dd, .git-head b, .bar b';

/** Counts the first number in the text up from zero and leaves the text exactly as it was. */
function countUp(el) {
  const text = el.textContent;
  const [digits] = text.match(/\d+/) || [];
  if (!digits) return null;
  const n = { v: 0 };
  return gsap.to(n, {
    v: Number(digits),
    duration: 1.3,
    ease: 'power3.out',
    onUpdate: () => { el.textContent = text.replace(digits, Math.round(n.v)); },
    onComplete: () => { el.textContent = text; },
  });
}

/** Everything below the first screen tilts up into place when it is reached, once. Returns the clean-up. */
export function revealOnScroll() {
  const ctx = gsap.context(() => {});
  const items = [...document.querySelectorAll(RISE)];
  ctx.add(() => gsap.set(items, { opacity: 0 }));
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      io.unobserve(target);
      ctx.add(() => {
        gsap.fromTo(target,
          { y: 44, rotationX: -14, transformPerspective: 900, transformOrigin: '50% 100%', opacity: 0 },
          { y: 0, rotationX: 0, opacity: 1, duration: 0.8, delay: i * 0.07, ease: 'power3.out', clearProps: 'all' });
        const numbers = target.matches(COUNT) ? [target] : target.querySelectorAll(COUNT);
        numbers.forEach(countUp);
        const bar = target.querySelector('.bar.after i');
        if (bar) gsap.from(bar, { scaleX: 0, transformOrigin: '0 50%', duration: 1.5, delay: 0.2, ease: 'power3.out', clearProps: 'all' });
      });
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach((el) => io.observe(el));
  return () => { io.disconnect(); ctx.revert(); };
}
