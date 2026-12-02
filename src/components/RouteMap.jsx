import { forwardRef, useMemo } from "react";
import { ROUTE } from "../data/content";

const W = 600;
const H = 720;
const BOUNDS = { latMin: 19.0, latMax: 23.0, lngMin: 72.0, lngMax: 75.6 };

const project = ({ lat, lng }) => [
  ((lng - BOUNDS.lngMin) / (BOUNDS.lngMax - BOUNDS.lngMin)) * W,
  ((BOUNDS.latMax - lat) / (BOUNDS.latMax - BOUNDS.latMin)) * H,
];

/**
 * 2D route map drawn from real city coordinates on a lat/lng graticule.
 * Until the squad adds waypoints in content.js, the line is a labelled schematic.
 */
const RouteMap = forwardRef(function RouteMap(_, pathRef) {
  const { d, a, b, schematic } = useMemo(() => {
    const a = project(ROUTE.start);
    const b = project(ROUTE.end);
    if (ROUTE.waypoints.length) {
      const pts = [ROUTE.start, ...ROUTE.waypoints, ROUTE.end].map(project);
      return { d: `M${pts.map((p) => p.join(",")).join(" L")}`, a, b, schematic: false };
    }
    const cx = (a[0] + b[0]) / 2 - 140;
    const cy = (a[1] + b[1]) / 2 + 10;
    return { d: `M${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}`, a, b, schematic: true };
  }, []);

  const lats = [];
  for (let l = Math.ceil(BOUNDS.latMin) + 1; l <= BOUNDS.latMax; l++) lats.push(l);
  const lngs = [];
  for (let l = Math.ceil(BOUNDS.lngMin); l <= BOUNDS.lngMax; l++) lngs.push(l);

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby="map-title map-desc">
        <title id="map-title">Illustrative route for the squad's ride to Shirdi</title>
        <desc id="map-desc">
          {schematic
            ? "Schematic line between the two cities, plotted on real latitude and longitude. The exact route ridden is still to be added."
            : "Route plotted through the towns the squad rode through."}
        </desc>
        <defs>
          <radialGradient id="map-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF5B1F" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF5B1F" stopOpacity="0" />
          </radialGradient>
          <filter id="line-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* graticule */}
        <g stroke="#F2EFE9" strokeOpacity="0.07" strokeWidth="1">
          {lats.map((l) => {
            const y = project({ lat: l, lng: BOUNDS.lngMin })[1];
            return <line key={`la${l}`} x1="0" x2={W} y1={y} y2={y} />;
          })}
          {lngs.map((l) => {
            const x = project({ lat: BOUNDS.latMin, lng: l })[0];
            return <line key={`ln${l}`} y1="0" y2={H} x1={x} x2={x} />;
          })}
        </g>
        <g fill="#7D7A74" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1">
          {lats.map((l) => (
            <text key={`tla${l}`} x="8" y={project({ lat: l, lng: 0 })[1] - 6}>
              {l}°N
            </text>
          ))}
          {lngs.map((l) => (
            <text key={`tln${l}`} x={project({ lat: 0, lng: l })[0] + 6} y={H - 10}>
              {l}°E
            </text>
          ))}
        </g>

        <circle cx={a[0]} cy={a[1]} r="120" fill="url(#map-glow)" />
        <circle cx={b[0]} cy={b[1]} r="120" fill="url(#map-glow)" />

        {/* route */}
        <path d={d} fill="none" stroke="#F2EFE9" strokeOpacity="0.12" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
        <path ref={pathRef} d={d} fill="none" stroke="#FF5B1F" strokeWidth="4" strokeLinecap="round" filter="url(#line-glow)" />

        {[
          { p: a, c: ROUTE.start, tag: "START", side: 1 },
          { p: b, c: ROUTE.end, tag: "FINISH", side: -1 },
        ].map(({ p, c, tag, side }) => (
          <g key={tag} transform={`translate(${p[0]},${p[1]})`}>
            <circle r="16" fill="#FF5B1F" fillOpacity="0.15" />
            <circle r="7" fill="#FF5B1F" />
            <circle r="3" fill="#0E0E0F" />
            <text x={side * 22} y="-6" textAnchor={side > 0 ? "start" : "end"} fill="#F2EFE9" fontFamily="Anton, sans-serif" fontSize="34" letterSpacing="0.5">
              {c.name.toUpperCase()}
            </text>
            <text x={side * 23} y="14" textAnchor={side > 0 ? "start" : "end"} fill="#FF5B1F" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="2.5">
              {tag} · {c.region.toUpperCase()}
            </text>
          </g>
        ))}
      </svg>
      {schematic && (
        <figcaption className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-bone-mute">
          <span className="placeholder-chip">Schematic</span>
          City positions are real. Add the towns you rode through in <code className="text-bone-dim">ROUTE.waypoints</code> to draw the exact path.
        </figcaption>
      )}
    </figure>
  );
});

export default RouteMap;
