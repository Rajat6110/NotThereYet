/**
 * Builds public/globe-land.bin — the dot-matrix continents drawn by the 3D
 * globe. Points are spread evenly over the sphere (Fibonacci lattice) and
 * kept only where they fall on land (Natural Earth 110m via world-atlas).
 *
 * Format: little-endian Int16 pairs [lat*100, lng*100]. Run with:
 *   node scripts/generate-globe-dots.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/land-110m.json"), "utf8"));
const land = feature(topo, topo.objects.land);

const SAMPLES = 16000;
const golden = Math.PI * (3 - Math.sqrt(5));
const out = [];
for (let i = 0; i < SAMPLES; i++) {
  const y = 1 - (i / (SAMPLES - 1)) * 2;
  const theta = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  let lng = ((theta * 180) / Math.PI) % 360;
  if (lng > 180) lng -= 360;
  if (lat < -60) continue; // Antarctica reads as noise at this density
  if (geoContains(land, [lng, lat])) out.push(Math.round(lat * 100), Math.round(lng * 100));
}
const buf = Buffer.alloc(out.length * 2);
out.forEach((v, i) => buf.writeInt16LE(v, i * 2));
writeFileSync(new URL("../public/globe-land.bin", import.meta.url), buf);
console.log(`globe-land.bin: ${out.length / 2} land dots, ${buf.length} bytes`);
