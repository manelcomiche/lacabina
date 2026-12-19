// Framing maths of the camera rig (Rig.tsx): where the subject goes on screen, and how far the
// camera must stand back for it to fit there.
import * as THREE from "three";
import type { Layout } from "./variants";

const UP = new THREE.Vector3(0, 1, 0);

/**
 * Smallest camera distance along `back` (unit, target → camera) so that every point
 * projects inside a viewport whose half-extents are tanX/tanY (tangent space).
 */
export function fitDistance(points: THREE.Vector3[], target: THREE.Vector3, back: THREE.Vector3, tanX: number, tanY: number) {
  const x = new THREE.Vector3().crossVectors(UP, back).normalize();
  const y = new THREE.Vector3().crossVectors(back, x);
  const d = new THREE.Vector3();
  let D = 0;
  for (const p of points) {
    d.subVectors(p, target);
    const pz = d.dot(back);
    D = Math.max(D, Math.abs(d.dot(x)) / tanX + pz, Math.abs(d.dot(y)) / tanY + pz);
  }
  return D;
}

/** Where the subject goes on screen for each layout. */
export function frameFor(layout: Layout, panelFrac: number, W: number, H: number) {
  if (layout === "band") return { ox: 0, oy: 0, effW: W, effH: H };
  if (W / H > 1.15) return { ox: (-W * panelFrac) / 2, oy: 0, effW: W * (1 - panelFrac), effH: H };
  // narrow "side" (no docked panel possible): keep the subject in the upper part
  return { ox: 0, oy: H * 0.22, effW: W, effH: H * 0.56 };
}
