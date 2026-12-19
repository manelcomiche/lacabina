// Pan/zoom of the route map, shared between the 3D rig (reads it every frame) and the HTML
// controls of the shell (components/shell/MapControls.tsx: zoom, recentre). Kept in its own
// tiny module so the shell does not pull three.js into the main bundle.

export const mapView = { x: 0, z: 0, zoom: 1 };

export const MAP_LIMITS = { pan: 70, minZoom: 0.45, maxZoom: 1.6 };

// The canvas renders on demand: whoever draws the map subscribes to changes.
let listener: (() => void) | null = null;
export function onMapChange(fn: () => void) {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
}

export function zoomMap(factor: number) {
  mapView.zoom = Math.min(MAP_LIMITS.maxZoom, Math.max(MAP_LIMITS.minZoom, mapView.zoom * factor));
  listener?.();
}

export function resetMap() {
  mapView.x = 0;
  mapView.z = 0;
  mapView.zoom = 1;
  listener?.();
}
