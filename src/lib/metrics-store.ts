// Server side of the anonymous counters for the indicators of the study (section g), used by
// /api/metrics. Each accepted event adds 1 to the field "event:value" of the hash lc:d:YYYY-MM-DD
// in Redis ("Això no em quadra" flags: of lc:f:YYYY-MM, by month), through the Upstash REST API.
// In production that is the project's own Redis on the same server, behind
// serverless-redis-http; the Upstash service itself works too. Nothing else is stored: no free
// text, IP, user agent, identifier or time finer than the day.
//
// Without the KV variables (or outside production) nothing is stored, like the copilot's demo mode.

import { dayInCatalonia } from "./dates";
import { isAcceptedHit } from "./flag-targets";
import { MAX_EVENTS_PER_REQUEST } from "./metrics-events";

// Names from the Vercel Marketplace integration first, then Upstash's own.
const URL_ = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
// Only the production deployment counts, so previews and local runs don't pollute the data.
const LIVE = process.env.METRICS_DEV === "1" || (process.env.NODE_ENV === "production" && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production"));
const ENABLED = Boolean(URL_ && TOKEN && LIVE);
// Day keys expire on their own about 18 months after the day they count.
const TTL_SECONDS = 550 * 24 * 3600;

/**
 * Counts the events of one request (the `events` list of its body). Unknown events or values
 * are dropped one by one, never stored. Counting is best effort: a lost event never breaks the
 * app, but the server log says so (the status or the kind of error only, never what was being
 * counted).
 */
export async function countEvents(events: unknown[]): Promise<void> {
  const fields: string[] = [];
  const flags: string[] = [];
  for (const hit of events.slice(0, MAX_EVENTS_PER_REQUEST)) {
    const { e, v } = (hit ?? {}) as { e?: unknown; v?: unknown };
    if (isAcceptedHit(e, v)) (String(e).startsWith("flag_") ? flags : fields).push(`${e}:${v}`);
  }
  if ((!fields.length && !flags.length) || !ENABLED) return;

  // The day in Spain, so a session in the evening is not split across two days.
  const day = dayInCatalonia();
  const key = `lc:d:${day}`;
  // "Això no em quadra" flags go to a monthly hash instead (owner's decision, AIPD T4,
  // condition 7): a task or route ID carries a four-digit ISCO code, and a daily count
  // could be tied to a small test session held that day.
  const monthKey = `lc:f:${day.slice(0, 7)}`;
  const commands = [
    ...fields.map((f) => ["HINCRBY", key, f, "1"]),
    ...flags.map((f) => ["HINCRBY", monthKey, f, "1"]),
    ...(fields.length ? [["EXPIRE", key, String(TTL_SECONDS)]] : []),
    ...(flags.length ? [["EXPIRE", monthKey, String(TTL_SECONDS)]] : []),
  ];
  try {
    const res = await fetch(`${URL_}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) console.error(`[metrics] Redis write failed: HTTP ${res.status}`);
  } catch (err) {
    console.error(`[metrics] Redis write failed: ${err instanceof Error ? err.name : "unknown error"}`);
  }
}
