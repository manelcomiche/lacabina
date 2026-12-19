// Fuselage materials: vertex-coloured livery + window glazing evaluated per fragment from
// interpolated livery coordinates (attribute `liv` = station, height, lateral fraction,
// window-top limit). Doing the window mask per pixel keeps the glass edges smooth without
// a dense mesh. Thresholds match WIN_BOT (0.15) / WIN_TOP in geometry.ts.
import * as THREE from "three";
import { C } from "./palette";

const GLSL_MASK = /* glsl */ `
varying vec4 vLiv;
// soft "a < b" with ~1px antialiasing
float lt(float a, float b) {
  float d = b - a;
  float w = max(fwidth(d), 1e-5);
  return clamp(d / w + 0.5, 0.0, 1.0);
}
// e > 0 grows every opening by e (metres), used for frames around the windows
float glassMask(float e) {
  float s = vLiv.x;
  float y = vLiv.y;
  float ax = vLiv.z;
  float top = vLiv.w;
  float shield = lt(1.4 - e, s) * lt(s, 1.97 + e) * lt(0.37 - e, y) * lt(ax, 0.8 + e);
  float band = lt(0.15 - e, y) * lt(y, top + e) * max(lt(1.97 - e, s), lt(0.86 - e, ax));
  float sA = 1.62 + (y - 0.15) * 0.85;
  float sR = 3.86 - (y - 0.15) * 0.6;
  float door = lt(sA - e, s) * lt(s, 3.0 + e);
  float rear = lt(3.09 - e, s) * lt(s, sR + e);
  return max(shield, band * max(door, rear));
}
`;

/** Painted skin: vertex colours, glossy dark glass where the mask says so (+ a soft glare band). */
export function skinMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.15 });
  const glass = new THREE.Color(C.glass);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGlass = { value: glass };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 liv;\nvarying vec4 vLiv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLiv = liv;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uGlass;\n${GLSL_MASK}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float gm = glassMask(0.0);
        // illustrated glare: two diagonal light streaks across the glazing
        float g1 = fract((vLiv.x * 1.0 + vLiv.y * 1.9) * 1.25);
        float glare = smoothstep(0.0, 0.04, g1) * (1.0 - smoothstep(0.1, 0.16, g1)) * 0.22
                    + smoothstep(0.24, 0.27, g1) * (1.0 - smoothstep(0.29, 0.32, g1)) * 0.12;
        // thin navy seal around the glazing
        float seal = glassMask(0.018) - gm;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.11, 0.13, 0.2), seal * 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, uGlass + glare, gm);`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.12, gm);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.45, gm);");
  };
  m.customProgramCacheKey = () => "lacabina-skin";
  return m;
}

/** Cabin lining seen from inside: BackSide, windows discarded. */
export function liningMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 liv;\nvarying vec4 vLiv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLiv = liv;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_MASK}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        if (glassMask(0.0) > 0.5) discard;
        // darker reveal around each opening reads as a window frame
        float frame = glassMask(0.035);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.21, 0.24), frame);`,
      );
  };
  m.customProgramCacheKey = () => "lacabina-lining";
  return m;
}
