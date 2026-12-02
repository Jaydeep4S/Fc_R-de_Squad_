import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { Bike } from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import Photo from "../components/Photo";
import Fill from "../components/Fill";
import { SQUAD, SQUAD_GROUP_PHOTO } from "../data/content";
import { useReducedMotion } from "../hooks/useMotion";

function MemberCard({ m }) {
  return (
    <article className="member group relative" aria-labelledby={`${m.id}-name`}>
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10">
        <Photo
          {...m.photo}
          compact
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          imgClassName="grayscale-[0.85] transition-[filter,transform] duration-700 group-hover:scale-[1.04] group-hover:grayscale-0"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-coal via-coal/10 to-transparent" />
        <span className="pointer-events-none absolute right-4 top-3 font-display text-7xl leading-none text-outline opacity-60 transition-opacity duration-500 group-hover:opacity-100">
          {m.number}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 id={`${m.id}-name`} className="font-display text-3xl uppercase leading-none md:text-4xl">
            <Fill value={m.name} hint="Member name" />
          </h3>
        </div>
      </div>

      <div className="mt-4 space-y-2 px-1">
        <p className="flex items-center gap-2 text-sm text-bone-dim">
          <Bike className="h-4 w-4 shrink-0 text-bone-mute" aria-hidden="true" />
          <Fill value={m.bike} hint="Bike" />
        </p>
        <Fill as="p" value={m.quote && `“${m.quote}”`} hint="A line in their own words" className="text-sm leading-relaxed text-bone-dim" />
      </div>
    </article>
  );
}

export default function Squad() {
  const root = useRef(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(".squad-group", {
        clipPath: "inset(12% 12% 12% 12% round 32px)",
        ease: "none",
        scrollTrigger: { trigger: ".squad-group", start: "top 90%", end: "top 35%", scrub: true },
      });
      gsap.from(".member", {
        y: 80,
        autoAlpha: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: { each: 0.08, grid: "auto" },
        scrollTrigger: { trigger: ".member-grid", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="squad" aria-labelledby="squad-title" className="relative overflow-hidden bg-coal-800 py-28 md:py-40">
      <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-volt/10 blur-[140px]" />
      <div className="shell relative">
        <SectionHeading
          id="squad-title"
          index="02"
          eyebrow="The squad"
          title="Ride together."
          outline="Ride strong."
          kicker="The people who turned a plan into kilometres. Every rider, every role."
        />

        <div className="squad-group overflow-hidden rounded-[2rem] border border-white/10">
          <Photo {...SQUAD_GROUP_PHOTO} sizes="(min-width: 1440px) 1340px, 95vw" />
        </div>

        <div className="member-grid mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {SQUAD.map((m) => (
            <MemberCard key={m.id} m={m} />
          ))}
        </div>
      </div>
    </section>
  );
}
