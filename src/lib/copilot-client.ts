"use client";

import { useEffect, useState } from "react";
import { fallback, type Action, type CopilotResponse, type IO } from "./copilot";

type CopilotStatus = { enabled: boolean } | null;

const OFFLINE: NonNullable<CopilotStatus> = { enabled: false };
let statusCache: Promise<CopilotStatus> | null = null;

export function useCopilotStatus(): CopilotStatus {
  const [status, setStatus] = useState<CopilotStatus>(null);
  useEffect(() => {
    let alive = true;
    statusCache ??= fetch("/api/copilot", { signal: AbortSignal.timeout(10_000) })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<CopilotStatus>;
      })
      .catch(() => {
        // Don't cache a failure: the next page asks again.
        statusCache = null;
        return OFFLINE;
      });
    statusCache.then((s) => alive && setStatus(s));
    return () => {
      alive = false;
    };
  }, []);
  return status;
}

/**
 * `local`: what the prepared answer is built from if the request fails (offline, rate limit).
 * In the general mode it carries the occupation's tasks and skills already loaded on the page,
 * which are never sent: the server reads its own copy from the ISCO code.
 */
export async function askCopilot<A extends Action>(action: A, input: IO[A][0], local?: IO[A][0]): Promise<CopilotResponse<A>> {
  // The page's language (<html lang>, set by its root layout) goes with every request: the copilot
  // answers in English on the English pages. Catalan requests carry no language, as before.
  const lang = typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : undefined;
  if (lang) {
    input = { ...input, lang };
    if (local) local = { ...local, lang };
  }
  try {
    const res = await fetch("/api/copilot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, input }),
      // The server gives up on the models before this and answers with the prepared response.
      signal: AbortSignal.timeout(50_000),
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as CopilotResponse<A>;
  } catch {
    // Offline, rate-limited or timed out: the app still works with the prepared answer.
    return { data: fallback(action, local ?? input), simulated: true, model: null, generatedAt: new Date().toISOString() };
  }
}
