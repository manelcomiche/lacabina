import { useId } from "react";

/**
 * useId() reduced to letters, digits, "_" and "-", for SVG ids referenced as `url(#…)` or `href="#…"`.
 * React's format changes between versions (":r0:", "«r0»", "_r_0_"); this keeps the id a plain
 * CSS identifier whatever it is.
 */
export function useSvgId(): string {
  return useId().replace(/[^\w-]/g, "");
}
