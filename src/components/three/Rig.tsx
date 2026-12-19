"use client";

// The camera rig: lights, the plane and the camera for the current variant (variants.ts), blended
// from the previous one with time-based smoothing, and framed in the part of the canvas the page
// panel leaves free (framing.ts).
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useMapRoutes } from "@/lib/route-map";
import { Airplane, PILOT_EYE, PLANE_HULL } from "./Airplane";
import type { GaugeSpec } from "./Cockpit";
import { ContactShadow } from "./ContactShadow";
import { fitDistance, frameFor } from "./framing";
import { FX_LAYER } from "./fx";
import { Environment, Sun } from "./Lighting";
import { mapView, onMapChange } from "./map-view";
import { HOME, arcFor, mapHull } from "./RouteMap";
import { useMapGestures } from "./useMapGestures";
import { CAM, FLIGHT, LOOKS, PARK, PARKED, type Layout, type Parked, type Variant } from "./variants";

// Pilot's view: eye in plane space, looking forward and slightly down at the panel.
const EYE = new THREE.Vector3(...PILOT_EYE);
const EYE_Q = {
  side: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.11, -0.08, 0, "YXZ")),
  band: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, -0.05, 0, "YXZ")),
};
const FOV = { base: 42, cockpitSide: 58, cockpitBand: 44 };

