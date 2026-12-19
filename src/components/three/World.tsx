"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { C } from "./palette";
import { FX_LAYER, glowTexture, mergeParts } from "./fx";

// ---------- landscape ----------
export const AX = -35; // airfield centre
export const AZ = 35;
export const AIR_H = 2;
export const RUNWAY_TOP = 0.12; // runway slab thickness above AIR_H
export const TOWN: [number, number] = [8, -6];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The Llobregat-like river: from the western hills, between town and airfield, to a delta.
const RIVER: [number, number][] = [
  [-150, -78],
  [-118, -62],
  [-96, -40],
  [-74, -24],
  [-52, -12],
  [-30, -1],
  [-10, 9],
  [10, 15],
  [28, 19],
  [44, 26],
  [62, 34],
];
const RIVER_LEN = (() => {
  let L = 0;
  for (let i = 1; i < RIVER.length; i++) L += Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]);
  return L;
})();

/** Distance to the river centreline and normalised position along it (0 = source, 1 = mouth). */
function river(x: number, z: number) {
  let best = Infinity;
  let bestT = 0;
  let acc = 0;
  for (let i = 1; i < RIVER.length; i++) {
    const [ax, az] = RIVER[i - 1];
    const [bx, bz] = RIVER[i];
    const dx = bx - ax;
    const dz = bz - az;
    const l2 = dx * dx + dz * dz;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const d = Math.hypot(x - (ax + dx * u), z - (az + dz * u));
    const seg = Math.sqrt(l2);
    if (d < best) {
      best = d;
      bestT = (acc + seg * u) / RIVER_LEN;
    }
    acc += seg;
  }
  return { d: best, t: bestT };
}

const riverWidth = (t: number) => 2.3 + t * 1.8 + smooth(0.86, 1, t) * 5; // widens into a delta

function baseHeight(x: number, z: number) {
  let h =
    Math.sin(x * 0.05) * Math.cos(z * 0.04) * 4 +
    Math.sin(x * 0.11 + z * 0.07) * 2 +
    Math.cos(z * 0.13 - x * 0.03) * 1.5 +
    3;
  h += (1 - smooth(-110, -55, x)) * 16; // hills to the west
  h -= smooth(28, 62, x) * 11; // coastline to the east
  const d = Math.max(Math.abs(x - AX) / 32, Math.abs(z - AZ) / 13);
  h = THREE.MathUtils.lerp(AIR_H, h, smooth(1, 1.7, d)); // flatten the airfield
  const dt = Math.hypot(x - TOWN[0], z - TOWN[1]) / 16;
  h = THREE.MathUtils.lerp(2.6, h, smooth(0.8, 1.6, dt)); // flatten the town
  return h;
}

export function heightAt(x: number, z: number) {
  const h = baseHeight(x, z);
  const r = river(x, z);
  const w = riverWidth(r.t);
  const bed = Math.max(-0.6, 7 * Math.pow(1 - r.t, 1.6) - 0.6);
  // broad valley so the faceted grid does not saw-tooth along the banks
  const carve = 1 - smooth(w, w + 7, r.d);
  return THREE.MathUtils.lerp(h, Math.min(h, bed), carve);
}

function isRiver(x: number, z: number) {
  const r = river(x, z);
  return r.d < riverWidth(r.t) && r.t > 0.02;
}

function faceColor(x: number, z: number, h: number) {
  if (isRiver(x, z)) return C.river;
  if (h < 0.7) return C.sand;
  if (h > 13) return C.rock;
  if (h > 8) return C.forest;
  const field = (Math.floor(x / 9) + Math.floor(z / 7)) % 3;
  return field === 0 ? C.wheat : field === 1 ? C.meadow : C.pasture;
}

