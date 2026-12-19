"use client";

import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { resetMap, zoomMap } from "../three/map-view";
import { Icon } from "../ui";

const T = messages({
  ca: {
    region: "Controls del mapa 3D (les rutes també són a la llista del panell)",
    hint: "Arrossega per moure el mapa",
    zoomIn: "Apropa",
    zoomOut: "Allunya",
    centre: "Centra el mapa",
  },
  en: {
    region: "3D map controls (the routes are also listed in the panel)",
    hint: "Drag to move the map",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    centre: "Centre the map",
  },
});

/** Zoom and recentre buttons over the 3D route map (the map itself also takes drag, wheel and pinch). */
export function MapControls() {
  const t = useT(T);
  return (
    <div className="map-ctl" role="region" aria-label={t.region}>
      <span className="map-hint">
        <Icon name="move" size={14} />{` ${t.hint}`}
      </span>
      <button type="button" onClick={() => zoomMap(0.8)} aria-label={t.zoomIn}>
        <Icon name="plus" size={16} />
      </button>
      <button type="button" onClick={() => zoomMap(1.25)} aria-label={t.zoomOut}>
        <Icon name="minus" size={16} />
      </button>
      <button type="button" onClick={resetMap} aria-label={t.centre}>
        <Icon name="target" size={16} />
      </button>
    </div>
  );
}
