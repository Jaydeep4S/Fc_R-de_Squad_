/**
 * ─────────────────────────────────────────────────────────────
 *  FCRideSquad — SINGLE SOURCE OF TRUTH FOR SITE CONTENT
 * ─────────────────────────────────────────────────────────────
 *  Everything the squad needs to fill in lives in this file.
 *
 *  RULES
 *  • Nothing here is invented. Anything not yet confirmed by the
 *    squad is `null` and renders as a clearly-marked placeholder.
 *  • Photos: drop REAL ride photos into /public/photos/... using the
 *    file names below (or change the paths). Until a file exists,
 *    the site shows a labelled "add photo" frame instead of a fake image.
 *  • Always set width/height to the photo's real pixel size so the
 *    layout doesn't jump while images lazy-load.
 * ─────────────────────────────────────────────────────────────
 */

const publicAsset = (path) => `${import.meta.env.BASE_URL}${path}`;

export const SITE = {
  name: "FCRideSquad",
  tagline: "Ride Together. Ride Strong.", // from the squad's own logo
  homeCity: "Vadodara, Gujarat",
  logo: publicAsset("brand/fcridesquad-logo.jpg"),
  icon: publicAsset("brand/fcridesquad-icon.png"),
};

/** Hero background — a real photograph from the squad's ride to Shirdi. */
export const HERO_PHOTO = {
  src: publicAsset("photos/hero.jpg"),
  alt: "FCRideSquad riders on their way to Shirdi",
  width: 2400,
  height: 1600,
};

/** Full-squad group photo shown above the member cards. */
export const SQUAD_GROUP_PHOTO = {
  src: publicAsset("photos/squad/squad_img.webp"),
  alt: "The full FCRideSquad together",
  width: 1536,
  height: 1152,
};

/**
 * Route endpoints. Coordinates are the public city-centre coordinates of
 * each city (used only to draw the map) — not the squad's exact start/finish.
 */
export const ROUTE = {
  start: { name: "Vadodara", region: "Gujarat", lat: 22.3072, lng: 73.1812 },
  end: { name: "Shirdi", region: "Maharashtra", lat: 19.7645, lng: 74.4762 },
  /**
   * Optional: the towns the squad actually rode through, in order.
   * Leave empty until confirmed — the map then draws a schematic arc
   * and labels it as such.
   * Example shape: { name: "Town", lat: 0, lng: 0 }
   */
  waypoints: [],
};

/** Journey statistics — fill `value` once confirmed. `null` => placeholder. */
export const STATS = [
  { key: "distance", label: "Total distance", unit: "km", value: null },
  { key: "days", label: "Days on the road", unit: "days", value: null },
  { key: "riders", label: "Riders in the squad", unit: "riders", value: null },
  { key: "elevation", label: "Elevation gained", unit: "m", value: null },
  { key: "pedalHours", label: "Moving time", unit: "hrs", value: null },
  { key: "states", label: "States & UTs crossed", unit: "regions", value: null },
];

/**
 * Cinematic timeline. Start and finish are known; every stage in between
 * is a placeholder for the squad to write in their own words.
 */
export const TIMELINE = [
  {
    id: "rollout",
    marker: "Start",
    place: "Vadodara",
    title: "The Roll-Out",
    date: null,
    story: null,
    photo: { src: publicAsset("photos/timeline-01.jpg"), alt: "The squad at the ride's starting point", width: 1600, height: 1067 },
  },
  {
    id: "stage-2",
    marker: "Stage 02",
    place: null,
    title: null,
    date: null,
    story: null,
    photo: { src: publicAsset("photos/timeline-02.jpg"), alt: "Stage two of the ride", width: 1600, height: 1067 },
  },
  {
    id: "stage-3",
    marker: "Stage 03",
    place: null,
    title: null,
    date: null,
    story: null,
    photo: { src: publicAsset("photos/timeline-03.jpg"), alt: "Stage three of the ride", width: 1600, height: 1067 },
  },
  {
    id: "stage-4",
    marker: "Stage 04",
    place: null,
    title: null,
    date: null,
    story: null,
    photo: { src: publicAsset("photos/timeline-04.jpg"), alt: "Stage four of the ride", width: 1600, height: 1067 },
  },
  {
    id: "arrival",
    marker: "Finish",
    place: "Shirdi",
    title: "Arrival",
    date: null,
    story: null,
    photo: { src: publicAsset("photos/timeline-05.jpg"), alt: "The squad arriving in Shirdi", width: 1600, height: 1067 },
  },
];

const FIRST_RIDE_PHOTO = {
  src: publicAsset("photos/gallery/ride-01.jpeg"),
  alt: "FCRideSquad rider portrait",
  width: 3072,
  height: 4096,
};

