// Request guards for the public copilot and metrics endpoints: input sanitising,
// same-origin check and a per-IP rate limit. The limiter is in memory, so on Vercel it is
// per function instance (in the self-hosted image, per container): enough to
// stop casual abuse of the API key in a beta. For stronger guarantees add a
// Vercel Firewall rate-limit rule as well.

import { clientIpFromForwardedFor } from "./client-ip";
import { COMPETENCES, FLIGHT_BY_ID, type CompetenceId, type FlightId } from "./data";
import type { Action, IO } from "./copilot";
import { ISCO_CODES } from "./isco-codes";
import type { Lang } from "./i18n";
import { ILO_TASK_ID } from "./metrics-events";
import { generalIsco, isEscoSkillId } from "./occupation-journey";
import { redact } from "./pii";
import { MAX_INSTRUCTION, MIN_INSTRUCTION, WORKSHOP_BY_ID } from "./workshop";

/** Request bodies are small JSON objects: anything bigger is refused (413). */
const MAX_BODY_BYTES = 8 * 1024;

/** What the copilot accepts of each action's fields: longer strings are cut, extra list items dropped. */
const LIMITS = {
  tasks: { text: 2000, minText: 3 },
  explain: { taskId: 40, text: 160 },
  profile: { tasks: 12, task: 120, competences: 12, competence: 40, skills: 20, skill: 36, destination: 120, route: 120, meanings: 8, meaning: 60, flights: 200 },
  flight: { flightId: 40 },
  workshop: { caseId: 40, instruction: MAX_INSTRUCTION, minInstruction: MIN_INSTRUCTION },
} as const satisfies Record<Action, Record<string, number>>;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
const strList = (v: unknown, maxItems: number, maxLen: number) =>
  Array.isArray(v) ? v.map((x) => str(x, maxLen)).filter(Boolean).slice(0, maxItems) : [];
/** An ISCO code of the atlas that switches on the general mode (not 4110), or undefined. */
const iscoOf = (v: unknown) => {
  const code = generalIsco(str(v, 4));
  return code && ISCO_CODES.has(code) ? code : undefined;
};

type Sanitizer<A extends Action> = (v: Record<string, unknown>, lang: Lang) => IO[A][0] | null;

// One sanitizer per action. `isco` only names the occupation: its tasks and skills are read on
// the server (app/api/copilot/route.ts), never taken from the request.
const SANITIZE: { [A in Action]: Sanitizer<A> } = {
  tasks: (v, lang) => {
    const text = redact(str(v.text, LIMITS.tasks.text), lang).text;
    const isco = iscoOf(v.isco);
    return text.length >= LIMITS.tasks.minText ? { text, ...(isco ? { isco } : {}) } : null;
  },
  explain: (v, lang) => {
    const taskId = str(v.taskId, LIMITS.explain.taskId);
    const text = redact(str(v.text, LIMITS.explain.text), lang).text;
    const isco = iscoOf(v.isco);
    // General mode: the task must be an ILO task of that occupation ("5131-4").
    if (isco && !(ILO_TASK_ID.test(taskId) && taskId.startsWith(`${isco}-`))) return null;
    return taskId && text ? { taskId, text, ...(isco ? { isco } : {}) } : null;
  },
  profile: (v, lang) => {
    const L = LIMITS.profile;
    const competences = strList(v.competences, L.competences, L.competence).filter((c): c is CompetenceId => c in COMPETENCES);
    const isco = iscoOf(v.isco);
    const skills = isco ? [...new Set(strList(v.skills, L.skills, L.skill).filter(isEscoSkillId))] : [];
    return {
      ...(isco ? { isco, skills } : {}),
      tasks: strList(v.tasks, L.tasks, L.task).map((t) => redact(t, lang).text),
      competences: [...new Set(competences)],
      destination: str(v.destination, L.destination) || undefined,
      route: str(v.route, L.route) || undefined,
      meanings: strList(v.meanings, L.meanings, L.meaning),
      flights: Math.max(0, Math.min(L.flights, Math.floor(Number(v.flights) || 0))),
    };
  },
  flight: (v) => {
    const flightId = str(v.flightId, LIMITS.flight.flightId) as FlightId;
    return FLIGHT_BY_ID[flightId] ? { flightId } : null;
  },
  // Only a known case id and the instruction: the document comes from the server, so the
  // endpoint cannot be turned into a general-purpose chat.
  workshop: (v, lang) => {
    const caseId = str(v.caseId, LIMITS.workshop.caseId);
    const instruction = redact(str(v.instruction, LIMITS.workshop.instruction), lang).text;
    return WORKSHOP_BY_ID[caseId] && instruction.length >= LIMITS.workshop.minInstruction ? { caseId, instruction } : null;
  },
};

