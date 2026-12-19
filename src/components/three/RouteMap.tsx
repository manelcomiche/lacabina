"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { useMapRoutes, type MapRoute } from "@/lib/route-map";
import { C } from "./palette";
import { TOWN, heightAt } from "./World";

const MAP_SCALE = 2;
export const HOME: [number, number, number] = [TOWN[0], 0, TOWN[1]];
const LABEL_Y = 5.4;

// R3F's <Canvas> bridges the React context, so the page language reaches the map.
const T = messages({ ca: { home: "Tu ets aquí" }, en: { home: "You are here" } });

export function arcFor(pos: [number, number, number]) {
  const a = new THREE.Vector3(HOME[0], heightAt(HOME[0], HOME[2]) + 3, HOME[2]);
  const bx = HOME[0] + pos[0] * MAP_SCALE;
  const bz = HOME[2] + pos[2] * MAP_SCALE;
  const b = new THREE.Vector3(bx, heightAt(bx, bz) + 3, bz);
  const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 16, 0));
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

/** World points that must stay on screen in the map view (beacon bases and label anchors). */
export function mapHull(routes: MapRoute[]) {
  const pts: THREE.Vector3[] = [];
  const add = (x: number, z: number) => {
    const y = heightAt(x, z);
    pts.push(new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + LABEL_Y + 1.2, z));
  };
  add(HOME[0], HOME[2]);
  routes.forEach((r) => add(HOME[0] + r.pos[0] * MAP_SCALE, HOME[2] + r.pos[2] * MAP_SCALE));
  return pts;
}

type BeaconSpec = {
  key: string;
  pos: THREE.Vector3;
  color: string;
  head: string;
  label: string;
  onClick?: () => void;
  home?: boolean;
  active?: boolean;
  compact?: boolean;
};

export function RouteMap({
  visible,
  selected,
  onSelect,
  compact,
  motion = true,
}: {
  visible: boolean;
  selected: string | null;
  onSelect?: (id: string) => void;
  compact?: boolean;
  /** Off: the beacon rings hold still (reduced motion). */
  motion?: boolean;
}) {
  // The routes /rutes is listing (any number of them, see lib/route-map.ts).
  const routes = useMapRoutes();
  const t = useT(T);
  const curves = useMemo(
    () =>
      routes.map((r) => {
        const curve = arcFor(r.pos);
        return { r, curve, points: curve.getPoints(48) };
      }),
    [routes],
  );
  const beacons = useMemo<BeaconSpec[]>(() => {
    const home = new THREE.Vector3(HOME[0], heightAt(HOME[0], HOME[2]), HOME[2]);
    return [
      { key: "home", pos: home, color: C.ink, head: C.mustard, label: t.home, home: true, compact },
      ...curves.map(({ r, curve }) => {
        const on = selected === r.id;
        const color = on ? C.orange : C.teal;
        return {
          key: r.id,
          pos: new THREE.Vector3(curve.v2.x, curve.v2.y - 3, curve.v2.z),
          color,
          head: color,
          label: r.name,
          onClick: () => onSelect?.(r.id),
          active: on,
          // Many routes (up to 32): short labels with the full name on hover; the selected one keeps its full label.
          compact: compact || (routes.length > 8 && !on),
        };
      }),
    ];
  }, [curves, selected, onSelect, compact, routes.length, t.home]);
  // drei's <Html> appends each label to `events.connected`, or to the canvas parent until the
  // events are connected. If a label mounts before that, it moves when they connect: drei then
  // unmounts its React root while R3F is rendering (React defers it) and creates a new one on the
  // same element. That race left «Tu ets aquí» empty and threw "removeChild" when leaving /rutes.
  // Mounting the labels only once the events are connected gives them a single, stable target.
  const connected = useThree((s) => !!s.events.connected);
  if (!visible) return null;
  return (
    <group>
      {curves.map(({ r, points }) => {
        const on = selected === r.id;
        return (
          <Line
            key={r.id}
            points={points}
            color={on ? C.orange : C.ink}
            lineWidth={(on ? 4 : 2) * (compact ? 0.75 : 1)}
            dashed={!on}
            dashSize={1.2}
            gapSize={0.8}
          />
        );
      })}
      <Beacons key={beacons.length} beacons={beacons} motion={motion} />
      {connected && beacons.map((b) => (
        <Html key={b.key} position={[b.pos.x, b.pos.y + LABEL_Y, b.pos.z]} center zIndexRange={[20, 0]}>
          <button
            type="button"
            className={`map-label${b.home ? " home" : ""}${b.active ? " active" : ""}`}
            onClick={b.onClick}
            tabIndex={-1}
            style={b.compact ? COMPACT_LABEL : undefined}
            title={b.label}
          >
            {b.label}
          </button>
        </Html>
      ))}
    </group>
  );
}

