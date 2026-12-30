/**
 * @file pet-geometry.js
 * @description Two-dimensional geometry of a PET ring. The ring has radius 1 and its centre at
 * (0, 0). Two photons leave the annihilation point in opposite directions; the line between the two
 * detectors they reach passes through that point. Pure functions, no browser dependencies.
 */

import { requireFiniteNumber } from './units.js';

function requireInside(point) {
  requireFiniteNumber(point?.x, 'x');
  requireFiniteNumber(point?.y, 'y');
  if (Math.hypot(point.x, point.y) >= 1) throw new RangeError('the point must lie inside the detector ring');
  return point;
}

/**
 * Where the two photons reach the ring.
 * @param {{ x: number, y: number }} source - Annihilation point inside the ring.
 * @param {number} angle - Direction of the first photon in radians.
 * @returns {{ a: { x: number, y: number }, b: { x: number, y: number } }}
 */
export function photonPair(source, angle) {
  const { x, y } = requireInside(source);
  requireFiniteNumber(angle, 'angle');
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  // |s + t u| = 1  →  t² + 2(s·u)t + |s|² − 1 = 0; one root is positive, the other negative.
  const along = x * ux + y * uy;
  const root = Math.sqrt(along * along - (x * x + y * y - 1));
  const at = (t) => Object.freeze({ x: x + t * ux, y: y + t * uy });
  return Object.freeze({ a: at(-along + root), b: at(-along - root) });
}

/** Distance from a point to the line through a and b. */
export function distanceToLine(point, { a, b }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.abs(dy * (point.x - a.x) - dx * (point.y - a.y)) / Math.hypot(dx, dy);
}

/** Distance between two points. */
export const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
