// Small shared helpers for the 3D scene: the effects layer, one cached glow texture and
// a vertex-colour merge so static props cost one draw call per material instead of one per part.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { radialTexture } from "./geometry";

/** Layer for glow sprites / prop disc / ground lights: rendered by the main camera, ignored by ContactShadow. */
export const FX_LAYER = 1;

// One soft radial glow for every light sprite. A CanvasTexture can be re-uploaded by a new
// renderer after the canvas is remounted, so caching it for the page's lifetime is safe.
let glow: THREE.Texture | null = null;
export function glowTexture() {
  glow ??= radialTexture([
    [0, "rgba(255,255,255,1)"],
    [0.18, "rgba(255,255,255,0.85)"],
    [0.45, "rgba(255,255,255,0.18)"],
    [1, "rgba(255,255,255,0)"],
  ]);
  return glow;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _c = new THREE.Color();

type Part = {
  geo: THREE.BufferGeometry;
  color: THREE.ColorRepresentation;
  pos?: [number, number, number];
  rot?: [number, number, number];
  /** Extra transform for this part only (e.g. the matrix of the group it belongs to). */
  parent?: THREE.Matrix4;
};

/**
 * Bakes each part's transform and flat colour into one geometry (vertex colours), then
 * merges them. `parent` is an extra transform applied to every part (a group's matrix).
 * The source geometries are disposed.
 */
export function mergeParts(parts: Part[], parent?: THREE.Matrix4) {
  const geos = parts.map(({ geo, color, pos = [0, 0, 0], rot = [0, 0, 0], parent: own }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    g.deleteAttribute("uv");
    _m.compose(new THREE.Vector3(...pos), _q.setFromEuler(_e.set(...rot)), new THREE.Vector3(1, 1, 1));
    if (own) _m.premultiply(own);
    if (parent) _m.premultiply(parent);
    g.applyMatrix4(_m);
    _c.set(color);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) _c.toArray(col, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  });
  const out = mergeGeometries(geos)!;
  geos.forEach((g) => g.dispose());
  out.computeBoundingSphere();
  return out;
}
