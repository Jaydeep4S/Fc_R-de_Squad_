# Fc_R-de_Squad_

A documentary-style website about FCRideSquad's bicycle ride to Shirdi, Maharashtra.

Built with React, Tailwind CSS, Three.js / React Three Fiber, GSAP and Lucide React.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview
```

## Live website

For the first deployment, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Then pushing to `main` builds and deploys the site:
<https://jaydeep4s.github.io/Fc_R-de_Squad_/>.

## Adding the squad's real content

**All text and facts live in [`src/data/content.js`](src/data/content.js).**
Nothing on the site is made up. Any value set to `null` shows up as a marked `[placeholder]` until you fill it in.

| What | Where |
| --- | --- |
| Journey stats (distance, days, riders…) | `STATS[].value` |
| Stage titles, places, dates, stories | `TIMELINE[]` |
| Member names, roles, bikes, quotes | `SQUAD[]` (add or remove entries freely) |
| Exact route (towns ridden through) | `ROUTE.waypoints`; until these are added, the map shows a schematic line labelled "Schematic" |

### Photos

Put **real ride photos** in `public/photos/` using these names. Until a file is there, the site shows an "add photo" frame with the expected file path. It never falls back to stock images.

```
public/photos/hero.jpg                 ← hero background (wide, ~2400px)
public/photos/timeline-01.jpg … 05.jpg ← one per timeline stage
public/photos/squad/squad_img.webp     ← full-squad group photo
public/photos/gallery/ride-01.jpeg … 06.jpeg ← member portraits and first gallery photos
public/photos/gallery/Memory-04.jpeg … Memory-10.jpeg
public/photos/gallery/Memory-11.webp, Memory-12.webp ← remaining gallery memories
```

Set each photo's `width` / `height` in `content.js` to its real pixel size. The layout uses them to reserve space, so the page doesn't jump while photos load. For best performance, export photos as JPEG/WebP at most ~2400px wide, at around 80% quality.

## Structure

```
src/
  data/content.js        ← all squad content (edit this)
  components/            ← Photo (lazy + placeholder), Fill, Nav, RouteMap, SectionHeading
  sections/              ← Hero, Journey, Squad, Gallery, Experience, Finale
  three/                 ← procedural 3D road bike, hero stage, interactive 3D route
  hooks/useMotion.js     ← reduced-motion, in-view mounting, WebGL detection
```

## Notes

- The 3D bike is built in code, so there are no model files to download. Both 3D scenes are lazy-loaded, only mount when scrolled near, and stop rendering when off-screen.
- Animations are turned off for visitors whose system is set to reduce motion. If a device has no WebGL, a plain-text fallback replaces the 3D view.
- The logo files in `public/brand/` are the squad's own logo.
