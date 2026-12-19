// Procedural geometry for the LaCabina light aircraft (high-wing, 1960s Cessna feel).
// Model space is in metres: x = right wing, y = up, s = station from the cowling
// front (aft is positive). Final z = s - S0, so the nose points to -z.
import * as THREE from "three";
import { C } from "./palette";

const S0 = 3.3; // station of the model origin (≈ wing centre of lift)
export const MODEL_SCALE = 0.68; // metres -> scene units
export const GROUND_Y = -1.42; // wheel contact, model metres
export const THRUST_Y = -0.06;
export const z = (s: number) => s - S0;

// ---------- small helpers ----------

/** Non-uniform Catmull-Rom (cubic Hermite) through [x, y] control points. */
function spline(pts: [number, number][]) {
  const n = pts.length;
  const m = pts.map((p, i) => {
    if (i === 0) return (pts[1][1] - p[1]) / (pts[1][0] - p[0]);
    if (i === n - 1) return (p[1] - pts[i - 1][1]) / (p[0] - pts[i - 1][0]);
    return (pts[i + 1][1] - pts[i - 1][1]) / (pts[i + 1][0] - pts[i - 1][0]);
  });
  return (x: number) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (x > pts[i + 1][0]) i++;
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = x1 - x0;
    const t = (x - x0) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m[i + 1];
  };
}

const col = new THREE.Color();

/**
 * Turns an indexed geometry into a non-indexed one with smooth normals (computed on
 * the indexed mesh) and one flat colour per triangle, so livery edges stay crisp.
 * Extra per-vertex attributes listed in `carry` are copied along.
 */
function expandWithColors(src: THREE.BufferGeometry, triColors: string[], carry: string[] = []) {
  if (!src.attributes.normal) src.computeVertexNormals();
  const pos = src.attributes.position as THREE.BufferAttribute;
  const nor = src.attributes.normal as THREE.BufferAttribute;
  const extra = carry.map((n) => src.attributes[n] as THREE.BufferAttribute);
  const out = extra.map(() => [] as number[]);
  const idx = src.index!.array;
  const tris = idx.length / 3;
  const P: number[] = [];
  const N: number[] = [];
  const K: number[] = [];
  for (let t = 0; t < tris; t++) {
    col.set(triColors[t]); // Color.set converts sRGB hex to the linear working space
    for (let k = 0; k < 3; k++) {
      const v = idx[t * 3 + k];
      P.push(pos.getX(v), pos.getY(v), pos.getZ(v));
      N.push(nor.getX(v), nor.getY(v), nor.getZ(v));
      K.push(col.r, col.g, col.b);
      extra.forEach((a, e) => {
        for (let c = 0; c < a.itemSize; c++) out[e].push(a.array[v * a.itemSize + c]);
      });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3));
  extra.forEach((a, e) => g.setAttribute(carry[e], new THREE.Float32BufferAttribute(out[e], a.itemSize)));
  g.computeBoundingSphere();
  src.dispose();
  return g;
}

// ---------- fuselage ----------

const TOP = spline([
  [-0.02, 0.22], [0.2, 0.28], [0.7, 0.32], [1.3, 0.34], [1.5, 0.42], [1.75, 0.58], [1.95, 0.665], [2.3, 0.675],
  [3.3, 0.67], [4.2, 0.6], [5.5, 0.47], [6.8, 0.37], [7.75, 0.31], [7.92, 0.3],
]);
const BOT = spline([
  [-0.02, -0.34], [0.2, -0.43], [0.7, -0.51], [1.3, -0.56], [2.0, -0.6], [3.0, -0.58], [4.2, -0.42], [5.5, -0.19],
  [6.8, 0.0], [7.75, 0.12], [7.92, 0.14],
]);
const HW = spline([
  [-0.02, 0.3], [0.2, 0.4], [0.7, 0.47], [1.3, 0.52], [2.0, 0.56], [3.0, 0.56], [4.2, 0.44], [5.5, 0.28],
  [6.8, 0.16], [7.75, 0.09], [7.92, 0.07],
]);
const EXP = spline([[0, 2.2], [1.3, 2.6], [2.0, 2.9], [3.4, 2.9], [5.0, 2.5], [7.9, 2.3]]);

