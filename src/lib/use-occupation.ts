"use client";

import { useEffect, useState } from "react";
import { loadOccupation, type OccupationDetail } from "./occupations";

type OccupationState = { status: "none" } | { status: "loading" } | { status: "error" } | { status: "ready"; detail: OccupationDetail };

/** The atlas entry of an ISCO code (cached by lib/occupations.ts). `none` when there is no code. */
export function useOccupationDetail(code: string | null): OccupationState {
  const [state, setState] = useState<OccupationState>(code ? { status: "loading" } : { status: "none" });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!code) {
      setState({ status: "none" });
      return;
    }
    let alive = true;
    setState({ status: "loading" });
    loadOccupation(code)
      .then((detail) => alive && setState(detail ? { status: "ready", detail } : { status: "error" }))
      .catch(() => {
        if (!alive) return;
        setState({ status: "error" });
        // One quiet retry: a flaky connection should not leave the page empty.
        if (retry < 1) setTimeout(() => alive && setRetry((r) => r + 1), 1500);
      });
    return () => {
      alive = false;
    };
  }, [code, retry]);
  return state;
}
