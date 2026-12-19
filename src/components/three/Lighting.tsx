"use client";

// The reflections and the sunset sun: the room environment that metal and glass reflect, and the
// low sun sprite of the "horizon" stage. The directional sun and the sky light are in the camera
// rig (Rig.tsx), which blends them per variant.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FX_LAYER, glowTexture } from "./fx";

const UP = new THREE.Vector3(0, 1, 0);

/** Reflections from a neutral room; `intensity` is read once here, then the rig blends it per frame. */
export function Environment({ intensity }: { intensity: React.RefObject<number> }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    scene.environment = rt.texture;
    scene.environmentIntensity = intensity.current ?? 0.4;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
}

const _fwd = new THREE.Vector3();

/** Low sun ahead and to the right of the aircraft, only at sunset ("horizon"). Fades in and out with the stage. */
export function Sun({ on, motion }: { on: boolean; motion: boolean }) {
  const sprite = useRef<THREE.Sprite>(null);
  useLayoutEffect(() => sprite.current?.layers.set(FX_LAYER), []);
  useFrame(({ camera }, rawDt) => {
    const s = sprite.current;
    if (!s) return;
    const m = s.material as THREE.SpriteMaterial;
    m.opacity = motion ? THREE.MathUtils.damp(m.opacity, on ? 0.95 : 0, 2.2, Math.min(rawDt, 0.1)) : on ? 0.95 : 0;
    s.visible = m.opacity > 0.01;
    if (!s.visible) return;
    camera.getWorldDirection(_fwd);
    _fwd.setY(0).normalize().applyAxisAngle(UP, -0.14);
    s.position.copy(camera.position).addScaledVector(_fwd, 200);
    s.position.y = camera.position.y + 3;
  });
  return (
    <sprite ref={sprite} scale={64} renderOrder={-1}>
      <spriteMaterial
        map={glowTexture()}
        color="#FFC98F"
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
        toneMapped={false}
      />
    </sprite>
  );
}