const FUS_S0 = -0.02;
const FUS_S1 = 7.92;

function section(s: number) {
  const top = TOP(s);
  const bot = BOT(s);
  return { top, bot, c: (top + bot) / 2, hh: (top - bot) / 2, w: HW(s), n: EXP(s) };
}

/** Point on the fuselage skin at station s, normalised height v (-1..1) and side (±1). */
function skin(s: number, v: number, side: number, shrink = 1) {
  const { c, hh, w, n } = section(s);
  const ax = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), n)), 1 / n);
  return { x: side * w * ax * shrink, y: c + hh * v * shrink, ax };
}

// livery bands in normalised height (they sweep up along the tail cone)
const NAVY_V: [number, number] = [-0.02, 0.08];
const ORANGE_V: [number, number] = [-0.16, -0.06];
const WIN_BOT = 0.15;
const WIN_TOP = 0.56;

// Window shapes (windshield, door and rear side windows) are evaluated per fragment in
// livery.ts from the per-vertex `liv` attribute built below; WIN_BOT/WIN_TOP are shared.

function outerPaint(s: number, v: number, cap: boolean) {
  if (cap) return s < 1 ? C.panelDark : C.cream; // cowling front = air inlets
  if (s < 0.22) return C.orange;
  if (s > 0.3 && s < 7.75) {
    if (v > NAVY_V[0] && v < NAVY_V[1]) return C.ink;
    if (v > ORANGE_V[0] && v < ORANGE_V[1]) return C.orange;
  }
  if (v < -0.82 && s > 0.3) return C.creamShade; // belly
  return C.cream;
}

function innerPaint(s: number, v: number) {
  if (v > 0.8) return C.headliner;
  if (v < -0.5) return C.carpet;
  if (v < -0.05 && v > -0.12) return C.interiorDark; // arm rest line
  return C.interior;
}

/** Ring parametrisation: list of [v, side] going bottom → right → top → left → bottom. */
function ring(half: number) {
  const keys = [NAVY_V[0], NAVY_V[1], ORANGE_V[0], ORANGE_V[1], WIN_BOT, WIN_TOP - 0.02, -0.82, 0.8, -0.5];
  const vals: number[] = [];
  for (let i = 1; i < half; i++) {
    const v = -Math.cos((i / half) * Math.PI);
    if (keys.some((k) => Math.abs(k - v) < 0.022)) continue;
    vals.push(v);
  }
  vals.push(...keys);
  vals.sort((a, b) => a - b);
  const out: [number, number][] = [[-1, 0]];
  vals.forEach((v) => out.push([v, 1]));
  out.push([1, 0]);
  for (let i = vals.length - 1; i >= 0; i--) out.push([vals[i], -1]);
  out.push([-1, 0]);
  return out;
}

function stations(from: number, to: number, step: number, extra: number[]) {
  const s: number[] = [];
  for (let x = from; x <= to + 1e-6; x += step) s.push(x);
  extra.filter((e) => e > from && e < to).forEach((e) => s.push(e));
  s.sort((a, b) => a - b);
  return s.filter((x, i) => i === 0 || x - s[i - 1] > 0.012);
}

const KEY_S = [0.22, 0.3, 1.4, 1.62, 1.97, 3.0, 3.09, 3.86, 3.6, 2.2, 2.6, 7.75];

/**
 * Fuselage skin from a LatheGeometry: the lathe gives the topology (profile stations ×
 * ring), then every vertex is moved onto a superellipse section whose width, top and
 * bottom lines follow Catmull-Rom profiles (tail boom rises, top line stays straight).
 */
