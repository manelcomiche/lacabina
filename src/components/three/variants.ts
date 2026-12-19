// The scene variants, one per kind of page (components/shell/scenes.ts says which): the light of
// each, and where the plane and the camera go. The camera rig (Rig.tsx) moves between them.
import { WHEEL_DROP } from "./Airplane";
import { AIR_H, AX, AZ, RUNWAY_TOP } from "./World";

export type Variant = "sky" | "runway" | "climb" | "cruise" | "horizon" | "map" | "sim" | "night" | "hangar" | "cockpit";
/** "side": canvas behind a left-docked text panel; "band": short strip on top (phones). */
export type Layout = "side" | "band";

/** The plane flies a wide circle over the landscape. */
export const FLIGHT: Variant[] = ["sky", "climb", "cruise", "horizon", "sim", "cockpit"];
/** The plane stands still on the airfield. */
export const PARKED = ["runway", "night", "hangar"] as const;
export type Parked = (typeof PARKED)[number];

type Look = {
  sun: string;
  sunI: number;
  sky: string;
  ground: string;
  hemiI: number;
  fog: string;
  near: number;
  far: number;
  env: number;
};

/** Sun, sky and ground light, fog and reflections of each variant. */
export const LOOKS: Record<Variant, Look> = {
  sky: { sun: "#FFD3A1", sunI: 2.4, sky: "#D6E9F0", ground: "#C9B58C", hemiI: 1.2, fog: "#F3D9BC", near: 50, far: 260, env: 0.4 },
  runway: { sun: "#FFF1D6", sunI: 2.6, sky: "#D6E9F0", ground: "#C9B58C", hemiI: 1.2, fog: "#DCEBEE", near: 40, far: 220, env: 0.4 },
  climb: { sun: "#FFF4E0", sunI: 2.4, sky: "#D9EEF5", ground: "#C9B58C", hemiI: 1.25, fog: "#CFE3EC", near: 40, far: 240, env: 0.4 },
  cruise: { sun: "#FFC98A", sunI: 2.6, sky: "#F2E1C8", ground: "#B79C70", hemiI: 1.1, fog: "#F1D3A8", near: 50, far: 250, env: 0.38 },
  horizon: { sun: "#FF9E6B", sunI: 2.4, sky: "#F2C5A8", ground: "#9C7F62", hemiI: 1.0, fog: "#EFB48E", near: 50, far: 240, env: 0.35 },
  map: { sun: "#FFF4E0", sunI: 2.4, sky: "#E3EFE9", ground: "#C9B58C", hemiI: 1.3, fog: "#E8EEE4", near: 120, far: 320, env: 0.4 },
  sim: { sun: "#FFF4E0", sunI: 2.3, sky: "#D9EEF5", ground: "#C9B58C", hemiI: 1.25, fog: "#D7E7EF", near: 35, far: 200, env: 0.4 },
  night: { sun: "#9CB0E6", sunI: 0.6, sky: "#33416E", ground: "#141A2C", hemiI: 0.55, fog: "#1C2440", near: 40, far: 200, env: 0.1 },
  hangar: { sun: "#FFF1D6", sunI: 2.5, sky: "#D6E9F0", ground: "#C9B58C", hemiI: 1.2, fog: "#E4EDEA", near: 40, far: 220, env: 0.4 },
  cockpit: { sun: "#FFE6C0", sunI: 2.5, sky: "#D6E9F0", ground: "#C9B58C", hemiI: 1.2, fog: "#E9E2D2", near: 70, far: 300, env: 0.35 },
};

/** In flight: camera offset in plane space (nose = -z) and look offset. The cockpit uses the pilot's eye instead. */
export const CAM: Partial<Record<Variant, { off: [number, number, number]; look: [number, number, number] }>> = {
  sky: { off: [7.5, 2.2, 11], look: [0, 0, -2] },
  climb: { off: [-10, -3.5, 6], look: [0, 1, -1] },
  cruise: { off: [-12, 1.2, -2], look: [0, 0, 0] },
  horizon: { off: [2.5, 2.2, 11], look: [0, 0.5, -30] },
  sim: { off: [8.5, 2.4, -11.5], look: [0, 0.2, 0] },
};

const PARK_Y = AIR_H + RUNWAY_TOP + WHEEL_DROP;
/** Parked: where the plane stands, its heading, the camera and the ground height under the plane. */
export const PARK: Record<Parked, { pos: [number, number, number]; rotY: number; cam: [number, number, number]; ground: number }> = {
  runway: { pos: [AX - 14, PARK_Y, AZ], rotY: -Math.PI / 2, cam: [AX - 9, AIR_H + 3.2, AZ + 11], ground: AIR_H + RUNWAY_TOP },
  night: { pos: [AX + 3, PARK_Y, AZ - 1.2], rotY: -1.87, cam: [AX - 7, AIR_H + 5, AZ + 12], ground: AIR_H + RUNWAY_TOP },
  hangar: {
    pos: [AX + 9, AIR_H + WHEEL_DROP, AZ - 5.5],
    rotY: Math.PI * 0.78,
    cam: [AX + 15, AIR_H + 3.2, AZ + 4],
    ground: AIR_H,
  },
};