/** Returns a clean, bounded input for the action, or null if it is unusable. */
export function sanitizeInput<A extends Action>(action: A, raw: unknown): IO[A][0] | null {
  const v = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  // The page language: only "en" is accepted; anything else means Catalan, as before.
  const en = v.lang === "en";
  const sanitize: Sanitizer<A> = SANITIZE[action];
  const out = sanitize(v, en ? "en" : "ca");
  return out && en ? { ...out, lang: "en" as const } : out;
}

/** The request declares a body over MAX_BODY_BYTES: refuse it before doing anything else. */
export function declaresTooLarge(req: Request): boolean {
  return Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES;
}

/**
 * The JSON body of a request, or the status to answer instead: 413 when it is over
 * MAX_BODY_BYTES (whatever it declared), 400 when it cannot be read or is not JSON.
 */
export async function readJsonBody(req: Request): Promise<{ body: unknown } | { status: 400 | 413 }> {
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return { status: 400 };
  }
  if (raw.length > MAX_BODY_BYTES) return { status: 413 };
  try {
    return { body: JSON.parse(raw) as unknown };
  } catch {
    return { status: 400 };
  }
}

/** Browsers always send Origin on cross-site POSTs; reject the ones that are not ours. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin navigations, server-to-server and curl
  try {
    const o = new URL(origin).host;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    const extra = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    return o === host || extra.some((e) => { try { return new URL(e).host === o; } catch { return false; } });
  } catch {
    return false;
  }
}

const WINDOW_MS = 10 * 60 * 1000;

/**
 * The visitor's IP for the rate limiter: the right-most `X-Forwarded-For` entry
 * that is neither Cloudflare nor a private network (see lib/client-ip.ts), or
 * `unknown`. On Vercel the header carries only the client's address; behind
 * Cloudflare + Traefik it is `<visitor>, <cloudflare edge>`. The left-most entry
 * and `X-Real-IP` are never read: a client can forge the first, and behind
 * Cloudflare the second is the edge node.
 */
export function clientIp(req: Request): string {
  return clientIpFromForwardedFor(req.headers.get("x-forwarded-for")) ?? "unknown";
}

/** Sliding-window limiter with its own memory. Returns seconds to wait, or 0 when allowed. */
function createRateLimit(limit: number) {
  const hits = new Map<string, number[]>();
  return (ip: string, now = Date.now()): number => {
    const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
    if (list.length >= limit) {
      hits.set(ip, list);
      return Math.ceil((WINDOW_MS - (now - list[0])) / 1000);
    }
    list.push(now);
    hits.set(ip, list);
    if (hits.size > 5000) {
      // Bound memory: drop the oldest entries.
      for (const k of [...hits.keys()].slice(0, 1000)) hits.delete(k);
    }
    return 0;
  };
}

// Copilot: requests per IP per 10 minutes.
export const rateLimit = createRateLimit(Number(process.env.COPILOT_RATE_LIMIT ?? 40));
// The workshop sends free instructions, so on top of that it gets half the budget
// (20 per 10 minutes by default): enough for a person rewriting several times.
export const workshopRateLimit = createRateLimit(Math.max(1, Math.floor(Number(process.env.COPILOT_RATE_LIMIT ?? 40) / 2)));
// Metrics: a class of 18 people behind one school router sends a few hundred requests per session.
export const metricsRateLimit = createRateLimit(Number(process.env.METRICS_RATE_LIMIT ?? 600));
