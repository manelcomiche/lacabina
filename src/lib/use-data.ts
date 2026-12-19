"use client";

import { dataFor } from "./data";
import { useLang } from "./lang-context";

/** The content of lib/data/ in the page's language: `const { LEVELS, ROUTES } = useData()`. */
export function useData() {
  return dataFor(useLang());
}
