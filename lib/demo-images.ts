/**
 * Demo photography — every URL below was verified live against
 * images.unsplash.com (HTTP 200, image/jpeg) before shipping.
 * No invented URLs, no placeholders. Licensed via the Unsplash licence.
 *
 * These live on the host's CDN so `next/image` sizes them responsively.
 * The owner's own uploads go to Supabase Storage instead (`media` bucket).
 */

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const DEMO_IMAGES = {
  // Kyoto — wet alleys, torii, lantern streets
  kyotoTorii: u("1545569341-9eb8b30979d9"),
  kyotoStreet: u("1528360983277-13d401cdc186"),
  // Iceland — black sand, waterfalls, wide pale light
  blackSand: u("1504151932400-72d4384f04b3"),
  icelandFalls: u("1476514525535-07fb3b4ae5f1"),
  // Highland & alpine roads
  highlandRoad: u("1464822759023-fed622ff2c3b"),
  mountainRidge: u("1469474968028-56623f02e42e"),
  nightMountains: u("1519681393784-d120267933ba"),
  loneSummit: u("1508672019048-805c876b67e2"),
  quietValley: u("1493246507139-91e8fad9978e"),
  roadAhead: u("1500534314209-a25ddb2bd429"),
  lastLight: u("1500530855697-b586d89ba3ee"),
  paperSky: u("1467269204594-9661b134dd2b"),
  slowTrail: u("1506905925346-21bda4d32df4"),
  fogThin: u("1526392060635-9d6019884377"),
  eveningWalk: u("1533587851505-d119e13fa0d7"),
  trainRide: u("1483347756197-71ef80e95f73"),
} as const;
export type DemoImageKey = keyof typeof DEMO_IMAGES;

/**
 * The nature backdrop set — the site's wallpaper. Every public surface sits on
 * one of these photographs instead of a flat colour. Same rule as above:
 * only IDs already verified live against images.unsplash.com.
 */
export const NATURE = {
  valleyMist: u("1493246507139-91e8fad9978e"), // quiet green valley, soft light
  ridgeLight: u("1469474968028-56623f02e42e"), // sunlit mountain ridge
  nightPeaks: u("1519681393784-d120267933ba"), // snow peaks under a night sky
  openTrail: u("1506905925346-21bda4d32df4"), // trail through high country
  thinFog: u("1526392060635-9d6019884377"), // fog rolling over hills
  lastLight: u("1500530855697-b586d89ba3ee"), // last light over the hills
  roadAhead: u("1500534314209-a25ddb2bd429"), // open road into mountains
  highlandRoad: u("1464822759023-fed622ff2c3b"), // highland road
  loneSummit: u("1508672019048-805c876b67e2"), // lone summit, pale sky
  waterfall: u("1476514525535-07fb3b4ae5f1"), // waterfall, mossy rock
  blackSand: u("1504151932400-72d4384f04b3"), // black sand coastline
  openSky: u("1467269204594-9661b134dd2b"), // wide sky over open land
  eveningWalk: u("1533587851505-d119e13fa0d7"), // evening walk, warm horizon
  trainWindow: u("1483347756197-71ef80e95f73"), // landscape from a train window
} as const;

export type NatureImageKey = keyof typeof NATURE;

/**
 * The front door of the archive — a full-height mountain frame under a night
 * sky, requested at HD (2400px, q85) because it is preloaded as LCP.
 */
export const HERO_IMAGE =
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2400&q=85";