const COMPACT_LABEL: React.CSSProperties = {
  fontSize: 9,
  padding: "2px 5px",
  maxWidth: 108,
  overflow: "hidden",
  textOverflow: "ellipsis",
  boxShadow: "1.5px 1.5px 0 var(--ink, #1F2A44)",
};

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

/**
 * Every beacon (pillar, lamp and pulse ring) drawn as three instanced meshes: three draw calls
 * whatever the number of routes, instead of three per route.
 */
function Beacons({ beacons, motion }: { beacons: BeaconSpec[]; motion: boolean }) {
  const pillars = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const rings = useRef<THREE.InstancedMesh>(null);
  const res = useMemo(() => {
    const pillar = new THREE.CylinderGeometry(0.35, 0.6, 3.2, 8).translate(0, 1.6, 0);
    const head = new THREE.SphereGeometry(0.7, 12, 8).translate(0, 3.6, 0);
    const ring = new THREE.RingGeometry(1.1, 1.4, 32).rotateX(-Math.PI / 2).translate(0, 0.3, 0);
    const pillarMat = new THREE.MeshStandardMaterial({ flatShading: true });
    // the lamp glows in its own (per-instance) colour
    const headMat = new THREE.MeshStandardMaterial();
    headMat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.6;",
      );
    };
    headMat.customProgramCacheKey = () => "lacabina-beacon-head";
    const ringMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    return { pillar, head, ring, pillarMat, headMat, ringMat };
  }, []);
  useEffect(
    () => () => Object.values(res).forEach((r) => r.dispose()),
    [res],
  );
  useLayoutEffect(() => {
    beacons.forEach((b, i) => {
      _m.makeTranslation(b.pos);
      pillars.current!.setMatrixAt(i, _m);
      heads.current!.setMatrixAt(i, _m);
      rings.current!.setMatrixAt(i, _m);
      pillars.current!.setColorAt(i, _c.set(b.color));
      heads.current!.setColorAt(i, _c.set(b.head));
      rings.current!.setColorAt(i, _c.set(b.color));
    });
    for (const m of [pillars.current!, heads.current!, rings.current!]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    }
  }, [beacons]);
  useFrame(({ clock }) => {
    const r = rings.current;
    if (!r) return;
    // expanding pulse with animation on; a still halo with it off
    const ph = motion ? (clock.elapsedTime * 0.8) % 1 : 0.3;
    const s = 1 + ph * 2.2;
    res.ringMat.opacity = motion ? 1 - ph : 0.55;
    beacons.forEach((b, i) => {
      _m.compose(b.pos, _q, _s.set(s, 1, s));
      r.setMatrixAt(i, _m);
    });
    r.instanceMatrix.needsUpdate = true;
  });
  const n = beacons.length;
  return (
    <group>
      <instancedMesh ref={pillars} args={[res.pillar, res.pillarMat, n]} />
      <instancedMesh ref={heads} args={[res.head, res.headMat, n]} />
      <instancedMesh ref={rings} args={[res.ring, res.ringMat, n]} frustumCulled={false} />
    </group>
  );
}
