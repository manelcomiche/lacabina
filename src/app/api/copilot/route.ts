// Copilot endpoint. Calls Munito (EU region, zero data retention) when
// MUNITO_API_KEY is set; otherwise, or if no model gives a valid answer, it
// answers with deterministic content flagged as `simulated`.
// Nothing sent here is stored or logged. Inputs are sanitised, same-origin and
// rate-limited (see lib/api-guard.ts) because this endpoint spends the API key.
// The name of the model that answered is only returned outside production, for the
// development tools (x-lacabina-debug, scripts/bench-copilot.mjs).

import { NextResponse } from "next/server";
import { buildPrompt, completeAnswer, fallback, MODEL_CHAINS, occContext, parseJson, systemPrompt, validate, type Action, type IO } from "@/lib/copilot";
import { composeFlight } from "@/lib/data";
import { clientIp, declaresTooLarge, rateLimit, readJsonBody, sameOrigin, sanitizeInput, workshopRateLimit } from "@/lib/api-guard";
import { readOccupation } from "@/lib/occupation-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Three model attempts (15 s + 12 s + 10 s) plus overhead.
export const maxDuration = 45;

const NO_STORE = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => NextResponse.json(body, { status, headers: { ...NO_STORE, ...headers } });

const ACTIONS: Action[] = ["tasks", "explain", "profile", "flight", "workshop"];
const API_KEY = process.env.MUNITO_API_KEY ?? "";
// EU region: requests are processed in the EU and nothing is kept after the answer.
const API_URL = (process.env.MUNITO_URL || "https://api.eu.munito.ai/inference/v1").replace(/\/$/, "");
// Optional override for all actions: comma-separated model ids.
const OVERRIDE = (process.env.MUNITO_MODELS ?? "")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
const TIMEOUTS = [15_000, 12_000, 10_000];
const SHOW_MODEL = process.env.NODE_ENV !== "production";

// A model that answered 429/503 is skipped until its Retry-After (per server instance).
const cooldowns = new Map<string, number>();

function chainFor(action: Action): string[] {
  const base = OVERRIDE.length ? OVERRIDE : MODEL_CHAINS[action];
  return base.filter((m) => (cooldowns.get(m) ?? 0) <= Date.now());
}

export async function GET() {
  return json({ enabled: Boolean(API_KEY) });
}

// The planted errors of a flight are always chosen here, never by the client or the model.
function withComposition<A extends Action>(action: A, input: IO[A][0]): IO[A][0] {
  if (action !== "flight") return input;
  const { flightId, lang } = input as IO["flight"][0];
  // English: the same slots and kinds, with the English lines (lib/flights/en).
  return { flightId, ...(lang ? { lang } : {}), composed: composeFlight(flightId, Math.random, lang ?? "ca") } as IO[A][0];
}

// General mode: the occupation's ILO tasks (and, for the profile, the labels of the confirmed
// ESCO skills) come from our own atlas, read here from the validated ISCO code. Returns null
// if the code or the task does not exist in the atlas.
async function withOccupation<A extends Action>(action: A, input: IO[A][0]): Promise<IO[A][0] | null> {
  const isco = (input as { isco?: string }).isco;
  if (!isco || (action !== "tasks" && action !== "explain" && action !== "profile")) return input;
  const o = await readOccupation(isco);
  if (!o) return null;
  const occ = occContext(o);
  if (action === "explain" && !occ.tasks.some((t) => t.id === (input as IO["explain"][0]).taskId)) return null;
  if (action === "profile") {
    const ids = new Set((input as IO["profile"][0]).skills ?? []);
    const en = (input as IO["profile"][0]).lang === "en";
    // English: ESCO's own English label; Catalan: ours, or ESCO's Spanish one when there is none.
    const escoNames = o.escoSkills
      .filter((k) => ids.has(k.uri.slice(k.uri.lastIndexOf("/") + 1)))
      .map((k) => ({ label: en ? k.en : (k.ca ?? k.es), knowledge: k.kind === "knowledge" }));
    return { ...input, occ, escoNames } as IO[A][0];
  }
  return { ...input, occ } as IO[A][0];
}

