// The only things LaCabina counts, shared by the client (lib/metrics.ts) and the
// server (app/api/metrics/route.ts). Each event takes one value from a closed list:
// no free text, no identifiers, no timestamps. The server only adds 1 to the
// counter "event:value" of the current day, so nothing can be linked to a person
// or to a journey. Each event maps to an indicator of section g of the study.

import { CATALOG_BY_ID, COMPETENCES, ROUTES, STAMPS, type StampId } from "./data";
import { ISCO_CODES } from "./isco-codes";
import { isEscoSkillId } from "./occupation-journey";

/** Kinds of planted error in the practice flights (the `kind` of each variant in lib/flights/). */
export const ERROR_KINDS = ["data", "xifra", "invencio", "decisio", "matis", "omissio", "destinatari", "altres"] as const;
export type ErrorKind = (typeof ERROR_KINDS)[number];

/** Practice flight number for this person: 1st, 2nd, 3rd, and 4th or later. */
const FLIGHT_ORDINALS = ["1", "2", "3", "4+"] as const;
type FlightOrdinal = (typeof FLIGHT_ORDINALS)[number];

const cross = <A extends string, B extends string>(as: readonly A[], bs: readonly B[]) => as.flatMap((a) => bs.map((b) => `${a}.${b}` as `${A}.${B}`));

const QUIZ_ANSWERS = ["encert", "error", "nosap"] as const;
const LIKERT = ["1", "2", "3", "4", "5"] as const;

export const EVENTS = {
  // Indicator "Corregeixen la llista de la IA".
  /** A task list proposed by the copilot: a real model or the prepared demo answer. */
  tasks_list: ["ia", "demo"],
  /** A copilot list once validated: with at least one change, or as proposed. */
  tasks_checked: ["corregida", "intacta"],
  /** Which kinds of change a validated copilot list had (one event per kind). */
  tasks_change: ["edita", "afegeix", "treu"],
  /** Any validated list, by where it came from. */
  tasks_validated: ["copilot", "cataleg"],
  // Indicator "Temps fins a la llista validada" (from opening «La teva feina», /punt-de-partida, to validating).
  tasks_time: ["lt2", "2-4", "4-8", "gt8"],

  // Reach beyond the pilot occupation: the ISCO-08 major group chosen at the start (one digit,
  // never the full code), or "cap" when the person goes on without choosing.
  occupation: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "cap"],

  // Indicator "Errors plantats detectats", by flight number and kind of error.
  flight_done: FLIGHT_ORDINALS,
  flight_planted: cross(FLIGHT_ORDINALS, ERROR_KINDS),
  flight_detected: cross(FLIGHT_ORDINALS, ERROR_KINDS),
  /** Correct lines flagged as wrong, by flight number (doubting is fine, but it keeps the rate honest). */
  flight_false_flag: FLIGHT_ORDINALS,

  // Indicator "Comprensió" (AI literacy, art. 4 AI Act): the workshop (/taller) was finished
  // after one instruction, or after rewriting it at least once.
  workshop_done: ["un-intent", "reescrit"],

  // Journeys completed by stage: the first time each stamp is earned on a device.
  stage: Object.keys(STAMPS) as StampId[],

  // Indicator "Comprensió del que l'eina NO pot fer" (final check, 5 questions).
  quiz_item: cross(["1", "2", "3", "4", "5"] as const, QUIZ_ANSWERS),
  quiz_total: ["0", "1", "2", "3", "4", "5"],

  // Indicator "Usabilitat" (SUS), in 10-point bands; "omes" = skipped.
  sus: ["0-49", "50-59", "60-69", "70-79", "80-89", "90-100", "omes"],

  // Emotional thermometer at the start (/punt-de-partida) and at the end (the landing on the
  // passport). The change is worked out on
  // the device and sent as a band (-2 means 2 or more steps down): the server never pairs answers.
  thermo_before: [...LIKERT, "omes"],
  thermo_after: [...LIKERT, "omes"],
  thermo_change: ["-2", "-1", "0", "+1", "+2"],

  // Expected impact "decisió informada" (arrive at guidance or training knowing what to learn):
  // how many steps (0–3) the final flight plan had the first time it was taken away (PDF or
  // calendar reminder), and how far ahead the reminder was set. Each once per device.
  plan_steps: ["0", "1", "2", "3"],
  plan_ics: ["2s", "1m", "3m"],
  // Same expected impact: a course link opened, by source (a dated SOC course, a training
  // entity of the Consorci, or a record of the hand-checked catalogue). Never which course.
  course_open: ["soc", "consorci", "cataleg"],
} as const satisfies Record<string, readonly string[]>;

export type MetricEvent = keyof typeof EVENTS;
export type MetricValue<E extends MetricEvent> = (typeof EVENTS)[E][number];
export type MetricHit = { e: MetricEvent | FlagEvent; v: string };

