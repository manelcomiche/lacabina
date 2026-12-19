"use client";

// Soft contact shadow under the parked aircraft. Adapted from drei's <ContactShadows>:
// drei renders its blur quad at the world origin, which falls outside the shadow camera
// when the shadow sits far from (0,0,0) (the plane parks some 40 to 60 units away) and wipes the map.
// Here the blur quad follows the shadow camera.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";

export function ContactShadow({
  position,
  scale = 10,
  far = 1.7,
  blur = 1.6,
  opacity = 0.8,
  resolution = 256,
  color = "#000000",
  watch,
}: {
  position: [number, number, number];
  scale?: number;
  far?: number;
  blur?: number;
  opacity?: number;
  resolution?: number;
  color?: string;
  /** Re-render the shadow only when this object moves (the parked plane), not every frame. */
  watch?: React.RefObject<THREE.Object3D | null>;
}) {
  const last = useRef(new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
  const group = useRef<THREE.Group>(null);
  const shadowCam = useRef<THREE.OrthographicCamera>(null);
  const { gl, scene } = useThree();

  const res = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(resolution, resolution);
    const rtBlur = new THREE.WebGLRenderTarget(resolution, resolution);
    rt.texture.generateMipmaps = rtBlur.texture.generateMipmaps = false;
    const plane = new THREE.PlaneGeometry(scale, scale).rotateX(Math.PI / 2);
    const blurPlane = new THREE.Mesh(plane);
    const depth = new THREE.MeshDepthMaterial();
    depth.depthTest = depth.depthWrite = false;
    depth.onBeforeCompile = (sh) => {
      sh.uniforms.ucolor = { value: new THREE.Color(color) };
      sh.fragmentShader = sh.fragmentShader
        .replace("void main() {", "uniform vec3 ucolor;\nvoid main() {")
        .replace("vec4( vec3( 1.0 - fragCoordZ ), opacity );", "vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );");
    };
    const hBlur = new THREE.ShaderMaterial(HorizontalBlurShader);
    const vBlur = new THREE.ShaderMaterial(VerticalBlurShader);
    hBlur.depthTest = vBlur.depthTest = false;
    return { rt, rtBlur, plane, blurPlane, depth, hBlur, vBlur };
  }, [resolution, scale, color]);
  useEffect(
    () => () => {
      res.rt.dispose();
      res.rtBlur.dispose();
      res.plane.dispose();
      res.depth.dispose();
      res.hBlur.dispose();
      res.vBlur.dispose();
    },
    [res],
  );

  const blurPass = (amount: number) => {
    const { blurPlane, hBlur, vBlur, rt, rtBlur } = res;
    const cam = shadowCam.current!;
    // keep the quad inside the shadow camera's box, wherever the shadow is placed
    cam.getWorldPosition(blurPlane.position);
    blurPlane.position.y += far * 0.5;
    blurPlane.updateMatrixWorld();
    blurPlane.material = hBlur;
    hBlur.uniforms.tDiffuse.value = rt.texture;
    hBlur.uniforms.h.value = amount / 256;
    gl.setRenderTarget(rtBlur);
    gl.render(blurPlane, cam);
    blurPlane.material = vBlur;
    vBlur.uniforms.tDiffuse.value = rtBlur.texture;
    vBlur.uniforms.v.value = amount / 256;
    gl.setRenderTarget(rt);
    gl.render(blurPlane, cam);
  };

  useFrame(() => {
    const g = group.current;
    const cam = shadowCam.current;
    if (!g || !cam) return;
    const w = watch?.current;
    if (w) {
      if (w.matrixWorld.equals(last.current)) return;
      last.current.copy(w.matrixWorld);
    }
    const bg = scene.background;
    const ov = scene.overrideMaterial;
    const prevRT = gl.getRenderTarget();
    g.visible = false;
    scene.background = null;
    scene.overrideMaterial = res.depth;
    gl.setRenderTarget(res.rt);
    gl.render(scene, cam);
    scene.overrideMaterial = ov;
    blurPass(blur);
    blurPass(blur * 0.4);
    gl.setRenderTarget(prevRT);
    g.visible = true;
    scene.background = bg;
  });

  return (
    <group ref={group} position={position} rotation-x={Math.PI / 2}>
      <mesh geometry={res.plane} scale={[1, -1, 1]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <meshBasicMaterial transparent map={res.rt.texture} opacity={opacity} depthWrite={false} />
      </mesh>
      <orthographicCamera ref={shadowCam} args={[-scale / 2, scale / 2, scale / 2, -scale / 2, 0, far]} />
    </group>
  );
}