export function Terrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(320, 320, 116, 116);
    g.rotateX(-Math.PI / 2);
    const ng = g.toNonIndexed();
    g.dispose();
    const p = ng.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    const colors = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
      const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      c.set(faceColor(cx, cz, cy));
      for (let k = 0; k < 3; k++) c.toArray(colors, (i + k) * 3);
    }
    ng.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    ng.computeVertexNormals();
    return ng;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.35, 0]}>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial color={C.sea} roughness={0.6} transparent opacity={0.92} envMapIntensity={0.6} />
      </mesh>
    </group>
  );
}

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Trees() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const r = rand(7);
    const out: [number, number, number, number][] = [];
    while (out.length < 320) {
      const x = r() * 260 - 150;
      const z = r() * 260 - 130;
      const h = heightAt(x, z);
      if (h < 3 || h > 14) continue;
      if (Math.abs(x - AX) < 40 && Math.abs(z - AZ) < 18) continue;
      if (Math.hypot(x - TOWN[0], z - TOWN[1]) < 18) continue;
      if (river(x, z).d < 5) continue;
      out.push([x, h, z, 0.7 + r() * 0.8]);
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    spots.forEach(([x, y, z, s], i) => {
      m.compose(new THREE.Vector3(x, y + 1.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]}>
      <coneGeometry args={[0.9, 2.6, 6]} />
      <meshLambertMaterial color={C.pine} flatShading />
    </instancedMesh>
  );
}

export function Town() {
  const walls = useRef<THREE.InstancedMesh>(null);
  const roofs = useRef<THREE.InstancedMesh>(null);
  const houses = useMemo(() => {
    const r = rand(42);
    return Array.from({ length: 90 }, () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 14;
      const x = TOWN[0] + Math.cos(a) * d;
      const z = TOWN[1] + Math.sin(a) * d;
      return { x, z, w: 1.2 + r() * 1.4, h: 1 + r() * (d < 6 ? 4 : 1.6), rot: Math.round(r() * 2) * (Math.PI / 2), tint: r() };
    });
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const wallCols = [C.cream, "#EBDCC0", "#F0E2CF"].map((c) => new THREE.Color(c));
    houses.forEach((h, i) => {
      const y = heightAt(h.x, h.z);
      q.setFromEuler(new THREE.Euler(0, h.rot, 0));
      m.compose(new THREE.Vector3(h.x, y + h.h / 2, h.z), q, new THREE.Vector3(h.w, h.h, h.w));
      walls.current!.setMatrixAt(i, m);
      walls.current!.setColorAt(i, wallCols[Math.floor(h.tint * 3)]);
      q.setFromEuler(new THREE.Euler(0, h.rot + Math.PI / 4, 0));
      m.compose(new THREE.Vector3(h.x, y + h.h + 0.35, h.z), q, new THREE.Vector3(h.w * 0.78, 0.7, h.w * 0.78));
      roofs.current!.setMatrixAt(i, m);
    });
    walls.current!.instanceMatrix.needsUpdate = true;
    roofs.current!.instanceMatrix.needsUpdate = true;
    if (walls.current!.instanceColor) walls.current!.instanceColor.needsUpdate = true;
  }, [houses]);
  return (
    <group>
      <instancedMesh ref={walls} args={[undefined, undefined, houses.length]}>
        <boxGeometry />
        <meshLambertMaterial flatShading />
      </instancedMesh>
      <instancedMesh ref={roofs} args={[undefined, undefined, houses.length]}>
        <coneGeometry args={[1, 1, 4]} />
        <meshLambertMaterial color={C.roof} flatShading />
      </instancedMesh>
    </group>
  );
}

// ---------- airfield ----------
// Airfield-local placement (the group sits at AX, AIR_H, AZ).
const TOWER: [number, number] = [-9, -11];
const HANGAR: [number, number] = [14, -10];

// Runway edge lights every ~4.3 units on both sides, green threshold at the west end, red at the east.
const LIGHTS = (() => {
  const out: { p: [number, number, number]; kind: 0 | 1 | 2 }[] = [];
  for (let i = 0; i <= 12; i++) for (const s of [-1, 1]) out.push({ p: [-26 + i * (52 / 12), 0.06, s * 3.3], kind: 0 });
  for (let i = 0; i < 5; i++) {
    out.push({ p: [-28.4, 0.06, -2 + i], kind: 1 });
    out.push({ p: [28.4, 0.06, -2 + i], kind: 2 });
  }
  return out;
})();
// fixture colours by day (unlit glass) and by night (lamps on): edge, green, red
const LIGHT_DAY = ["#CFC6B0", "#7FA58A", "#B5483A"];
const LIGHT_NIGHT = ["#FFE2A6", "#8DFFC0", "#FF6B57"];