function buildShell(opts: { from: number; to: number; shrink: number; inner: boolean }) {
  const { from, to, shrink, inner } = opts;
  const st = stations(from, to, inner ? 0.09 : 0.08, KEY_S);
  // profile: cap centre, cap rim, side rim, ...stations..., side rim, cap rim, cap centre
  const prof: { s: number; r: number; cap: boolean }[] = [
    { s: st[0], r: 0, cap: true },
    { s: st[0], r: 1, cap: true },
    ...st.map((s) => ({ s, r: 1, cap: false })),
    { s: st[st.length - 1], r: 1, cap: true },
    { s: st[st.length - 1], r: 0, cap: true },
  ];
  const R = ring(inner ? 18 : 24);
  const segments = R.length - 1;
  const lathe = new THREE.LatheGeometry(
    prof.map((p, i) => new THREE.Vector2(p.r, i)),
    segments,
  );
  const P = prof.length;
  const pos = lathe.attributes.position as THREE.BufferAttribute;
  const meta: { s: number; v: number }[] = [];
  // livery coordinates per vertex, interpolated in the fragment shader for crisp windows
  const liv = new Float32Array(pos.count * 4);
  for (let i = 0; i <= segments; i++) {
    const [v, side] = R[i];
    for (let j = 0; j < P; j++) {
      const p = prof[j];
      const k = skin(p.s, v, side, shrink);
      const sec = section(p.s);
      const x = k.x * p.r;
      const y = p.r === 0 ? sec.c : k.y;
      const n = i * P + j;
      pos.setXYZ(n, x, y, z(p.s));
      meta.push({ s: p.s, v });
      // s, outer-skin height, lateral fraction, local window-top limit (cap faces never glaze)
      liv.set([p.s, sec.c + sec.hh * v, p.cap ? 0.99 : k.ax, p.cap ? -9 : Math.min(WIN_TOP, sec.top - 0.075)], n * 4);
    }
  }
  lathe.deleteAttribute("uv");
  lathe.deleteAttribute("normal");
  lathe.setAttribute("liv", new THREE.BufferAttribute(liv, 4));
  const triColors: string[] = [];
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < P - 1; j++) {
      const q = [meta[i * P + j], meta[(i + 1) * P + j], meta[(i + 1) * P + j + 1], meta[i * P + j + 1]];
      const s = q.reduce((a, m) => a + m.s, 0) / 4;
      const v = q.reduce((a, m) => a + m.v, 0) / 4;
      const cap = prof[j].cap && prof[j + 1].cap;
      const paint = inner ? (cap ? C.interiorDark : innerPaint(s, v)) : outerPaint(s, v, cap);
      triColors.push(paint, paint);
    }
  }
  lathe.computeVertexNormals();
  // first and last rings are the same belly line: average their normals to hide the seam
  const nor = lathe.attributes.normal as THREE.BufferAttribute;
  const nv = new THREE.Vector3();
  for (let j = 0; j < P; j++) {
    const a = j;
    const b = segments * P + j;
    nv.set(nor.getX(a) + nor.getX(b), nor.getY(a) + nor.getY(b), nor.getZ(a) + nor.getZ(b)).normalize();
    nor.setXYZ(a, nv.x, nv.y, nv.z);
    nor.setXYZ(b, nv.x, nv.y, nv.z);
  }
  return expandWithColors(lathe, triColors, ["liv"]);
}

/** Outer skin with livery colours; windows are painted by the livery shader (see livery.ts). */
export function buildFuselage() {
  return buildShell({ from: FUS_S0, to: FUS_S1, shrink: 1, inner: false });
}

/** Cabin lining (render with side = BackSide): same lathe, slightly smaller; windows are cut in the shader. */
export function buildCabinLining() {
  return buildShell({ from: 1.3, to: 4.4, shrink: 0.945, inner: true });
}

// ---------- lofted airfoil surfaces (wings, tail, struts, prop blades) ----------

