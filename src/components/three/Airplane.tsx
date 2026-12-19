"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C } from "./palette";
import {
  GROUND_Y,
  MODEL_SCALE,
  PROP_R,
  PROP_S,
  THRUST_Y,
  WING,
  buildBlade,
  buildFin,
  buildFuselage,
  buildPant,
  buildSpinner,
  buildStabilizer,
  buildStrut,
  buildWing,
  propDiscTexture,
  wingY,
  z,
} from "./geometry";
import { Cockpit, type GaugeSpec } from "./Cockpit";
import { skinMaterial } from "./livery";
import { FX_LAYER, glowTexture } from "./fx";

/** Height of the model origin above the ground when parked (scene units). */
export const WHEEL_DROP = -GROUND_Y * MODEL_SCALE;

/** Sample points (scene units, plane-local) used to frame the whole aircraft. */
export const PLANE_HULL: [number, number, number][] = [
  [-WING.half, wingY(WING.half), z(1.98)],
  [WING.half, wingY(WING.half), z(1.98)],
  [-WING.half, wingY(WING.half), z(3.05)],
  [WING.half, wingY(WING.half), z(3.05)],
  [0, THRUST_Y, z(-0.46)],
  [0, 1.7, z(8.1)],
  [-1.74, 0.24, z(7.6)],
  [1.74, 0.24, z(7.6)],
  [-1.2, GROUND_Y, z(2.98)],
  [1.2, GROUND_Y, z(2.98)],
  [0, GROUND_Y, z(0.5)],
].map(([x, y, zz]) => [x * MODEL_SCALE, y * MODEL_SCALE, zz * MODEL_SCALE]);

/** Pilot (left seat) eye, scene units in plane-local space. */
export const PILOT_EYE: [number, number, number] = [-0.27 * MODEL_SCALE, 0.44 * MODEL_SCALE, z(2.58) * MODEL_SCALE];

function Beam({ a, b, w, t, color }: { a: THREE.Vector3; b: THREE.Vector3; w: number; t: number; color: string }) {
  const { pos, q, len } = useMemo(() => {
    const d = b.clone().sub(a);
    return {
      pos: a.clone().add(b).multiplyScalar(0.5),
      q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={q}>
      <boxGeometry args={[t, len, w]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.4} />
    </mesh>
  );
}

const V = (x: number, y: number, s: number) => new THREE.Vector3(x, y, z(s));

function Wheel({ at, r, w, pant, pantScale = 1 }: { at: THREE.Vector3; r: number; w: number; pant: THREE.BufferGeometry; pantScale?: number }) {
  return (
    <group position={at}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[r, r, w, 18]} />
        <meshStandardMaterial color={C.rubber} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.05 * pantScale, -0.04]} scale={[0.62 * pantScale, 1.08 * pantScale, 1 * pantScale]} geometry={pant}>
        <meshStandardMaterial color={C.cream} roughness={0.4} metalness={0.15} />
      </mesh>
      {/* orange speed stripe on the fairing */}
      <mesh position={[0, 0.05 * pantScale, -0.04]} scale={[0.63 * pantScale, 0.35 * pantScale, 1.01 * pantScale]} geometry={pant}>
        <meshStandardMaterial color={C.orange} roughness={0.4} metalness={0.15} />
      </mesh>
    </group>
  );
}

function NavLight({ pos, color, size, blink, motion }: { pos: THREE.Vector3; color: string; size: number; blink?: boolean; motion: boolean }) {
  const sprite = useRef<THREE.Sprite>(null);
  const tex = glowTexture();
  useLayoutEffect(() => sprite.current?.layers.set(FX_LAYER), []);
  useFrame(({ clock }) => {
    if (!sprite.current) return;
    const m = sprite.current.material as THREE.SpriteMaterial;
    // the beacon flashes only with animation on; otherwise it stays steadily lit
    if (blink && motion) {
      const ph = (clock.elapsedTime * 1.1) % 1;
      m.opacity = ph < 0.12 ? 1 : ph < 0.3 ? 0.15 : 0.05;
    } else m.opacity = 0.9;
    sprite.current.scale.setScalar(size);
  });
  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <sprite ref={sprite}>
        <spriteMaterial map={tex} color={color} blending={THREE.AdditiveBlending} depthWrite={false} transparent toneMapped={false} />
      </sprite>
    </group>
  );
}

