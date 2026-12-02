import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE } from "../data/content";

const LINKS = [
  { href: "#journey", label: "Journey" },
  { href: "#squad", label: "Squad" },
  { href: "#gallery", label: "Memories" },
  { href: "#experience", label: "3D Route" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`shell flex items-center justify-between transition-all duration-700 ease-expo ${
          scrolled ? "py-3" : "py-5 md:py-7"
        }`}
      >
        <a
          href="#top"
          className={`flex items-center gap-3 rounded-full pr-4 transition-all duration-700 ${scrolled ? "glass" : ""}`}
          aria-label={`${SITE.name} — back to top`}
        >
          <img src={SITE.icon} alt="" width="40" height="40" className="h-10 w-10 rounded-full object-cover" />
          <span className="font-display text-lg uppercase tracking-wide">
            FC<span className="text-volt">Ride</span>Squad
          </span>
        </a>

        <nav aria-label="Primary" className={`hidden items-center gap-1 rounded-full p-1.5 md:flex ${scrolled ? "glass" : ""}`}>
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-bone-dim transition-colors hover:bg-white/5 hover:text-bone"
            >
              {l.label}
            </a>
          ))}
          <a href="#next" className="ml-1 rounded-full bg-volt px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-coal transition-colors hover:bg-bone">
            Ride next
          </a>
        </nav>

        <button
          type="button"
          className="glass grid h-11 w-11 place-items-center rounded-full md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-0 -z-10 bg-coal/80 backdrop-blur-2xl transition-opacity duration-500 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        hidden={!open}
      >
        <nav aria-label="Mobile" className="shell flex h-full flex-col justify-center gap-2">
          {[...LINKS, { href: "#next", label: "Ride next" }].map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-4 border-b border-white/10 py-4 font-display text-5xl uppercase"
            >
              <span className="font-mono text-xs text-volt">0{i + 1}</span>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
