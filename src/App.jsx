import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import Hub, { SIDES } from "./components/Hub.jsx";
import FlipPhoto from "./components/FlipPhoto.jsx";
import Home from "./components/Home.jsx";
import About from "./components/About.jsx";
import Stack from "./components/Stack.jsx";
import Projects from "./components/Projects.jsx";
import Coding from "./components/Coding.jsx";
import Contact from "./components/Contact.jsx";
import ResumeLink from "./components/ResumeLink.jsx";
import { calm } from "./hooks.js";
import { revealOnScroll, riseLetters } from "./motion.js";
import { me } from "./data/site.js";

const HOME_OF = {
  engine: "a",
  about: "a",
  stack: "a",
  projects: "b",
  coding: "b",
  contact: "b",
};
const HALF = 460; // ms for the photo to go from facing you to edge-on
const other = (s) => (s === "a" ? "b" : "a");
const firstSide = () => HOME_OF[window.location.hash.slice(1)] || "a";

/**
 * One page with two sides. Turning the photo swaps the sections.
 * Side a: home, about me, tech stack. Side b: projects, coding, contact.
 */
export default function App() {
  const [side, setSide] = useState(firstSide);
  const busy = useRef(false);
  const curtain = useRef(null);

  // The first screen prints itself, line by line.
  const reveal = useCallback((delay = 0) => {
    if (calm) return;
    riseLetters(delay);
    gsap.fromTo(
      ".swap",
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power2.out" },
    );
  }, []);
  useEffect(() => {
    reveal();
  }, [reveal]);
  useEffect(() => (calm ? undefined : revealOnScroll()), [side]);

  const jump = (id) => {
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  };

  // from: the photo or menu link that was pressed. id: the section to land on, or nothing for a photo.
  const flip = useCallback(
    async (from, id) => {
      if (busy.current) return;
      busy.current = true;
      const next = other(side);
      const swapSides = () => {
        flushSync(() => setSide(next));
        if (id || from.closest(".end")) jump(id);
        reveal(0.25);
      };
      if (calm) {
        swapSides();
        busy.current = false;
        return;
      }

      // One movement in two halves. The next colour spreads out from behind the photo while the photo turns.
      // Edge-on, the photo is a line and the colour covers everything: that is when the page changes.
      // Then the photo turns to face you in its new place while the colour clears.
      const el = curtain.current;
      const [panel, flyer] = el.children;
      const start = from.querySelector(".pose"); // a menu link has no photo to turn
      const tilt = start
        ? gsap.getProperty(start.firstElementChild, "rotationY")
        : 0;
      const box = (start || from).getBoundingClientRect();
      const middle = (r) => [r.left + r.width / 2, r.top + r.height / 2];
      const put = (r) => {
        for (const k of ["left", "top", "width", "height"])
          flyer.style[k] = `${r[k]}px`;
      };
      const play = (node, frames, duration, easing, delay = 0) =>
        node.animate(frames, { duration, easing, delay, fill: "both" })
          .finished;
      const frame = () =>
        new Promise((r) => {
          requestAnimationFrame(r);
        });
      const pose = (x, y, size, angle) =>
        `translate(${x}px, ${y}px) scale(${size}) perspective(1200px) rotateY(${angle}deg)`;
      let end = null;

      el.dataset.to = next;
      panel.style.transformOrigin = `${middle(box)[0]}px 50%`;
      flyer.hidden = !start;
      if (start) put(box);
      start?.classList.add("away");
      el.classList.add("on");
      try {
        await Promise.all([
          play(
            panel,
            { transform: ["scaleX(0)", "scaleX(1)"] },
            HALF,
            "cubic-bezier(.6, 0, .25, 1)",
          ),
          start &&
            play(
              flyer,
              { transform: [pose(0, 0, 1, tilt), pose(0, 0, 1, 90)] },
              HALF,
              "cubic-bezier(.45, 0, .85, .55)",
            ),
        ]);
        swapSides();
        start?.classList.remove("away");
        end = start && document.querySelector(".hub .pose");
        end?.classList.add("away");
        await frame();
        await frame(); // the new side is painted before anyone sees it
        let turn = null;
        if (end) {
          const home = end.getBoundingClientRect();
          const [ax, ay] = middle(box);
          const [bx, by] = middle(home);
          put(home);
          turn = play(
            flyer,
            {
              transform: [
                pose(ax - bx, ay - by, box.width / home.width, -90),
                pose(0, 0, 1, 0),
              ],
            },
            HALF * 1.45,
            "cubic-bezier(.15, .45, .25, 1)",
          );
        }
        await Promise.all([
          turn,
          play(panel, { opacity: [1, 0] }, HALF, "ease-out", HALF * 0.25),
        ]);
      } finally {
        // Whatever goes wrong, the colour never stays over the page.
        start?.classList.remove("away");
        end?.classList.remove("away");
        el.classList.remove("on");
        [panel, flyer].forEach((node) =>
          node.getAnimations().forEach((m) => m.cancel()),
        );
        busy.current = false;
      }
    },
    [side, reveal],
  );

  // Menu links reach every section, whichever side it lives on.
  useEffect(() => {
    const click = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      const id = link?.hash.slice(1);
      if (!id || !HOME_OF[id] || HOME_OF[id] === side) return;
      e.preventDefault();
      flip(link, id);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [side, flip]);
  useEffect(() => {
    if (window.location.hash) jump(window.location.hash.slice(1));
  }, []);

  return (
    <div className={`side-${side}`}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="curtain" ref={curtain} aria-hidden="true">
        <i />
        <img src={me.photo} alt="" />
      </div>
      <header className="nav">
        <div className="wrap">
          <a className="nav-name" href="#top">
            {me.name}
          </a>
          <nav aria-label="Main">
            <a className="wide" href="#about">
              About me
            </a>
            <a className="wide" href="#stack">
              Stack
            </a>
            <a className="wide" href="#projects">
              Projects
            </a>
            <a className="wide" href="#coding">
              Coding
            </a>
            <a className="mid" href="#contact">
              Contact
            </a>
            <ResumeLink className="btn small" short />
          </nav>
        </div>
      </header>
      <main>
        <Hub side={side} onFlip={flip} />
        <div id="content">
          {side === "a" ? (
            <>
              <Home />
              <About />
              <Stack />
            </>
          ) : (
            <>
              <Projects />
              <Coding />
              <Contact />
            </>
          )}
        </div>
        <section className="end">
          <div className="wrap">
            <p className="end-words">{SIDES[side].end[0]}</p>
            <FlipPhoto
              onFlip={flip}
              peek={SIDES[side].peek}
              label={SIDES[side].label}
            />
            <p className="end-words">{SIDES[side].end[1]}</p>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <p>{me.name}</p>
          <nav aria-label="Elsewhere">
            <a href={me.github}>GitHub</a>
            <a href={me.linkedin}>LinkedIn</a>
            <a href={me.leetcode}>LeetCode</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
