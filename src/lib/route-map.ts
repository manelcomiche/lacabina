// Which routes the 3D map (components/three/RouteMap.tsx) draws. /rutes publishes the
// routes it lists (hand-made, automatic or both), so the map no longer assumes exactly the
// four hand-made routes. Positions are deterministic: by the order of the list (alphabetical),
// on concentric rings around "Tu ets aquí".

import { useSyncExternalStore } from "react";
import { dataFor } from "./data";
import type { Lang } from "./i18n";
import { useLang } from "./lang-context";

export type MapRoute = { id: string; name: string; pos: [number, number, number] };

// Up to 6 routes on the inner ring, then 10 and 16 more on the outer ones (32 at most today).
const RINGS = [
  { size: 6, radius: 17 },
  { size: 10, radius: 25 },
  { size: 16, radius: 33 },
];

/** Positions (map units, before MAP_SCALE) for n routes. */
function ringPositions(n: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  let left = n;
  for (const [k, ring] of RINGS.entries()) {
    if (left <= 0) break;
    const count = k === RINGS.length - 1 ? left : Math.min(ring.size, left);
    for (let i = 0; i < count; i++) {
      // Start up-left and stagger each ring by half a step so beacons and labels alternate.
      const a = -Math.PI * 0.75 + ((i + (k % 2) * 0.5) / count) * Math.PI * 2;
      out.push([Math.round(Math.cos(a) * ring.radius * 10) / 10, 0, Math.round(Math.sin(a) * ring.radius * 10) / 10]);
    }
    left -= count;
  }
  return out;
}

/** The hand-made routes of ISCO 4110 at their original positions (what the map showed before). */
const defaultRoutes = (lang: Lang): MapRoute[] => dataFor(lang).ROUTES.map((r) => ({ id: r.id, name: r.name, pos: r.pos }));
const DEFAULT = defaultRoutes("ca");
const DEFAULT_EN = defaultRoutes("en");

let current: MapRoute[] = DEFAULT;
const listeners = new Set<() => void>();

export function setMapRoutes(routes: { id: string; name: string }[] | null) {
  const next = routes
    ? (() => {
        const pos = ringPositions(routes.length);
        return routes.map((r, i) => ({ id: r.id, name: r.name, pos: pos[i] }));
      })()
    : DEFAULT;
  if (JSON.stringify(next) === JSON.stringify(current)) return;
  current = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => current;

export function useMapRoutes(): MapRoute[] {
  const lang = useLang();
  const routes = useSyncExternalStore(subscribe, snapshot, () => DEFAULT);
  // Until /rutes publishes its list (in the page language), the hand-made routes in the page language.
  return routes === DEFAULT && lang === "en" ? DEFAULT_EN : routes;
}
