"use client";

import { useEffect, useState } from "react";
import type { Layout } from "../three/variants";

// Must match the media query of the "band" layout in styles/layout.css.
const BAND_QUERY = "(max-width: 759px), (max-aspect-ratio: 85/100)";

/**
 * "side" (the panel docked at the left, the landscape beside it) or "band" (phones and portrait
 * tablets: a 3D strip on top, the panel below), and the viewport width. Before mounting, "side" at 1440.
 */
export function useLayoutMode() {
  const [mode, setMode] = useState<{ layout: Layout; width: number }>({ layout: "side", width: 1440 });
  useEffect(() => {
    const mq = window.matchMedia(BAND_QUERY);
    const update = () => setMode({ layout: mq.matches ? "band" : "side", width: window.innerWidth });
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return mode;
}