/** NACA 4-digit section as a closed loop TE(upper) → LE → TE(lower). */
function naca(m: number, p: number, t: number, n = 14, extra: number[] = []) {
  const xs: number[] = [];
  for (let i = 0; i <= n; i++) xs.push((1 - Math.cos((i / n) * Math.PI)) / 2);
  extra.forEach((e) => xs.push(e));
  xs.sort((a, b) => a - b);
  const up: [number, number][] = [];
  const lo: [number, number][] = [];
  for (const x of xs) {
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    let yc = 0;
    let dy = 0;
    if (m > 0) {
      if (x < p) {
        yc = (m / (p * p)) * (2 * p * x - x * x);
        dy = ((2 * m) / (p * p)) * (p - x);
      } else {
        yc = (m / ((1 - p) ** 2)) * (1 - 2 * p + 2 * p * x - x * x);
        dy = ((2 * m) / ((1 - p) ** 2)) * (p - x);
      }
    }
    const th = Math.atan(dy);
    up.push([x - yt * Math.sin(th), yc + yt * Math.cos(th)]);
    lo.push([x + yt * Math.sin(th), yc - yt * Math.cos(th)]);
  }
  const loop: { x: number; y: number; upper: boolean }[] = [];
  for (let i = up.length - 1; i >= 0; i--) loop.push({ x: up[i][0], y: up[i][1], upper: true });
  for (let i = 1; i < lo.length; i++) loop.push({ x: lo[i][0], y: lo[i][1], upper: false });
  // close the trailing edge: last lower point coincides with the first upper point
  loop.pop();
  return loop;
}
type Foil = ReturnType<typeof naca>;

type Section = {
  le: THREE.Vector3;
  chordDir: THREE.Vector3;
  thickDir: THREE.Vector3;
  chord: number;
  thick?: number;
};

/**
 * Lofts a closed airfoil loop through the given sections. paint(spanIndex, chordX, upper)
 * returns the colour of each quad; tips get flat caps with their own vertices.
 */
