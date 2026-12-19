"use client";

// Anonymous usage counters for the indicators of section g of the study.
// track() is fire-and-forget: events are batched for a moment and sent to our own
// /api/metrics, which only adds 1 to aggregated daily counters (see
// lib/metrics-events.ts for the closed list of events and values).
//
// Nothing is sent:
//  - with ?demo or while the example journey is loaded,
//  - in development, unless NEXT_PUBLIC_METRICS_DEV=1,
//  - when the person ticks "No comptis el meu ús" (privacy page), or the browser
//    sends Global Privacy Control / Do Not Track.
//
// A few values need memory between screens (when the person started on the task list, the
// proposed list, the first thermometer, how many flights were reviewed, which elements were
// flagged with «Això no em quadra»). They live in this browser only
// (STORAGE_KEYS.metricsMemory), and «Esborra-ho tot» removes them.

import { useEffect, useState } from "react";
import { MAX_EVENTS_PER_REQUEST, type FlagKind, type FlagReason, type MetricEvent, type MetricHit, type MetricValue } from "./metrics-events";
import { readStored, STORAGE_KEYS, writeStored } from "./storage";

const ENDPOINT = "/api/metrics";
const ENABLED_BUILD = process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_METRICS_DEV === "1";

let demoMode = false;
/** The store tells us when the example journey is on screen. */
export function setMetricsDemo(on: boolean) {
  demoMode = on;
}

export function isOptedOut(): boolean {
  if (readStored(STORAGE_KEYS.metricsOptOut) === "1") return true;
  try {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
  } catch {
    return false;
  }
}

/** «No comptis el meu ús»: switching it on also drops what is queued and what the counters remember. */
export function setOptOut(off: boolean) {
  writeStored(STORAGE_KEYS.metricsOptOut, off ? "1" : null);
  if (!off) return;
  queue.length = 0;
  writeStored(STORAGE_KEYS.metricsMemory, null);
}

function active(): boolean {
  if (!ENABLED_BUILD || demoMode || typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).has("demo")) return false;
  } catch {}
  return !isOptedOut();
}

const queue: MetricHit[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function flush(beacon = false) {
  if (timer) clearTimeout(timer);
  timer = null;
  while (queue.length) {
    const body = JSON.stringify({ events: queue.splice(0, MAX_EVENTS_PER_REQUEST) });
    try {
      if (beacon && navigator.sendBeacon) {
        // text/plain keeps the beacon a simple request; the server accepts it.
        navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" }));
      } else {
        fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true, credentials: "omit" }).catch(() => {});
      }
    } catch {}
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => flush(true));
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush(true));
}

/** Counts one event. Never throws and never waits. */
export function track<E extends MetricEvent>(event: E, value: MetricValue<E>) {
  if (!active()) return;
  queue.push({ e: event, v: value });
  if (!timer) timer = setTimeout(() => flush(), 600);
}

// ---------- on-device memory between screens ----------

type Journey = {
  /** When the person first met the occupation question with no task list (home page or /punt-de-partida), in ms, until a list is validated. */
  tasksStart?: number;
  /** A task list waiting to be validated, and where it came from. */
  pending?: "copilot" | "cataleg";
  /** The list the copilot proposed, to tell whether the person changed it. */
  proposed?: { id: string; text: string }[];
  /** Practice flights reviewed so far (to number them 1st, 2nd, 3rd…). */
  flights?: number;
  /** The first thermometer (1–5, on /punt-de-partida), to work out the change at the end. */
  thermoBefore?: number;
  /** Questionnaires already answered or skipped on this device (each counts once). */
  done?: ("thermo_before" | "thermo_after" | "quiz" | "sus" | "plan_steps" | "plan_ics")[];
  /** Elements flagged with "Això no em quadra" on this device ("<kind>:<public ID>"), so each counts once. */
  flagged?: string[];
};

export function readJourney(): Journey {
  try {
    const j = JSON.parse(readStored(STORAGE_KEYS.metricsMemory) ?? "{}");
    return j && typeof j === "object" && !Array.isArray(j) ? (j as Journey) : {};
  } catch {
    return {};
  }
}

export function writeJourney(fn: (j: Journey) => Journey) {
  // Nothing to remember while nothing can be sent (demo, opted out, development).
  if (!active()) return;
  writeStored(STORAGE_KEYS.metricsMemory, JSON.stringify(fn(readJourney())));
}

export function journeyDone(step: NonNullable<Journey["done"]>[number]): boolean {
  return (readJourney().done ?? []).includes(step);
}

export function markDone(step: NonNullable<Journey["done"]>[number]) {
  writeJourney((j) => ({ ...j, done: [...new Set([...(j.done ?? []), step])] }));
}

/**
 * Whether an optional questionnaire (thermometer, SUS) should be offered: only
 * while counting is on and it has not been answered or skipped. Read after mount.
 */
export function useOffer(step: NonNullable<Journey["done"]>[number]): boolean {
  const [offer, setOffer] = useState(false);
  useEffect(() => setOffer(active() && !journeyDone(step)), [step]);
  return offer;
}

// ---------- "Això no em quadra" ----------

/** Whether counting is on for this person (read after mount): the flag button only shows then. */
export function useCounting(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(active()), []);
  return on;
}

const flagKey = (kind: FlagKind, id: string) => `${kind}:${id}`;

export function isFlagged(kind: FlagKind, id: string): boolean {
  return (readJourney().flagged ?? []).includes(flagKey(kind, id));
}

/** Counts one flag (element and reason, nothing else) and remembers on this device that it was flagged. */
export function sendFlag<K extends FlagKind>(kind: K, id: string, reason: FlagReason<K>) {
  if (!active() || isFlagged(kind, id)) return;
  queue.push({ e: `flag_${kind}`, v: `${id}.${reason}` });
  if (!timer) timer = setTimeout(() => flush(), 600);
  writeJourney((j) => ({ ...j, flagged: [...(j.flagged ?? []), flagKey(kind, id)].slice(-500) }));
}
