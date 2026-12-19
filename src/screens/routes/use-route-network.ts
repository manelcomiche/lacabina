import { useEffect, useState } from "react";
import { loadRouteNeighbours } from "@/lib/occupation-routes";
import { loadOccupation, loadOccupationIndex, type OccupationDetail, type OccupationSummary } from "@/lib/occupations";
import type { Neighbours } from "./board-routes";

/**
 * What the automatic routes need, for the occupation they start from: the index of occupations,
 * the neighbours that share skills with it, and its own atlas entry (to compare skills).
 */
export function useRouteNetwork(from: string) {
  const [index, setIndex] = useState<OccupationSummary[] | null>(null);
  const [neigh, setNeigh] = useState<Neighbours | null>(null);
  const [mine, setMine] = useState<OccupationDetail | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    setFailed(false);
    Promise.all([loadOccupationIndex(), loadRouteNeighbours(from), loadOccupation(from)])
      .then(([i, n, d]) => {
        if (!alive) return;
        setIndex(i);
        setNeigh(n);
        setMine(d);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [from]);
  return { index, neigh, mine, failed };
}

/** The atlas entry of an automatic route's destination (null while it loads, or for a hand-made route). */
export function useTargetOccupation(code: string | null): OccupationDetail | null {
  const [target, setTarget] = useState<OccupationDetail | null>(null);
  useEffect(() => {
    let alive = true;
    setTarget(null);
    if (code) loadOccupation(code).then((d) => alive && setTarget(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [code]);
  return target;
}