export function Rig({
  variant,
  route,
  motion,
  layout,
  panelFrac,
  gauges,
}: {
  variant: Variant;
  route: string | null;
  motion: boolean;
  layout: Layout;
  panelFrac: number;
  gauges?: GaugeSpec[];
}) {
  const plane = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const env = useRef(LOOKS[variant].env);
  const { camera, scene, size, invalidate } = useThree();
  const t = useRef(0);
  const look = useRef(new THREE.Vector3(0, 10, 0));
  // The canvas renders on demand. With animation on, <Driver> asks for frames;
  // with it off, the rig keeps asking only until the camera has settled, plus a short tail
  // (seconds, not frames: a slow GPU stops after a few frames instead of two dozen).
  const settle = useRef(0);
  const kick = useRef(() => {
    settle.current = 0.4;
    invalidate();
  });
  // The routes listed on /rutes (lib/route-map.ts): the map re-frames when they change.
  const mapRoutes = useMapRoutes();
  useEffect(() => {
    kick.current();
  }, [variant, route, layout, panelFrac, gauges, motion, size.width, size.height, mapRoutes]);
  useEffect(() => onMapChange(() => kick.current()), []);
  useMapGestures(variant === "map", look, kick.current);

  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      e: new THREE.Euler(0, 0, 0, "YXZ"),
      v: new THREE.Vector3(),
      lookOff: new THREE.Vector3(),
      ahead: new THREE.Vector3(),
      c: new THREE.Color(),
      camTarget: new THREE.Vector3(),
      lookTarget: new THREE.Vector3(),
      back: new THREE.Vector3(),
      hull: PLANE_HULL.map(() => new THREE.Vector3()),
      camLocal: new THREE.Vector3(),
      camLocalQ: new THREE.Quaternion(),
      inCockpit: false,
    }),
    [],
  );
  const arcs = useMemo(() => new Map(mapRoutes.map((r) => [r.id, arcFor(r.pos)])), [mapRoutes]);
  const mapPts = useMemo(() => {
    const pts = mapHull(mapRoutes);
    const box = new THREE.Box3().setFromPoints(pts);
    return { pts, centre: box.getCenter(new THREE.Vector3()) };
  }, [mapRoutes]);

  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(LOOKS[variant].fog, LOOKS[variant].near, LOOKS[variant].far);
    const p = PARK.runway;
    plane.current?.position.set(...p.pos);
    camera.position.set(...p.cam);
    camera.layers.enable(FX_LAYER);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, rawDt) => {
    // Smoothing is time-based so slow (software-rendered) frames still converge.
    // After an idle pause (on-demand rendering) the first delta is long: cap it so nothing jumps.
    const dt = Math.min(rawDt, motion ? 0.5 : 0.1);
    if (motion) t.current += Math.min(rawDt, 0.1);
    const L = LOOKS[variant];
    const p = plane.current!;
    const first = !p.userData.ready;
    // With animation off the camera cuts to each stage instead of gliding (WCAG 2.3.3).
    const k = first || !motion ? 1 : 1 - Math.exp(-dt * 2.2);
    const cam = camera as THREE.PerspectiveCamera;
    const band = layout === "band";
    const cockpit = variant === "cockpit";

    // lights + fog + environment
    const fog = scene.fog as THREE.Fog;
    fog.color.lerp(tmp.c.set(L.fog), k);
    fog.near = THREE.MathUtils.lerp(fog.near, L.near, k);
    fog.far = THREE.MathUtils.lerp(fog.far, L.far, k);
    if (sun.current) {
      sun.current.color.lerp(tmp.c.set(L.sun), k);
      sun.current.intensity = THREE.MathUtils.lerp(sun.current.intensity, L.sunI, k);
    }
    if (hemi.current) {
      hemi.current.color.lerp(tmp.c.set(L.sky), k);
      hemi.current.groundColor.lerp(tmp.c.set(L.ground), k);
      hemi.current.intensity = THREE.MathUtils.lerp(hemi.current.intensity, L.hemiI, k);
    }
    env.current = THREE.MathUtils.lerp(env.current, L.env, k);
    scene.environmentIntensity = env.current;

    // projection: fov / near per variant, framing per layout
    const fovTarget = cockpit ? (band ? FOV.cockpitBand : FOV.cockpitSide) : FOV.base;
    cam.fov = THREE.MathUtils.lerp(cam.fov, fovTarget, first ? 1 : k);
    cam.near = cockpit ? 0.05 : 0.5;
    const fr = frameFor(layout, panelFrac, size.width, size.height);
    const tanH = Math.tan(THREE.MathUtils.degToRad(fovTarget) / 2);
    const tanY = tanH * (fr.effH / size.height);
    const tanX = tanH * (fr.effW / size.height);

    const { camTarget, lookTarget, back } = tmp;
    const fitPlane = (margin: number) => {
      p.updateMatrixWorld();
      tmp.hull.forEach((h, i) => h.set(...PLANE_HULL[i]).applyMatrix4(p.matrixWorld));
      return fitDistance(tmp.hull, lookTarget, back, tanX * margin, tanY * margin);
    };

    if (FLIGHT.includes(variant)) {
      const a = t.current * 0.09 + 0.6;
      const R = 58;
      const alt = variant === "climb" ? 26 : 24;
      tmp.pos.set(Math.cos(a) * R, alt + Math.sin(t.current * 0.7) * 0.6, Math.sin(a) * R);
      const pitch = variant === "climb" ? 0.22 : cockpit ? -0.03 + Math.sin(t.current * 0.7) * 0.02 : Math.sin(t.current * 0.7) * 0.03;
      const roll = cockpit ? -0.14 + Math.sin(t.current * 0.5) * 0.03 : -0.28 + Math.sin(t.current * 0.5) * 0.04;
      tmp.e.set(pitch, Math.PI - a, roll);
      tmp.q.setFromEuler(tmp.e);
      p.position.lerp(tmp.pos, first || variant === p.userData.v ? 1 : k * 0.8);
      p.quaternion.slerp(tmp.q, first || variant === p.userData.v ? 1 : k);
      if (p.position.distanceTo(tmp.pos) < 0.5) p.userData.v = variant;
      p.scale.setScalar(THREE.MathUtils.lerp(p.scale.x, 1, k));

      if (cockpit) {
        // Ride along in plane space so the camera never lags behind the moving aircraft.
        p.updateMatrixWorld();
        if (!tmp.inCockpit) {
          tmp.inCockpit = true;
          tmp.camLocal.copy(camera.position);
          p.worldToLocal(tmp.camLocal);
          tmp.camLocalQ.copy(p.quaternion).invert().multiply(camera.quaternion);
        }
        const kk = first ? 1 : Math.min(1, k * 1.6);
        tmp.camLocal.lerp(EYE, kk);
        tmp.camLocalQ.slerp(band ? EYE_Q.band : EYE_Q.side, kk);
        camera.position.copy(tmp.camLocal);
        p.localToWorld(camera.position);
        camera.quaternion.copy(p.quaternion).multiply(tmp.camLocalQ);
        look.current.set(0, 0, -20).applyQuaternion(camera.quaternion).add(camera.position);
        p.userData.ready = true;
        cam.setViewOffset(size.width, size.height, fr.ox, fr.oy, size.width, size.height);
        keepGoing(tmp.camLocal.distanceToSquared(EYE) > 1e-6 || Math.abs(cam.fov - fovTarget) > 0.01);
        return;
      }

      const c = CAM[variant]!;
      const off = tmp.v.set(...c.off).applyQuaternion(p.quaternion);
      const lookOff = tmp.lookOff.set(...c.look).applyQuaternion(p.quaternion);
      back.copy(off).sub(lookOff).normalize();
      const preset = c.off.reduce((s, x, i) => s + (x - c.look[i]) ** 2, 0) ** 0.5;
      if (band) {
        lookTarget.copy(p.position);
        camTarget.copy(lookTarget).addScaledVector(back, fitPlane(0.78));
      } else if (variant === "horizon") {
        lookTarget.copy(lookOff).add(p.position);
        const wideK = Math.max(1, Math.min(1.8, 0.93 / (fr.effW / fr.effH)));
        camTarget.copy(off).multiplyScalar(wideK).add(p.position);
      } else {
        lookTarget.copy(lookOff).add(p.position);
        camTarget.copy(lookTarget).addScaledVector(back, Math.max(preset, fitPlane(0.9)));
      }
    } else if (variant === "map") {
      p.userData.v = undefined;
      const curve = route ? arcs.get(route) : undefined;
      if (curve) {
        const u = (t.current * 0.12) % 1;
        curve.getPoint(u, tmp.pos);
        curve.getPoint(Math.min(u + 0.01, 1), tmp.ahead);
        p.position.lerp(tmp.pos, u < 0.03 ? 1 : Math.min(1, k * 3));
        p.lookAt(tmp.ahead);
        p.rotateY(Math.PI);
      } else {
        const a = t.current * 0.35;
        tmp.pos.set(HOME[0] + Math.cos(a) * 9, 16, HOME[2] + Math.sin(a) * 9);
        p.position.lerp(tmp.pos, k);
        tmp.e.set(0, Math.PI - a - Math.PI / 2, -0.35);
        p.quaternion.slerp(tmp.q.setFromEuler(tmp.e), k);
      }
      p.scale.setScalar(THREE.MathUtils.lerp(p.scale.x, 0.55, k));
      // Fit every beacon + label in the free area; labels are HTML, so reserve their pixels.
      const labelHalfPx = band ? 58 : 120;
      const mx = Math.max(0.35, 1 - labelHalfPx / (fr.effW / 2) - 0.04);
      back.set(0, 96, 84).normalize();
      lookTarget.copy(mapPts.centre);
      const D = fitDistance(mapPts.pts, lookTarget, back, tanX * mx, tanY * (band ? 0.86 : 0.8));
      lookTarget.x += mapView.x;
      lookTarget.z += mapView.z;
      camTarget.copy(lookTarget).addScaledVector(back, D * mapView.zoom);
    } else {
      p.userData.v = undefined;
      const park = PARK[variant as Parked];
      p.position.lerp(tmp.pos.set(...park.pos), first ? 1 : Math.min(1, k * 1.2));
      p.quaternion.slerp(tmp.q.setFromEuler(tmp.e.set(0, park.rotY, 0)), first ? 1 : Math.min(1, k * 1.2));
      p.scale.setScalar(THREE.MathUtils.lerp(p.scale.x, 1, k));
      back.set(...park.cam).sub(tmp.pos).normalize();
      if (band) {
        lookTarget.copy(p.position);
        camTarget.copy(lookTarget).addScaledVector(back, fitPlane(0.8));
      } else {
        lookTarget.copy(p.position).add(tmp.v.set(0, 0.6, 0));
        const preset = tmp.v.set(...park.cam).sub(tmp.pos).length();
        camTarget.copy(lookTarget).addScaledVector(back, Math.max(preset, fitPlane(0.9)));
      }
    }

    tmp.inCockpit = false;
    camera.position.lerp(camTarget, k);
    look.current.lerp(lookTarget, first ? 1 : Math.min(1, k * 1.5));
    p.userData.ready = true;
    camera.up.set(0, 1, 0);
    camera.lookAt(look.current);
    cam.setViewOffset(size.width, size.height, fr.ox, fr.oy, size.width, size.height);
    keepGoing(
      camera.position.distanceToSquared(camTarget) > 1e-4 ||
        look.current.distanceToSquared(lookTarget) > 1e-4 ||
        p.position.distanceToSquared(tmp.pos) > 1e-4 ||
        Math.abs(cam.fov - fovTarget) > 0.01,
    );

    function keepGoing(moving: boolean) {
      if (motion) return;
      if (moving || settle.current > 0) invalidate();
      settle.current = Math.max(0, settle.current - Math.max(dt, 1 / 60));
    }
  });

  const parked = (PARKED as readonly string[]).includes(variant) ? PARK[variant as Parked] : null;

  return (
    <>
      <Environment intensity={env} />
      <Sun on={variant === "horizon"} motion={motion} />
      <hemisphereLight ref={hemi} args={["#D6E9F0", "#C9B58C", 1.2]} />
      <ambientLight intensity={0.35} />
      <directionalLight ref={sun} position={[60, 80, 30]} intensity={2.4} />
      <group ref={plane}>
        <Airplane
          motion={motion}
          spin={variant === "night" || variant === "hangar" || variant === "runway" ? "slow" : "fast"}
          night={variant === "night"}
          interior={variant === "cockpit"}
          gauges={gauges}
        />
      </group>
      {parked && (
        <ContactShadow
          position={[parked.pos[0], parked.ground + 0.03, parked.pos[2]]}
          scale={10}
          far={1.7}
          blur={1.6}
          opacity={variant === "night" ? 0.5 : 0.7}
          resolution={256}
          color="#0B0F1A"
          watch={plane}
        />
      )}
    </>
  );
}
