import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Hand, Pause, Play } from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import { ROUTE, STATS, TIMELINE } from "../data/content";
import { useNearViewport, useReducedMotion, useWebGL } from "../hooks/useMotion";

const RouteScene = lazy(() => import("../three/RouteScene"));

const distance = STATS.find((s) => s.key === "distance")?.value ?? null;

export default function Experience() {
  const root = useRef(null);
  const progressRef = useRef(0);
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const [stageRef, stage] = useNearViewport({ rootMargin: "200px" });
  const [playing, setPlaying] = useState(!reduced);
  const [pct, setPct] = useState(0);
  const [coarse] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".px-layer").forEach((el) => {
        const speed = Number(el.dataset.speed || 1);
        gsap.fromTo(
          el,
          { xPercent: speed * 12 },
          {
            xPercent: speed * -12,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const onSlide = (e) => {
    setPlaying(false);
    progressRef.current = Number(e.target.value) / 100;
    setPct(Number(e.target.value));
  };

  // nearest timeline stage for the readout
  const stageIdx = Math.min(TIMELINE.length - 1, Math.round((pct / 100) * (TIMELINE.length - 1)));
  const stageNow = TIMELINE[stageIdx];

  return (
    <section ref={root} id="experience" aria-labelledby="exp-title" className="relative overflow-hidden bg-coal-800 py-28 md:py-40">
      {/* parallax type layers — the squad's own tagline */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-4 opacity-[0.06]" aria-hidden="true">
        <p className="px-layer whitespace-nowrap font-display text-[22vw] uppercase leading-none" data-speed="1.2">
          Ride together
        </p>
        <p className="px-layer whitespace-nowrap font-display text-[22vw] uppercase leading-none text-outline" data-speed="-1">
          Ride strong
        </p>
      </div>

      <div className="shell relative">
        <SectionHeading
          id="exp-title"
          index="04"
          eyebrow="3D experience"
          title="Ride it"
          outline="again."
          kicker="Spin the map, scrub the road, and follow the squad on their ride to Shirdi."
        />

        <div className="glass relative overflow-hidden rounded-[2rem]">
          <div ref={stageRef} className="relative h-[60vh] min-h-[420px] w-full md:h-[72vh]">
            {webgl && stage.mounted ? (
              <Suspense fallback={<div className="absolute inset-0 grid place-items-center font-mono text-xs text-bone-mute">Loading 3D route…</div>}>
                <RouteScene progressRef={progressRef} playing={playing && !reduced} onProgress={setPct} active={stage.visible} interactive={!coarse} />
              </Suspense>
            ) : (
              !webgl && (
                <div className="absolute inset-0 grid place-items-center p-8 text-center text-bone-dim">
                  3D view needs WebGL. The route map above shows the same journey.
                </div>
              )
            )}

            {!coarse && (
              <p className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-bone-mute">
                <Hand className="h-3.5 w-3.5" aria-hidden="true" /> Drag to orbit
              </p>
            )}
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-coal-800/90 to-transparent" />
          </div>

          {/* controls */}
          <div className="relative grid gap-5 border-t border-white/10 p-5 md:grid-cols-12 md:items-center md:p-7">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="btn-primary justify-center md:col-span-2"
              aria-pressed={playing}
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {playing ? "Pause" : "Ride"}
            </button>

            <div className="md:col-span-6">
              <label htmlFor="route-progress" className="mb-3 flex justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-bone-dim">
                <span>{ROUTE.start.name}</span>
                <span className="text-volt">{pct}%</span>
                <span>{ROUTE.end.name}</span>
              </label>
              <input
                id="route-progress"
                type="range"
                min="0"
                max="100"
                value={pct}
                onChange={onSlide}
                aria-valuetext={`${pct}% of the way from ${ROUTE.start.name} to ${ROUTE.end.name}`}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#FF5B1F]"
                style={{ background: `linear-gradient(90deg, #FF5B1F ${pct}%, rgb(255 255 255 / 0.1) ${pct}%)` }}
              />
            </div>

            <dl className="grid grid-cols-2 gap-4 md:col-span-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-bone-mute">Distance in</dt>
                <dd className="mt-1 font-display text-2xl">
                  {distance ? `${Math.round((distance * pct) / 100)} km` : <span className="text-bone-mute">–– km</span>}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-bone-mute">Stage</dt>
                <dd className="mt-1 truncate font-display text-2xl" aria-live="polite">
                  {stageNow.title ?? stageNow.marker}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
