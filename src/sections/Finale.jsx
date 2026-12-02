import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ArrowUp } from "lucide-react";
import { ROUTE, SITE } from "../data/content";
import { useReducedMotion } from "../hooks/useMotion";

const MARQUEE = ["Ride", "to", "Shirdi", "✦", "FCRideSquad", "✦", "Ride together", "✦", "Ride strong", "✦"];

export default function Finale() {
  const root = useRef(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(".fin-word", {
        yPercent: 110,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ".fin-title", start: "top 80%" },
      });
      gsap.fromTo(".fin-road", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 80%", end: "center center", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const words = ["The", "road", "doesn't", "end", "here."];

  return (
    <section ref={root} id="next" aria-labelledby="fin-title" className="grain relative overflow-hidden pt-28 md:pt-40">
      <div className="absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(60%_60%_at_50%_100%,rgba(255,91,31,0.28),transparent)]" />

      <div className="shell relative text-center">
        <p className="eyebrow justify-center">Chapter one complete</p>
        <h2 id="fin-title" className="fin-title mx-auto mt-8 max-w-[14ch] font-display text-mega uppercase">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.05em] align-top">
              <span className={`fin-word inline-block pr-[0.22em] ${i === 4 ? "text-volt" : i === 2 ? "text-outline" : ""}`}>{w}</span>
            </span>
          ))}
        </h2>
        <p className="mx-auto mt-8 max-w-lg text-base leading-relaxed text-bone-dim md:text-lg">
          {ROUTE.start.name} to {ROUTE.end.name} was one chapter. The next route is already calling.
        </p>

      </div>

      {/* the road */}
      <div className="relative mt-24 h-24 md:mt-32" aria-hidden="true">
        <div className="fin-road absolute inset-x-0 top-1/2 h-[3px] origin-left -translate-y-1/2 road-lines animate-road" />
      </div>

      {/* marquee */}
      <div className="relative border-y border-white/10 bg-coal/60 py-5 backdrop-blur" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-4xl uppercase md:text-6xl">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className={w === "✦" || w === "→" ? "text-volt" : i % 2 ? "text-outline" : ""}>
              {w}
            </span>
          ))}
        </div>
      </div>

      <footer className="shell relative flex flex-col items-center justify-between gap-6 py-12 md:flex-row">
        <div className="flex items-center gap-4">
          <img src={SITE.logo} alt={`${SITE.name} logo`} width="746" height="652" loading="lazy" className="h-20 w-auto rounded-xl" />
          <div>
            <p className="font-display text-xl uppercase">{SITE.name}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone-mute">{SITE.homeCity}</p>
          </div>
        </div>
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.2em] text-bone-mute">© {new Date().getFullYear()} {SITE.name}. All ride photos by the squad.</p>
        <a href="#top" className="btn-ghost">
          <ArrowUp className="h-4 w-4" aria-hidden="true" /> Back to start
        </a>
      </footer>
    </section>
  );
}
