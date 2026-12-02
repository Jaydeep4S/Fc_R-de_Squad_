import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import Journey from "./sections/Journey";
import Squad from "./sections/Squad";
import Gallery from "./sections/Gallery";
import Experience from "./sections/Experience";
import Finale from "./sections/Finale";
import { useReducedMotion } from "./hooks/useMotion";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const reduced = useReducedMotion();

  // Shared reveal for section headings (.reveal inside .reveal-group)
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".reveal-group").forEach((group) => {
        gsap.from(group.querySelectorAll(".reveal"), {
          y: 60,
          autoAlpha: 0,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: group, start: "top 82%" },
        });
      });
    });
    // images lazy-loading in can shift layout; keep triggers accurate
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [reduced]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-volt focus:px-4 focus:py-2 focus:text-coal"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Journey />
        <Squad />
        <Gallery />
        <Experience />
        <Finale />
      </main>
    </>
  );
}
