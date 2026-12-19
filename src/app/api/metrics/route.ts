// Anonymous counters for the indicators of the study (section g). This route only guards the
// request (same origin, JSON or text/plain, size, rate limit); lib/metrics-store.ts decides what
// is counted and stores it. The IP is only used in memory by the rate limiter, like in
// /api/copilot. Once the body is a list of events the answer is 204, whether anything was
// counted or not (without the KV variables, or outside production, nothing is).

import { clientIp, declaresTooLarge, metricsRateLimit, readJsonBody, sameOrigin } from "@/lib/api-guard";
import { countEvents } from "@/lib/metrics-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

const NO_STORE = { "Cache-Control": "no-store" };
const done = (status = 204) => new Response(null, { status, headers: NO_STORE });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return done(403);
  const type = req.headers.get("content-type") ?? "";
  // fetch() sends JSON; sendBeacon() sends text/plain so it stays a simple request.
  if (!type.includes("application/json") && !type.includes("text/plain")) return done(415);
  if (declaresTooLarge(req)) return done(413);
  if (metricsRateLimit(clientIp(req))) return done(429);

  const read = await readJsonBody(req);
  if ("status" in read) return done(read.status);
  const events = (read.body as { events?: unknown } | null)?.events;
  if (!Array.isArray(events)) return done(400);
  await countEvents(events);
  return done();
}