export function Airplane({
  spin,
  night,
  interior,
  gauges,
  motion = true,
}: {
  spin: "fast" | "slow";
  /** Off: the propeller holds still (reduced motion). */
  motion?: boolean;
  night: boolean;
  interior: boolean;
  gauges?: GaugeSpec[];
}) {
  const geo = useMemo(() => {
    // Wings, struts and tail share one material: one merged mesh, one draw call.
    const parts = [buildWing(-1), buildWing(1), buildStrut(-1), buildStrut(1), buildFin(), buildStabilizer(-1), buildStabilizer(1)];
    const painted = mergeGeometries(parts)!;
    parts.forEach((g) => g.dispose());
    return {
      body: buildFuselage(),
      painted,
      blade: buildBlade(),
      spinner: buildSpinner(),
      pant: buildPant(),
    };
  }, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const paint = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.15 }), []);
  const skin = useMemo(() => skinMaterial(), []);
  const bladeMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3, transparent: true }),
    [],
  );
  const discTex = useMemo(() => propDiscTexture(), []);
  useEffect(
    () => () => {
      paint.dispose();
      skin.dispose();
      bladeMat.dispose();
      discTex.dispose();
    },
    [paint, skin, bladeMat, discTex],
  );

  const prop = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Mesh>(null);
  const speed = useRef(spin === "fast" ? 1 : 0);
  useLayoutEffect(() => disc.current?.layers.set(FX_LAYER), []);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.25);
    const goal = spin === "fast" ? 1 : 0;
    speed.current = motion ? THREE.MathUtils.damp(speed.current, goal, 1.5, dt) : goal;
    const s = speed.current;
    if (prop.current && motion) prop.current.rotation.z += dt * (0.5 + s * 30);
    bladeMat.opacity = THREE.MathUtils.lerp(1, 0.22, s);
    bladeMat.depthWrite = s < 0.5;
    if (disc.current) (disc.current.material as THREE.MeshBasicMaterial).opacity = s * (interior ? 0.45 : 1);
  });

  const tipY = wingY(WING.half);
  const glow = night ? 1.3 : 0.32;

  return (
    <group scale={MODEL_SCALE}>
      {/* fuselage + glass */}
      <mesh geometry={geo.body} material={skin} />

      {/* wings, struts, tail */}
      <mesh geometry={geo.painted} material={paint} />

      {/* spinner + propeller */}
      <mesh geometry={geo.spinner} position={[0, THRUST_Y, z(-0.02)]}>
        <meshStandardMaterial color={C.ink} roughness={0.3} metalness={0.4} />
      </mesh>
      <group ref={prop} position={[0, THRUST_Y, z(PROP_S)]}>
        <mesh geometry={geo.blade} material={bladeMat} />
        <mesh geometry={geo.blade} material={bladeMat} rotation-z={Math.PI} />
      </group>
      <mesh ref={disc} position={[0, THRUST_Y, z(PROP_S) - 0.01]} renderOrder={2}>
        <circleGeometry args={[PROP_R, 40]} />
        <meshBasicMaterial map={discTex} transparent depthWrite={false} side={THREE.DoubleSide} opacity={0} />
      </mesh>

      {/* landing gear: spring-steel mains, oleo nose leg, wheel fairings */}
      {([-1, 1] as const).map((sd) => (
        <group key={sd}>
          <Beam a={V(sd * 0.42, -0.5, 3.0)} b={V(sd * 1.17, -1.2, 2.98)} w={0.11} t={0.035} color={C.steel} />
          <Wheel at={V(sd * 1.2, GROUND_Y + 0.2, 2.98)} r={0.2} w={0.12} pant={geo.pant} />
        </group>
      ))}
      <mesh position={[0, -0.72, z(0.6)]} rotation-x={-0.12}>
        <cylinderGeometry args={[0.045, 0.045, 0.5, 10]} />
        <meshStandardMaterial color={C.ink} roughness={0.5} />
      </mesh>
      <mesh position={[0, -1.03, z(0.53)]} rotation-x={-0.12}>
        <cylinderGeometry args={[0.028, 0.028, 0.32, 8]} />
        <meshStandardMaterial color="#C9CED6" roughness={0.2} metalness={0.9} />
      </mesh>
      <Wheel at={V(0, GROUND_Y + 0.18, 0.5)} r={0.18} w={0.1} pant={geo.pant} pantScale={0.88} />

      {/* exhaust, antennas, tie-down details */}
      <mesh position={[0.2, -0.52, z(1.12)]} rotation-x={0.9}>
        <cylinderGeometry args={[0.03, 0.035, 0.22, 8]} />
        <meshStandardMaterial color="#4A4F5A" roughness={0.6} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.64 + 0.2, z(4.05)]} rotation-x={0.35}>
        <cylinderGeometry args={[0.006, 0.01, 0.46, 5]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, -0.5, z(4.3)]} rotation-x={-0.5}>
        <boxGeometry args={[0.02, 0.16, 0.08]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      {/* navigation lights: red left (-x), green right (+x), white tail, red beacon */}
      <NavLight pos={V(-WING.half - 0.02, tipY, 2.2)} color="#FF3B30" size={glow} motion={motion} />
      <NavLight pos={V(WING.half + 0.02, tipY, 2.2)} color="#3BE07A" size={glow} motion={motion} />
      <NavLight pos={V(0, 0.36, 8.08)} color="#FFF6E0" size={glow * 0.8} motion={motion} />
      <NavLight pos={V(0, 1.74, 7.55)} color="#FF2A1A" size={glow * 1.6} blink motion={motion} />

      {interior && <Cockpit gauges={gauges} motion={motion} />}
    </group>
  );
}
