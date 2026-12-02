import { useEffect, useRef, useState } from "react";

/** True when the user asked the OS for reduced motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * Mounts heavy content (e.g. WebGL canvases) only once it nears the viewport,
 * and reports whether it is currently visible so render loops can pause.
 */
export function useNearViewport({ rootMargin = "300px" } = {}) {
  const ref = useRef(null);
  const [state, setState] = useState({ mounted: false, visible: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) =>
        setState((s) => ({
          mounted: s.mounted || entry.isIntersecting,
          visible: entry.isIntersecting,
        })),
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, state];
}

/** True if the device can comfortably render WebGL. */
export function useWebGL() {
  const [ok] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  });
  return ok;
}