function useAirfieldGeometry() {
  const geo = useMemo(() => {
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const cyl = (rt: number, rb: number, h: number, seg: number, open = false, t0 = 0, tl = Math.PI * 2) =>
      new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, t0, tl);
    const hangarM = new THREE.Matrix4().compose(
      new THREE.Vector3(HANGAR[0], 0, HANGAR[1]),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI),
      new THREE.Vector3(1, 1, 1),
    );
    const [tx, tz] = TOWER;
    // Everything opaque and unlit at night shares one draw call.
    const solid = mergeParts([
      { geo: box(56, RUNWAY_TOP, 6), color: C.asphalt, pos: [0, RUNWAY_TOP / 2, 0] },
      // control tower: shaft, balcony, roof, mast
      { geo: cyl(0.9, 1.2, 8, 10), color: C.cream, pos: [tx, 4, tz] },
      { geo: cyl(1.75, 1.75, 0.14, 12), color: C.creamShade, pos: [tx, 7.93, tz] },
      { geo: new THREE.ConeGeometry(2.1, 0.8, 8), color: C.orange, pos: [tx, 9.6, tz] },
      { geo: cyl(0.04, 0.05, 1.3, 5), color: C.ink, pos: [tx, 10.6, tz] },
      // windsock pole
      { geo: cyl(0.06, 0.06, 4, 6), color: C.ink, pos: [-20, 2, -5] },
    ]);
    const hangarSolid = mergeParts(
      [
        // sliding door: two leaves with seams, and the frame of the clerestory window above it
        { geo: box(5, 3.2, 0.1), color: C.orange, pos: [0, 1.6, -5] },
        ...[-1.25, 0, 1.25].map((x) => ({ geo: box(0.05, 3.1, 0.03), color: C.orangeDeep, pos: [x, 1.6, -5.06] as [number, number, number] })),
        { geo: box(5.1, 0.12, 0.14), color: C.ink, pos: [0, 3.24, -5.02] },
        { geo: box(3.2, 0.46, 0.06), color: C.ink, pos: [0, 3.55, -5.0] },
      ],
      hangarM,
    );
    const twoSided = mergeParts([
      { geo: cyl(4, 4, 10, 16, false, 0, Math.PI), color: C.hangar, rot: [0, Math.PI / 2, Math.PI / 2], parent: hangarM },
      { geo: new THREE.ConeGeometry(0.35, 1.8, 8, 1, true), color: C.orange, pos: [-19.1, 3.8, -5], rot: [0, 0, Math.PI / 2] },
    ]);
    // Lit at night: tower cab glazing and the hangar clerestory.
    const glazing = mergeParts([
      { geo: cyl(1.9, 1.5, 1.4, 8), color: "#2B3A55", pos: [tx, 8.6, tz] },
      { geo: box(3.0, 0.32, 0.04), color: "#2B3A55", pos: [0, 3.55, -5.04], parent: hangarM },
    ]);
    const markings = mergeParts([
      ...Array.from({ length: 12 }, (_, i) => ({ geo: box(2, 0.02, 0.25), color: C.cream, pos: [-24 + i * 4.4, RUNWAY_TOP + 0.01, 0] as [number, number, number] })),
      ...[-1, 1].flatMap((sd) =>
        Array.from({ length: 6 }, (_, i) => ({ geo: box(2.2, 0.02, 0.4), color: C.cream, pos: [sd * 26.4, RUNWAY_TOP + 0.01, -2.2 + i * 0.88] as [number, number, number] })),
      ),
    ]);
    return { solid, hangarSolid, twoSided, glazing, markings };
  }, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  return geo;
}

export function Airfield({ night }: { night: boolean }) {
  const geo = useAirfieldGeometry();
  const fixtures = useRef<THREE.InstancedMesh>(null);
  const halos = useRef<THREE.Points>(null);
  const spill = useRef<THREE.Mesh>(null);
  const haloGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(LIGHTS.flatMap((l) => [l.p[0], l.p[1] + 0.12, l.p[2]]), 3));
    const c = new THREE.Color();
    g.setAttribute("color", new THREE.Float32BufferAttribute(LIGHTS.flatMap((l) => c.set(LIGHT_NIGHT[l.kind]).toArray()), 3));
    return g;
  }, []);
  const fixtureGeo = useMemo(() => new THREE.CylinderGeometry(0.045, 0.06, 0.12, 6), []);
  const spillGeo = useMemo(() => new THREE.PlaneGeometry(9, 7).rotateX(-Math.PI / 2), []);
  useEffect(
    () => () => {
      haloGeo.dispose();
      fixtureGeo.dispose();
      spillGeo.dispose();
    },
    [haloGeo, fixtureGeo, spillGeo],
  );
  useLayoutEffect(() => {
    const f = fixtures.current!;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    LIGHTS.forEach((l, i) => {
      f.setMatrixAt(i, m.makeTranslation(...l.p));
      f.setColorAt(i, c.set((night ? LIGHT_NIGHT : LIGHT_DAY)[l.kind]));
    });
    f.instanceMatrix.needsUpdate = true;
    if (f.instanceColor) f.instanceColor.needsUpdate = true;
    f.computeBoundingSphere();
    // Ground lights and glows never cast a contact shadow.
    f.layers.set(FX_LAYER);
    halos.current?.layers.set(FX_LAYER);
    spill.current?.layers.set(FX_LAYER);
  }, [night]);

  const lamp = night ? C.lamp : "#000000";
  return (
    <group position={[AX, AIR_H, AZ]}>
      <mesh geometry={geo.solid}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
      <mesh geometry={geo.hangarSolid}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
      <mesh geometry={geo.twoSided}>
        <meshLambertMaterial vertexColors flatShading side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.glazing}>
        <meshLambertMaterial vertexColors flatShading emissive={lamp} emissiveIntensity={0.9} />
      </mesh>
      <mesh geometry={geo.markings}>
        <meshLambertMaterial vertexColors emissive={night ? C.cream : "#000000"} emissiveIntensity={0.35} />
      </mesh>
      <instancedMesh ref={fixtures} args={[fixtureGeo, undefined, LIGHTS.length]}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <points ref={halos} geometry={haloGeo} visible={night}>
        <pointsMaterial
          map={glowTexture()}
          size={1.5}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      {/* warm light spilling from the hangar onto the apron */}
      <mesh ref={spill} geometry={spillGeo} position={[HANGAR[0], 0.05, HANGAR[1] + 8]} visible={night} renderOrder={1}>
        <meshBasicMaterial
          map={glowTexture()}
          color={C.lamp}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

