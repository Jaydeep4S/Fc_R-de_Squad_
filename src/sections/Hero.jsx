import { lazy, Suspense, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, MapPin, Users } from "lucide-react";
import Photo from "../components/Photo";
import { HERO_PHOTO, ROUTE, SITE } from "../data/content";
import { useNearViewport, useReducedMotion, useWebGL } from "../hooks/useMotion";

const HeroBikeCanvas = lazy(() => import("../three/HeroBikeCanvas"));

const Line = ({ children, className = "" }) => (
  <span className="block overflow-hidden pb-[0.04em]">
    <span className={`hero-line block ${className}`}>{children}</span>
  </span>
);

export default function Hero() {
  const root = useRef(null);
  const progressRef = useRef(0);
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const [stageRef, stage] = useNearViewport({ rootMargin: "0px" });

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (!reduced) {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".hero-line", { yPercent: 110, duration: 1.4, stagger: 0.1, delay: 0.15 })
          .from(".hero-fade", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08 }, "-=0.9")
          .from(".hero-stage", { autoAlpha: 0, scale: 0.92, duration: 1.6 }, 0.3);

        gsap.to(".hero-photo", {
          yPercent: 18,
          scale: 1.12,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-copy", {
          yPercent: -25,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      }
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => (progressRef.current = self.progress),
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Real ride photograph */}
      <div className="hero-photo absolute inset-0 -z-20 will-change-transform">
        <Photo
          {...HERO_PHOTO}
          fill
          priority
          compact
          sizes="100vw"
          imgClassName="saturate-[0.85] contrast-[1.05]"
        />
      </div>
      {/* cinematic grade */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-coal/70 via-coal/30 to-coal" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-coal/90 via-coal/40 to-transparent" />
      <div className="absolute -right-40 top-1/4 -z-10 h-[38rem] w-[38rem] rounded-full bg-volt/20 blur-[140px]" />

      <div className="shell relative flex flex-1 flex-col justify-end pb-8 pt-24 sm:pt-28 md:pb-14 lg:pt-28">
        <div className="grid items-end gap-0 lg:grid-cols-12 lg:gap-6">
          <div className="hero-copy relative z-10 lg:col-span-7">
            <p className="hero-fade eyebrow mb-4 sm:mb-6">
              {SITE.name} · {SITE.homeCity}
            </p>
            <h1 id="hero-title" className="font-display text-[clamp(3.1rem,13vw,5.75rem)] uppercase leading-[0.86] sm:text-[clamp(3.4rem,min(10.5vw,16vh),10rem)]">
              <Line>Not just</Line>
              <Line>a ride.</Line>
              <Line className="text-volt">It&apos;s a</Line>
              <Line className="text-outline">legacy.</Line>
            </h1>
          </div>

          {/* 3D bike stage */}
          <div
            ref={stageRef}
            className="hero-stage relative z-0 mt-1 aspect-[16/9] w-[88%] translate-x-[8%] justify-self-end sm:w-[78%] lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:aspect-[4/3] lg:w-[56%] lg:translate-x-0 lg:-translate-y-[55%]"
          >
            {webgl && stage.mounted ? (
              <Suspense fallback={null}>
                <HeroBikeCanvas progressRef={progressRef} active={stage.visible} reduced={reduced} />
              </Suspense>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid gap-4 border-t border-white/10 pt-4 sm:mt-10 sm:gap-8 sm:pt-8 md:grid-cols-12 md:items-end">
          <p className="hero-fade max-w-md text-sm leading-relaxed text-bone-dim sm:text-base md:col-span-5 md:text-lg">
            From <span className="text-bone">{ROUTE.start.name}</span> to <span className="text-bone">{ROUTE.end.name}</span>. One squad.
            Countless memories. An unforgettable journey.
          </p>
          <div className="hero-fade flex flex-wrap gap-2 sm:gap-3 md:col-span-7 md:justify-end">
            <a href="#journey" className="btn-primary group px-4 py-3 text-[10px] tracking-[0.12em] sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.2em]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Explore the journey
              <ArrowDownRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-[-45deg]" aria-hidden="true" />
            </a>
            <a href="#squad" className="btn-ghost px-4 py-3 text-[10px] tracking-[0.12em] sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.2em]">
              <Users className="h-4 w-4" aria-hidden="true" />
              Meet the squad
            </a>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 hidden h-16 w-px -translate-x-1/2 overflow-hidden bg-white/10 md:block" aria-hidden="true">
        <div className="h-1/2 w-full animate-drip bg-volt" />
      </div>
    </section>
  );
}