async function callModel(model: string, system: string, prompt: string, timeoutMs: number): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/chat/completions`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        // Reasoning off: the answer comes in seconds and thinking can't eat max_tokens.
        reasoning_effort: "none",
        max_tokens: 1200,
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (res.status === 429 || res.status === 503) {
      const body = await res.text();
      const wait = Number(res.headers.get("retry-after"));
      const now = new Date();
      // The free tier's daily token quota resets at 00:00 UTC.
      const until = body.includes("free_daily_limit_exceeded")
        ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
        : Date.now() + (Number.isFinite(wait) && wait > 0 ? wait : 30) * 1000;
      cooldowns.set(model, until);
    }
    if (!res.ok) throw new Error(`munito ${res.status}`);
    const json = await res.json();
    return String(json?.choices?.[0]?.message?.content ?? "");
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json({ error: "unsupported media type" }, 415);
  if (declaresTooLarge(req)) return json({ error: "payload too large" }, 413);
  const wait = rateLimit(clientIp(req));
  if (wait) return json({ error: "too many requests" }, 429, { "Retry-After": String(wait) });

  const read = await readJsonBody(req);
  if ("status" in read) return json({ error: read.status === 413 ? "payload too large" : "bad request" }, read.status);
  const body = read.body as { action?: unknown; input?: unknown } | null;
  const action = body?.action as Action;
  if (!ACTIONS.includes(action)) return json({ error: "unknown action" }, 400);

  const clean = sanitizeInput(action, body?.input);
  if (!clean) return json({ error: "bad input" }, 400);
  if (action === "workshop") {
    const waitMore = workshopRateLimit(clientIp(req));
    if (waitMore) return json({ error: "too many requests" }, 429, { "Retry-After": String(waitMore) });
  }
  const enriched = await withOccupation(action, clean);
  if (!enriched) return json({ error: "bad input" }, 400);
  const input = withComposition(action, enriched);
  const generatedAt = new Date().toISOString();
  // Development only: return the raw attempts to the caller for prompt tuning.
  const debug = process.env.NODE_ENV !== "production" && req.headers.get("x-lacabina-debug") === "1";
  const attempts: { model?: string; raw?: string; error?: string; ms: number }[] = [];

  if (API_KEY) {
    // One model per attempt, three at most: the next one is tried when a model fails
    // or answers badly (invalid JSON, wrong language, placeholders...).
    const forced = debug ? req.headers.get("x-lacabina-model") : null;
    const chain = (forced ? [forced] : chainFor(action)).slice(0, TIMEOUTS.length);
    for (const [attempt, model] of chain.entries()) {
      const t0 = Date.now();
      try {
        const content = await callModel(model, systemPrompt(input), buildPrompt(action, input), TIMEOUTS[attempt]);
        let data: IO[typeof action][1] | null = null;
        try {
          data = validate(action, parseJson(content), input);
        } catch {}
        if (debug) attempts.push({ model, raw: content.slice(0, 4000), error: data ? undefined : "invalid", ms: Date.now() - t0 });
        if (data) return json({ data: completeAnswer(action, data, input), simulated: false, ...(SHOW_MODEL ? { model } : {}), generatedAt, ...(debug ? { debug: attempts } : {}) });
      } catch (e) {
        // Timeout or HTTP error: try the next model. No content is logged.
        if (debug) attempts.push({ model, error: String(e), ms: Date.now() - t0 });
      }
    }
  }
  const data = fallback(action, input);
  // Workshop: say why the prepared example is shown (no model connected, or no model answer passed the gate).
  if (action === "workshop" && API_KEY) (data as IO["workshop"][1]).prepared = "rebutjada";
  return json({ data, simulated: true, ...(SHOW_MODEL ? { model: null } : {}), generatedAt, ...(debug ? { debug: attempts } : {}) });
}
