import { useEffect } from "react";
import gsap from "gsap";
import Hub from "./components/Hub.jsx";
import Photo from "./components/Photo.jsx";
import Home from "./components/Home.jsx";
import About from "./components/About.jsx";
import Stack from "./components/Stack.jsx";
import Projects from "./components/Projects.jsx";
import Coding from "./components/Coding.jsx";
import Contact from "./components/Contact.jsx";
import Nav from "./components/Nav.jsx";
import MotionSwitch from "./components/MotionSwitch.jsx";
import { calm } from "./hooks.js";
import { revealOnScroll, riseLetters } from "./motion.js";
import { me } from "./data/site.js";

// A refresh starts at the top, even if a menu link left its #section in the address.
window.history.scrollRestoration = "manual";
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

/** One page: the first screen, then skills, projects, how I think, about me, coding and contact. */
export default function App() {
  useEffect(() => {
    // A link such as /#projects lands on its section once the page is drawn.
    const { hash } = window.location;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    if (calm) return undefined;
    // The first screen prints itself, line by line.
    riseLetters();
    gsap.fromTo(
      ".swap",
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power2.out" },
    );
    return revealOnScroll();
  }, []);

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Nav />
      <main>
        <Hub />
        <div id="content">
          <Stack />
          <Projects />
          <Home />
          <About />
          <Coding />
          <Contact />
        </div>
        <section className="end">
          <div className="wrap">
            <p className="end-words">You have met me.</p>
            <Photo href="#top" tag="Back to top" />
            <p className="end-words">Now let’s build something.</p>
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
            <MotionSwitch />
          </nav>
        </div>
      </footer>
    </>
  );
}
