"use client";

// Choosing (or skipping) the occupation, shared by the home page and /punt-de-partida. Changing between
// the 4110 mode and the general mode, or between two occupations, empties what depended on the
// old catalogue. Counted by ISCO major group only (one digit), never the full code: see /privacitat.

import { useCallback } from "react";
import { readJourney, track, writeJourney } from "./metrics";
import { generalIsco } from "./occupation-journey";
import type { OccupationSummary } from "./occupations";
import { useStore } from "./store";

/**
 * Indicator "time to the validated list": the clock starts when the person first meets the
 * occupation question with no task list yet (the search on the home page or /punt-de-partida).
 */
export function startTasksClock(hasTasks: boolean) {
  if (!hasTasks && !readJourney().tasksStart) writeJourney((j) => ({ ...j, tasksStart: Date.now() }));
}

export function useChooseOccupation() {
  const { occupation, tasks, update } = useStore();
  return useCallback(
    (o: OccupationSummary | null): { sameMode: boolean; hadTasks: boolean } => {
      const next = o?.code ?? null;
      const sameMode = generalIsco(next) === generalIsco(occupation);
      update((s) =>
        sameMode
          ? { occupation: next ?? s.occupation, occupationAsked: true }
          : { occupation: next, occupationAsked: true, tasks: [], tasksMeta: null, explanations: {}, confirmed: [], escoSkills: [], route: null, routeName: null },
      );
      track("occupation", next ? (next[0] as "1") : "cap");
      return { sameMode, hadTasks: tasks.length > 0 };
    },
    [occupation, tasks.length, update],
  );
}
