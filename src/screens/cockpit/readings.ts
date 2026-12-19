import type { CatalogTask, Level } from "@/lib/data";
import { iloLevel } from "@/lib/instruments";
import type { OccupationDetail, OccupationTask } from "@/lib/occupations";
import type { UserTask } from "@/lib/store";

/** The levels from least to most exposed: the legend's order and the steps of each card's meter. */
export const LEVEL_ORDER: Level[] = [1, 2, 3, 4];

/** General mode: the ILO task a person's task was matched to, in the occupation's atlas entry. */
export function iloTaskOf(x: UserTask, detail: OccupationDetail | null): OccupationTask | null {
  return detail && x.ilo ? (detail.tasks.find((y) => y.id === x.ilo) ?? null) : null;
}

/**
 * The reading of a task: the 4110 catalogue (its crosswalk) or, in the general mode, the band of
 * its ILO task. Null for the person's own tasks, which no source measures.
 */
export function levelOf(x: UserTask, detail: OccupationDetail | null, catalog: Record<string, CatalogTask>): Level | null {
  if (x.catalogId) return catalog[x.catalogId].level;
  const g = iloTaskOf(x, detail);
  return g ? iloLevel(g.score) : null;
}
