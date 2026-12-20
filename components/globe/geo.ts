import { Vector3 } from "three";

const DEG = Math.PI / 180;

/** A point on the unit sphere for a latitude/longitude, in globe space. */
export function latLngToVec3(lat: number, lng: number, radius = 1): Vector3 {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export const MAX_TILT = 0.75;

/**
 * The globe rotation (Euler XYZ: Y applied first, then X) that brings a
 * place to the front, facing a camera on +Z.
 */
export function rotationToFace(lat: number, lng: number) {
  const p = latLngToVec3(lat, lng);
  const y = Math.atan2(-p.x, p.z);
  const zAfterY = -p.x * Math.sin(y) + p.z * Math.cos(y);
  const x = Math.atan2(p.y, zAfterY);
  return { x: Math.max(-MAX_TILT, Math.min(MAX_TILT, x)), y };
}

/** Shortest signed angle from a to b, so the globe never spins the long way. */
export function shortestAngle(a: number, b: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export type GlobePin = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  status: string; // "BEEN" or a Next status
};

export type GlobePoint = { lat: number; lng: number };
