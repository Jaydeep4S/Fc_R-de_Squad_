import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import SectionHeading from "../components/SectionHeading";
import RouteMap from "../components/RouteMap";
import { useReducedMotion } from "../hooks/useMotion";

export default function Journey() {
  const root = useRef(null);
  const pathRef = useRef(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      // route draws as you scroll through the map
      const path = pathRef.current;
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: ".journey-map", start: "top 75%", end: "bottom 45%", scrub: 0.6 },
        });
      }

    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="journey" aria-labelledby="journey-title" className="relative py-28 md:py-40">
      <div className="shell">
        <SectionHeading
          id="journey-title"
          index="01"
          eyebrow="Our journey"
          title="Ride to"
          outline="Shirdi"
          kicker="One squad, one unforgettable ride to Shirdi. Explore the route and the moments along the way."
        />

        <div className="journey-map glass rounded-[2rem] p-4 md:p-8">
          <RouteMap ref={pathRef} />
        </div>

      </div>
    </section>
  );
}
