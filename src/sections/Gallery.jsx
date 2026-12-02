import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import Photo from "../components/Photo";
import { GALLERY } from "../data/content";
import { useReducedMotion } from "../hooks/useMotion";

function Lightbox({ items, index, onClose, onNav }) {
  const closeRef = useRef(null);
  const item = items[index];

  useEffect(() => {
    const prevFocus = document.activeElement;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prevFocus?.focus?.();
    };
  }, [onClose, onNav]);

  if (!item) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || item.alt}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-coal/95 p-4 backdrop-blur-xl md:p-10"
      onClick={onClose}
    >
      <figure className="relative max-h-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <img
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          className="max-h-[82vh] w-auto rounded-2xl object-contain"
        />
        <figcaption className="mt-4 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-bone-dim">
          <span>{item.caption || item.alt}</span>
          <span>
            {index + 1} / {items.length}
          </span>
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="glass absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full">
        <X className="h-5 w-5" />
      </button>
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => (e.stopPropagation(), onNav(-1))}
            aria-label="Previous photo"
            className="glass absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => (e.stopPropagation(), onNav(1))}
            aria-label="Next photo"
            className="glass absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}

export default function Gallery() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(() => new Set());
  const [open, setOpen] = useState(null); // index into `viewable`

  const viewable = GALLERY.filter((g) => loaded.has(g.id));

  const markStatus = useCallback((id, status) => {
    setLoaded((prev) => {
      const has = prev.has(id);
      if ((status === "loaded") === has) return prev;
      const next = new Set(prev);
      status === "loaded" ? next.add(id) : next.delete(id);
      return next;
    });
  }, []);

  const nav = useCallback((dir) => setOpen((i) => (i === null ? i : (i + dir + viewable.length) % viewable.length)), [viewable.length]);
  const close = useCallback(() => setOpen(null), []);

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".g-tile").forEach((tile, i) => {
        gsap.from(tile, {
          y: 60 + (i % 3) * 30,
          autoAlpha: 0,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: tile, start: "top 92%" },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="gallery" aria-labelledby="gallery-title" className="relative py-28 md:py-40">
      <div className="shell">
        <SectionHeading
          id="gallery-title"
          index="03"
          eyebrow="Memories & gallery"
          title="Proof we"
          outline="were there."
          kicker="Unfiltered frames from the road — sunrise roll-outs, roadside chai, and everything in between."
        />

        <ul className="columns-2 gap-3 md:columns-3 md:gap-5 xl:columns-4">
          {GALLERY.map((g) => {
            const isLoaded = loaded.has(g.id);
            return (
              <li key={g.id} className="g-tile mb-3 break-inside-avoid md:mb-5">
                <button
                  type="button"
                  disabled={!isLoaded}
                  onClick={() => setOpen(viewable.findIndex((v) => v.id === g.id))}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 text-left disabled:cursor-default md:rounded-3xl"
                  aria-label={isLoaded ? `Open photo: ${g.caption || g.alt}` : `Photo slot ${g.id} — no photo yet`}
                >
                  <Photo
                    {...g}
                    compact
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                    onStatus={(s) => markStatus(g.id, s)}
                    imgClassName="transition-transform duration-[1.2s] ease-expo group-hover:scale-105"
                  />
                  {isLoaded && (
                    <span className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-coal/80 via-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="text-sm">{g.caption}</span>
                      <Maximize2 className="h-4 w-4 text-volt" aria-hidden="true" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {loaded.size === 0 && (
        <p className="mt-8 font-mono text-[11px] text-bone-mute">
          Drop ride photos into <code className="text-bone-dim">public/photos/gallery/</code> as <code className="text-bone-dim">ride-01.jpg</code>,{" "}
          <code className="text-bone-dim">ride-02.jpg</code>… and set their sizes in <code className="text-bone-dim">src/data/content.js</code>.
        </p>
        )}
      </div>

      {open !== null && viewable.length > 0 && <Lightbox items={viewable} index={open} onClose={close} onNav={nav} />}
    </section>
  );
}
