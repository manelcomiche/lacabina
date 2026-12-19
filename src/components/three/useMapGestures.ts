"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { MAP_LIMITS, mapView, zoomMap } from "./map-view";

/**
 * Route map: drag to pan, wheel / pinch to zoom, while `active`. Panning moves `mapView` in the
 * ground plane, scaled so the map follows the pointer at the distance of `look` (the point the
 * camera looks at); `onPan` asks the rig for a new frame. Both must be stable (a ref and a
 * function that never changes): the listeners are bound once per activation.
 */
export function useMapGestures(active: boolean, look: React.RefObject<THREE.Vector3>, onPan: () => void) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    if (!active) return;
    const el = gl.domElement;
    const pts = new Map<number, { x: number; y: number }>();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const pan = (dx: number, dy: number) => {
      const H = el.clientHeight || 1;
      const dist = camera.position.distanceTo(look.current);
      const s = (2 * dist * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov) / 2)) / H;
      right.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
      up.set(0, 1, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
      mapView.x += -right.x * dx * s + up.x * dy * s;
      mapView.z += -right.z * dx * s + up.z * dy * s;
      const len = Math.hypot(mapView.x, mapView.z);
      if (len > MAP_LIMITS.pan) {
        mapView.x *= MAP_LIMITS.pan / len;
        mapView.z *= MAP_LIMITS.pan / len;
      }
      onPan();
    };
    const dist2 = () => {
      const [a, b] = [...pts.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    let pinch = 0;
    const down = (e: PointerEvent) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
      if (pts.size === 2) pinch = dist2();
    };
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const cur = { x: e.clientX, y: e.clientY };
      pts.set(e.pointerId, cur);
      if (pts.size === 2) {
        const d = dist2();
        if (pinch) zoomMap(pinch / d);
        pinch = d;
      } else pan(cur.x - prev.x, cur.y - prev.y);
    };
    const release = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      pinch = 0;
      if (!pts.size) el.style.cursor = "grab";
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomMap(Math.exp(e.deltaY * 0.0012));
    };
    el.style.cursor = "grab";
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.style.cursor = "";
      el.style.touchAction = "";
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", release);
      el.removeEventListener("pointercancel", release);
      el.removeEventListener("wheel", wheel);
    };
  }, [active, gl, camera, look, onPan]);
}