/** At most this many events in one request (a finished SUS + quiz is the biggest batch). */
export const MAX_EVENTS_PER_REQUEST = 24;

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** A known event and value. Flags ("Això no em quadra") are checked here by format; the server also checks they exist (lib/flag-targets.ts). */
export function isValidHit(e: unknown, v: unknown): e is MetricEvent | FlagEvent {
  if (typeof e !== "string" || typeof v !== "string") return false;
  if (has(EVENTS, e)) return (EVENTS[e as MetricEvent] as readonly string[]).includes(v);
  return parseFlag(e, v) !== null;
}

// ---------- "Això no em quadra" (components/FlagButton.tsx) ----------
// A person can point at one element of the public data that looks wrong: a task in «La teva
// feina» (/punt-de-partida), a reading in the cabin (/lectura), a skill in «Competències»
// (/capital) or a route (/rutes). It counts
// "flag_<kind>:<element>.<reason>": the element is the public ID of the data (an ILO task
// "5131-3", an ESCO skill UUID, a route "8332>5419", or an ID of the hand-made 4110
// catalogue), never anything about the person, and the reason comes from a closed list.
// There is no free text. The person's own occupation is NOT added: a task or a route ID
// already carries the code of the occupation it belongs to, and a skill is counted alone.
// Each element can be flagged once per device (remembered in lib/metrics.ts).

export const FLAG_REASONS = {
  task: ["traduccio", "no-feina", "no-entenc"],
  reading: ["lectura", "traduccio", "no-entenc"],
  skill: ["traduccio", "no-feina", "no-entenc"],
  route: ["sentit", "competencies", "nom"],
} as const satisfies Record<string, readonly string[]>;

export type FlagKind = keyof typeof FLAG_REASONS;
export type FlagReason<K extends FlagKind = FlagKind> = (typeof FLAG_REASONS)[K][number];
export type FlagEvent = `flag_${FlagKind}`;
type Flag = { kind: FlagKind; id: string; reason: FlagReason };

/** ILO task of the atlas: "<ISCO code>-<n>". */
export const ILO_TASK_ID = /^(\d{4})-([1-9]\d?)$/;
/** Automatic route: "<from ISCO code>><to ISCO code>". */
export const ROUTE_PAIR_ID = /^(\d{4})>(\d{4})$/;

/** A task of the atlas ("5131-3", of a known ISCO code) or of the hand-made 4110 catalogue. */
const isTaskTarget = (id: string) => {
  const m = ILO_TASK_ID.exec(id);
  return m ? ISCO_CODES.has(m[1]) : /^t-[a-z]{2,20}$/.test(id) && has(CATALOG_BY_ID, id);
};

/** Exact format of a flagged element, and whatever the shared data can confirm (4110 catalogue, competences and routes, ISCO codes). */
const IS_FLAG_TARGET: Record<FlagKind, (id: string) => boolean> = {
  task: isTaskTarget,
  reading: isTaskTarget,
  skill: (id) => isEscoSkillId(id) || (/^[a-zA-Z]{2,20}$/.test(id) && has(COMPETENCES, id)),
  route: (id) => {
    const m = ROUTE_PAIR_ID.exec(id);
    return m ? m[1] !== m[2] && ISCO_CODES.has(m[1]) && ISCO_CODES.has(m[2]) : /^r\d$/.test(id) && ROUTES.some((r) => r.id === id);
  },
};

/** "flag_<kind>" + "<element>.<reason>", or null if anything is off. */
export function parseFlag(e: unknown, v: unknown): Flag | null {
  if (typeof e !== "string" || typeof v !== "string" || !e.startsWith("flag_") || v.length > 64) return null;
  const kind = e.slice(5);
  if (!has(FLAG_REASONS, kind)) return null;
  const dot = v.lastIndexOf(".");
  const id = v.slice(0, dot);
  const reason = v.slice(dot + 1);
  if (dot < 1 || !(FLAG_REASONS[kind as FlagKind] as readonly string[]).includes(reason) || !IS_FLAG_TARGET[kind as FlagKind](id)) return null;
  return { kind: kind as FlagKind, id, reason: reason as FlagReason };
}

/** Band for the minutes it took to validate the task list. */
export function timeBand(ms: number): MetricValue<"tasks_time"> {
  const min = ms / 60_000;
  return min < 2 ? "lt2" : min < 4 ? "2-4" : min < 8 ? "4-8" : "gt8";
}

/** Band for a SUS score (0–100). */
export function susBand(score: number): MetricValue<"sus"> {
  if (score >= 90) return "90-100";
  if (score >= 80) return "80-89";
  if (score >= 70) return "70-79";
  if (score >= 60) return "60-69";
  if (score >= 50) return "50-59";
  return "0-49";
}

export function changeBand(before: number, after: number): MetricValue<"thermo_change"> {
  const d = Math.max(-2, Math.min(2, after - before));
  return (d > 0 ? `+${d}` : String(d)) as MetricValue<"thermo_change">;
}

export function flightOrdinal(n: number): FlightOrdinal {
  return n <= 1 ? "1" : n === 2 ? "2" : n === 3 ? "3" : "4+";
}