const _ray = new THREE.Ray();
const _p = new THREE.Vector3();
const _m4 = new THREE.Matrix4();
const _pm = new THREE.Matrix4();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _q4 = new THREE.Quaternion();

const PUFFS = 5;

/** Drifting clouds: every puff of every cloud is one instance of a single mesh (one draw call). */
export function Clouds({ visible, motion }: { visible: boolean; motion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const clouds = useMemo(() => {
    const r = rand(99);
    return Array.from({ length: 26 }, () => ({
      x: r() * 240 - 120,
      y: 20 + r() * 18,
      z: r() * 240 - 120,
      s: 1.5 + r() * 2.5,
      k: 1,
      puffs: Array.from({ length: PUFFS }, (_, k) => [k * 1.4 - 2.8 + r(), r() * 0.8, r() * 1.4 - 0.7, 1 + r() * 0.9] as const),
    }));
  }, []);
  const { geo, mat } = useMemo(
    () => ({
      geo: new THREE.IcosahedronGeometry(1, 1),
      mat: new THREE.MeshLambertMaterial({ color: C.cloud, emissive: C.cloudGlow, emissiveIntensity: 0.55, flatShading: true }),
    }),
    [],
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useFrame(({ camera }, rawDt) => {
    const m = mesh.current;
    if (!group.current || !m) return;
    const dt = Math.min(rawDt, 0.5);
    camera.getWorldDirection(_ray.direction);
    _ray.origin.copy(camera.position);
    clouds.forEach((c, i) => {
      // drift only with animation on; the fade-out below is framing, not decoration
      if (motion) {
        c.x += dt * 1.2;
        if (c.x > 130) c.x = -130;
      }
      _p.set(c.x, c.y, c.z);
      // shrink clouds that would sit between the camera and the subject (or swallow the camera)
      const along = _v.copy(_p).sub(camera.position).dot(_ray.direction);
      const r = c.s * 4.2;
      const blocks = along > -r && along < 45 && _ray.distanceToPoint(_p) < r + 3;
      c.k = motion ? THREE.MathUtils.damp(c.k, blocks ? 0.001 : 1, 5, dt) : blocks ? 0.001 : 1;
      const s = c.s * (c.k > 0.02 ? c.k : 0);
      _pm.compose(_p, _q4.identity(), _s.setScalar(s));
      c.puffs.forEach(([x, y, z, ps], j) => {
        _m4.makeScale(ps, ps, ps).setPosition(x, y, z).premultiply(_pm);
        m.setMatrixAt(i * PUFFS + j, _m4);
      });
    });
    m.instanceMatrix.needsUpdate = true;
    const target = visible ? 1 : 0.001;
    group.current.scale.y = motion ? THREE.MathUtils.damp(group.current.scale.y, target, 4, dt) : target;
    group.current.visible = group.current.scale.y > 0.01;
  });
  return (
    <group ref={group}>
      {/* instances move every frame: skip the (stale) bounding-sphere cull */}
      <instancedMesh ref={mesh} args={[geo, mat, clouds.length * PUFFS]} frustumCulled={false} />
    </group>
  );
}