const SECOND_RIDE_PHOTO = {
  src: publicAsset("photos/gallery/ride-02.jpeg"),
  alt: "FCRideSquad rider portrait",
  width: 1080,
  height: 1440,
};

const THIRD_RIDE_PHOTO = {
  src: publicAsset("photos/gallery/ride-03.jpeg"),
  alt: "FCRideSquad rider portrait",
  width: 960,
  height: 1280,
};

const FOURTH_RIDE_PHOTO = {
  src: publicAsset("photos/gallery/ride-04.jpeg"),
  alt: "FCRideSquad rider portrait",
  width: 960,
  height: 1280,
};

const FIFTH_RIDE_PHOTO = {
  src: publicAsset("photos/gallery/ride-05.jpeg"),
  alt: "FCRideSquad rider portrait",
  width: 1080,
  height: 1440,
};

const SIXTH_RIDE_PHOTO = {
  src: publicAsset("photos/gallery/ride-06.jpeg"),
  alt: "FCRideSquad rider portrait",
  width: 1080,
  height: 1440,
};

const RIDER_PHOTOS = [
  SECOND_RIDE_PHOTO,
  FIRST_RIDE_PHOTO,
  THIRD_RIDE_PHOTO,
  FOURTH_RIDE_PHOTO,
  FIFTH_RIDE_PHOTO,
  SIXTH_RIDE_PHOTO,
];

const GALLERY_PHOTOS = [
  FIRST_RIDE_PHOTO,
  SECOND_RIDE_PHOTO,
  THIRD_RIDE_PHOTO,
];

const MEMORY_PHOTOS = [
  { src: publicAsset("photos/gallery/Memory-04.jpeg"), alt: "FCRideSquad ride memory 04", width: 960, height: 1280 },
  { src: publicAsset("photos/gallery/Memory-05.jpeg"), alt: "FCRideSquad ride memory 05", width: 960, height: 1280 },
  { src: publicAsset("photos/gallery/Memory-06.jpeg"), alt: "FCRideSquad ride memory 06", width: 1280, height: 960 },
  { src: publicAsset("photos/gallery/Memory-07.jpeg"), alt: "FCRideSquad ride memory 07", width: 960, height: 1280 },
  { src: publicAsset("photos/gallery/Memory-08.jpeg"), alt: "FCRideSquad ride memory 08", width: 960, height: 1280 },
  { src: publicAsset("photos/gallery/Memory-09.jpeg"), alt: "FCRideSquad ride memory 09", width: 960, height: 1280 },
  { src: publicAsset("photos/gallery/Memory-10.jpeg"), alt: "FCRideSquad ride memory 10", width: 3072, height: 4096 },
  { src: publicAsset("photos/gallery/Memory-11.webp"), alt: "FCRideSquad ride memory 11", width: 1152, height: 1536 },
  { src: publicAsset("photos/gallery/Memory-12.webp"), alt: "FCRideSquad ride memory 12", width: 1536, height: 1152 },
];

/**
 * Squad roster. Replace each entry with a real member.
 * Add or remove entries freely — the grid adapts.
 */
export const SQUAD = Array.from({ length: 6 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    id: `rider-${n}`,
    number: n,
    name: i === 0
      ? "Bharat"
      : i === 1
        ? "Gaurav Solanki"
        : i === 2
          ? "Jaydeep Solanki"
          : i === 3
            ? "Minesh"
            : i === 4
              ? "Bhavya"
              : i === 5
                ? "Sujal"
                : null, // "Full name"
    role: null, // e.g. "Ride captain", "Navigator", "Sweep"
    bike: null, // e.g. make & model
    quote: i === 1
      ? "Had a nice experience and great fun with all."
      : i === 2
        ? "Had such a nice experience."
        : i === 3
          ? "Had a nice experience."
          : i === 4
            ? "Enjoyed a Lot."
            : i === 5
              ? "Had a Great experience."
              : i === 6
                ? "Had a great fun."
                : null, // a line in their own words
    photo: RIDER_PHOTOS[i] ?? { src: publicAsset(`photos/squad/rider-${n}.jpg`), alt: `Portrait of squad rider ${n}`, width: 1200, height: 1500 },
  };
});

/**
 * Gallery — Pinterest-style masonry. Mix portrait & landscape freely;
 * width/height drive the tile's aspect ratio.
 */
export const GALLERY = [...GALLERY_PHOTOS, ...MEMORY_PHOTOS].map((photo, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    id: `frame-${n}`,
    src: photo.src,
    alt: photo.alt,
    caption: null, // e.g. "Sunrise roll-out, Day 1"
    width: photo.width,
    height: photo.height,
  };
});
