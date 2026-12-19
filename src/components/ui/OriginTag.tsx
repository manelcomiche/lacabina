"use client";

import type { Origin } from "@/lib/data";
import { useData } from "@/lib/use-data";

/** Who a task comes from (the person, a public source or the copilot), as a tinted tag. */
export function OriginTag({ origin }: { origin: Origin }) {
  const { ORIGIN_LABEL } = useData();
  return <span className={`tag ${origin}`}>{ORIGIN_LABEL[origin]}</span>;
}
