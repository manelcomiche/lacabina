"use client";

import { useEffect, useState } from "react";
import type { Layout } from "../three/variants";

/**
 * Right edge of the page panel, measured live so the 3D subject is always framed in the free
 * area, whatever the CSS breakpoint does to the panel. It rebinds on a new page or layout, and
 * when <main> gets a new child (the panel of the next page).
 */
export function usePanelRight(main: React.RefObject<HTMLElement | null>, path: string, layout: Layout) {
  const [right, setRight] = useState(0);
  useEffect(() => {
    const root = main.current;
    if (!root) return;
    let ro: ResizeObserver | null = null;
    const bind = () => {
      ro?.disconnect();
      const panel = root.querySelector(".panel");
      if (!panel) return setRight(0);
      ro = new ResizeObserver(() => setRight(panel.getBoundingClientRect().right));
      ro.observe(panel);
      setRight(panel.getBoundingClientRect().right);
    };
    bind();
    const mo = new MutationObserver(bind);
    mo.observe(root, { childList: true });
    return () => {
      ro?.disconnect();
      mo.disconnect();
    };
  }, [main, path, layout]);
  return right;
}