function loft(
  secs: Section[],
  foil: Foil,
  paint: (span: number, x: number, upper: boolean) => string,
  caps: { start?: boolean; end?: boolean } = { start: true, end: true },
) {
  const F = foil.length;
  const P: number[] = [];
  const pt = (sec: Section, f: Foil[number]) =>
    sec.le
      .clone()
      .addScaledVector(sec.chordDir, f.x * sec.chord)
      .addScaledVector(sec.thickDir, f.y * sec.chord * (sec.thick ?? 1));
  secs.forEach((sec) => foil.forEach((f) => P.push(...pt(sec, f).toArray())));
  const idx: number[] = [];
  const colors: string[] = [];
  for (let i = 0; i < secs.length - 1; i++) {
    for (let j = 0; j < F; j++) {
      const j2 = (j + 1) % F;
      const a = i * F + j;
      const b = (i + 1) * F + j;
      const c2 = (i + 1) * F + j2;
      const d = i * F + j2;
      idx.push(a, b, d, c2, d, b);
      const fx = (foil[j].x + foil[j2].x) / 2;
      const c = paint(i + 0.5, fx, foil[j].upper && foil[j2].upper);
      colors.push(c, c);
    }
  }
  const addCap = (i: number, flip: boolean) => {
    const base = P.length / 3;
    const centre = new THREE.Vector3();
    foil.forEach((f) => centre.add(pt(secs[i], f)));
    centre.divideScalar(F);
    foil.forEach((f) => P.push(...pt(secs[i], f).toArray()));
    P.push(...centre.toArray());
    for (let j = 0; j < F; j++) {
      const j2 = (j + 1) % F;
      if (flip) idx.push(base + j, base + j2, base + F);
      else idx.push(base + j2, base + j, base + F);
      const c = paint(i, 0.5, true);
      colors.push(c);
    }
  };
  if (caps.start) addCap(0, true);
  if (caps.end) addCap(secs.length - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(idx);
  return expandWithColors(g, colors);
}

const V = (x: number, y: number, s: number) => new THREE.Vector3(x, y, z(s));
const AFT = new THREE.Vector3(0, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);

// ---------- wings ----------
export const WING = { le: 1.88, chord: 1.62, y: 0.715, dihedral: 0.03, half: 5.45 };
const FLAP: [number, number] = [0.62, 3.35];
const AILERON: [number, number] = [3.45, 5.05];

export function wingY(x: number) {
  return WING.y + Math.abs(x) * WING.dihedral;
}

/** Leading edge station and chord at span position |x|. */
function wingChord(ax: number) {
  if (ax <= 2.5) return { le: WING.le, chord: WING.chord };
  const t = Math.min(1, (ax - 2.5) / (WING.half - 2.5));
  return { le: WING.le + t * 0.1, chord: WING.chord + t * (1.07 - WING.chord) };
}

export function buildWing(side: 1 | -1) {
  const foil = naca(0.02, 0.4, 0.12, 14, [0.74, 0.765]);
  const xs = [0, 0.55, FLAP[0], 1.6, 2.5, FLAP[1], AILERON[0], 4.3, AILERON[1], 5.08, 5.3, WING.half];
  const secs: Section[] = xs.map((ax) => {
    const { le, chord } = wingChord(ax);
    return {
      le: V(side * ax, wingY(ax), le),
      chordDir: AFT,
      thickDir: UP,
      chord,
      thick: ax > 5.3 ? 0.8 : 1,
    };
  });
  const paint = (span: number, x: number) => {
    const ax = xs[Math.min(xs.length - 1, Math.floor(span))] + 0.01;
    if (ax > 5.08) return C.orange;
    const hinge = x > 0.74 && x < 0.765;
    const flap = ax > FLAP[0] && ax < FLAP[1];
    const ail = ax > AILERON[0] && ax < AILERON[1];
    if ((flap || ail) && hinge) return "#A99A7E";
    if (flap && x > 0.74) return C.creamShade;
    if (ail && x > 0.74) return "#D9C9AA";
    return C.cream;
  };
  return loft(secs, foil, paint, { start: false, end: true });
}

/** Lift strut from the lower fuselage to the wing underside. */
export function buildStrut(side: 1 | -1) {
  const foil = naca(0, 0, 0.32, 6);
  const a = V(side * 0.5, -0.36, 2.42);
  const bx = 2.65;
  const b = V(side * bx, wingY(bx) - 0.06, 2.12);
  const dir = b.clone().sub(a).normalize();
  const thickDir = new THREE.Vector3().crossVectors(dir, AFT).normalize();
  const chord = 0.13;
  const mk = (p: THREE.Vector3): Section => ({ le: p.clone().addScaledVector(AFT, -chord / 2), chordDir: AFT, thickDir, chord });
  return loft([mk(a), mk(b)], foil, () => C.cream);
}

// ---------- tail ----------
export function buildFin() {
  const foil = naca(0, 0, 0.1, 10, [0.6, 0.63]);
  const rows: [number, number, number][] = [
    // y, LE station, chord
    [0.24, 6.0, 1.95],
    [0.42, 6.45, 1.55],
    [0.72, 6.82, 1.22],
    [0.92, 6.94, 1.122],
    [1.06, 7.024, 1.054],
    [1.62, 7.36, 0.78],
    [1.68, 7.44, 0.66],
  ];
  const secs: Section[] = rows.map(([y, le, chord]) => ({
    le: V(0, y, le),
    chordDir: AFT,
    thickDir: new THREE.Vector3(1, 0, 0),
    chord,
  }));
  return loft(secs, foil, (span, x) => {
    if (x > 0.6 && x < 0.63) return C.orangeDeep; // rudder hinge line
    if (span > 3 && span < 4) return C.ink; // navy band
    return C.orange;
  });
}

export function buildStabilizer(side: 1 | -1) {
  const foil = naca(0, 0, 0.1, 10, [0.58, 0.61]);
  const y = 0.24;
  const rows: [number, number, number][] = [
    [0, 6.55, 1.25],
    [0.3, 6.55, 1.25],
    [1.2, 6.68, 1.02],
    [1.62, 6.82, 0.82],
    [1.74, 6.92, 0.66],
  ];
  const secs: Section[] = rows.map(([ax, le, chord]) => ({
    le: V(side * ax, y, le),
    chordDir: AFT,
    thickDir: UP,
    chord,
  }));
  return loft(
    secs,
    foil,
    (span, x) => {
      if (span > 3) return C.orange;
      if (x > 0.58 && x < 0.61) return "#A99A7E";
      if (x > 0.6 && span > 0.9) return C.creamShade;
      return C.cream;
    },
    { start: false, end: true },
  );
}

// ---------- propeller ----------
export const PROP_S = -0.14;
export const PROP_R = 0.95;

export function buildBlade() {
  const foil = naca(0.04, 0.4, 0.1, 8);
  const rows: [number, number, number][] = [
    // r, chord, pitch angle (deg)
    [0.1, 0.07, 52],
    [0.2, 0.12, 40],
    [0.45, 0.15, 26],
    [0.7, 0.14, 19],
    [0.86, 0.11, 15],
    [0.93, 0.075, 13],
    [0.955, 0.03, 12],
  ];
  const secs: Section[] = rows.map(([r, chord, deg]) => {
    const b = THREE.MathUtils.degToRad(deg);
    const chordDir = new THREE.Vector3(Math.cos(b), 0, Math.sin(b));
    const thickDir = new THREE.Vector3(-Math.sin(b), 0, Math.cos(b));
    return { le: new THREE.Vector3(0, r, 0).addScaledVector(chordDir, -0.35 * chord), chordDir, thickDir, chord };
  });
  return loft(secs, foil, (span) => (span > 4 ? C.mustard : C.propDark));
}

// ---------- lathe parts ----------
function latheAlongZ(profile: [number, number][], segments: number) {
  // profile: [radius, distance forward from base]; returns geometry pointing to -z
  const g = new THREE.LatheGeometry(
    profile.map(([r, d]) => new THREE.Vector2(r, d)),
    segments,
  );
  g.rotateX(-Math.PI / 2);
  return g;
}

export function buildSpinner() {
  const pts: [number, number][] = [];
  const L = 0.44;
  pts.push([0, 0]);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = 0.22 * Math.pow(1 - Math.pow(t, 1.7), 0.6);
    pts.push([Math.max(r, 0.0001), t * L]);
  }
  return latheAlongZ(pts, 28);
}

export function buildPant() {
  // teardrop wheel fairing, nose at -z
  const pts: [number, number][] = [];
  for (let i = 0; i <= 11; i++) {
    const t = i / 11; // 0 = tail, 1 = nose
    const d = -0.5 + t * 0.85;
    const r = 0.2 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.75);
    pts.push([Math.max(r, 0.0005), d]);
  }
  return latheAlongZ(pts, 14);
}

// ---------- textures ----------
export function radialTexture(stops: [number, string][], size = 64) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, s]) => gr.addColorStop(o, s));
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function propDiscTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const h = size / 2;
  const gr = g.createRadialGradient(h, h, 0, h, h, h);
  gr.addColorStop(0, "rgba(40,44,54,0)");
  gr.addColorStop(0.18, "rgba(40,44,54,0.10)");
  gr.addColorStop(0.6, "rgba(40,44,54,0.16)");
  gr.addColorStop(0.86, "rgba(40,44,54,0.10)");
  gr.addColorStop(0.88, "rgba(217,164,60,0.28)");
  gr.addColorStop(0.97, "rgba(217,164,60,0.18)");
  gr.addColorStop(1, "rgba(217,164,60,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
