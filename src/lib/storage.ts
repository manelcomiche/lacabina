// Everything LaCabina keeps in this browser (localStorage), and the one way to delete it. Nothing
// here leaves the device: there is no account and no server copy (see /privacitat).
//
// Free of app imports, so the last-resort error page (app/global-error.tsx) can use it when the
// rest of the app fails to load.

/** Every key the app writes. */
export const STORAGE_KEYS = {
  /** The journey (lib/store.tsx), with the display preferences. */
  journey: "lacabina.v2",
  /** The municipality picked on /recursos, /rutes or the passport (lib/resources.ts). Never counted. */
  municipality: "lacabina.municipi",
  /** What the anonymous counters remember between screens (lib/metrics.ts). */
  metricsMemory: "lacabina.mesura",
  /** «Com funciona» was seen or skipped (components/FlightBriefing.tsx). */
  briefingSeen: "lacabina.briefing",
  /** «No comptis el meu ús» on the privacy page (lib/metrics.ts). */
  metricsOptOut: "lacabina.nocomptis",
} as const;

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/** The value stored under a key, or null when there is none or the browser blocks storage. */
export function readStored(key: StorageKey): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Stores a value under a key; null removes it. Does nothing when the browser blocks storage. */
export function writeStored(key: StorageKey, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

/** Display settings kept in the journey entry. They describe the screen, not the person. */
export const DISPLAY_PREFERENCES = ["largeText", "motion", "threeD"] as const;

/** The display settings of a saved journey, or null when it has none. */
function displayPreferences(saved: string | null): Record<string, boolean> | null {
  try {
    const raw: unknown = JSON.parse(saved ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const kept = DISPLAY_PREFERENCES.filter((k) => typeof (raw as Record<string, unknown>)[k] === "boolean");
    return kept.length ? Object.fromEntries(kept.map((k) => [k, (raw as Record<string, boolean>)[k]])) : null;
  } catch {
    return null;
  }
}

/**
 * Deletes what the journey left in this browser: everything the person did (tasks, competences,
 * destination, routes, logbook, profile and plan), the municipality, what the counters remember
 * and the «Com funciona» mark. Two choices about the app itself stay: the display settings and
 * «No comptis el meu ús» (dropping it would start counting again without being asked).
 *
 * «Esborra-ho tot» on the passport and «Reinicia el viatge» on the error pages both use it.
 */
export function clearJourneyData(): void {
  const prefs = displayPreferences(readStored(STORAGE_KEYS.journey));
  writeStored(STORAGE_KEYS.journey, prefs ? JSON.stringify(prefs) : null);
  writeStored(STORAGE_KEYS.municipality, null);
  writeStored(STORAGE_KEYS.metricsMemory, null);
  writeStored(STORAGE_KEYS.briefingSeen, null);
}
