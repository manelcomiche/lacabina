// What each copilot action receives and answers, shared by the API route, the client and the
// pages. The inputs are sanitised on the server (lib/api-guard.ts) before any of this runs.

import type { CompetenceId, ComposedLine, FlightId, FlightLine } from "../data";
import type { Lang } from "../i18n";

export type Action = "tasks" | "explain" | "profile" | "flight" | "workshop";

// General mode (any occupation but ISCO 4110): the client sends only the ISCO code (`isco`);
// the server reads that occupation's ILO tasks from our own atlas and adds them as `occ`
// (lib/occupation-server.ts). A task or skill list sent by the client is never used.
/** An occupation's ILO WP140 tasks, with their 2025 scores as published. Filled on the server. */
export type OccContext = { code: string; title: string; titleEn: string; tasks: { id: string; ca: string; en: string; score: number }[] };

/** "en": the page is in English and the copilot answers in English. Absent: Catalan, as before. */
type WithLang = { lang?: "en" };

export type TasksIn = WithLang & { text: string; isco?: string; occ?: OccContext };
/** `matches`: ids of the 4110 catalogue ("t-correu") or, in the general mode, ILO task ids ("5131-4"). */
type TasksOut = { matches: string[]; extra: string[] };
/** `taskId`: a 4110 catalogue id, or an ILO task id of the `isco` occupation in the general mode. */
export type ExplainIn = WithLang & { taskId: string; text: string; isco?: string; occ?: OccContext };
export type ExplainOut = { explanation: string };
/**
 * `skills`: ESCO skill ids (UUID) the person confirmed, in the general mode. The server keeps
 * only the ones of the `isco` occupation and puts their labels in `escoNames`.
 */
export type ProfileIn = WithLang & {
  tasks: string[];
  competences: CompetenceId[];
  destination?: string;
  route?: string;
  meanings: string[];
  flights: number;
  isco?: string;
  skills?: string[];
  occ?: OccContext;
  escoNames?: { label: string; knowledge: boolean }[];
};
export type ProfileOut = { headline: string; about: string; cv: string[] };
// `composed` is filled in on the server (random pick of planted errors).
export type FlightIn = WithLang & { flightId: FlightId; composed?: ComposedLine[] };
type FlightOut = { lines: FlightLine[] };
// Taller de pilotatge: the document is looked up on the server from `caseId`, never sent by the client.
export type WorkshopIn = WithLang & { caseId: string; instruction: string };
/**
 * `offTopic`: the model said the instruction has nothing to do with the document.
 * `prepared`: a hand-written answer, not the model's: "demo" (no model connected or
 * offline) or "rebutjada" (no model answer passed the quality gate).
 */
type WorkshopOut = { result: string; offTopic?: boolean; prepared?: "demo" | "rebutjada" };

export type IO = {
  tasks: [TasksIn, TasksOut];
  explain: [ExplainIn, ExplainOut];
  profile: [ProfileIn, ProfileOut];
  flight: [FlightIn, FlightOut];
  workshop: [WorkshopIn, WorkshopOut];
};

export type CopilotResponse<A extends Action> = {
  data: IO[A][1];
  simulated: boolean;
  /** The model that answered (null: a prepared answer). Only sent outside production. */
  model?: string | null;
  generatedAt: string;
};

/**
 * What an action defines, in Catalan and in English: the prompt for the model, the quality gate
 * for its answer (the answer, polished, or null to try the next model) and the prepared answer
 * (demo mode, or when no model answer passes the gate).
 */
export type ActionSpec<A extends Action> = {
  prompt: (input: IO[A][0], lang: Lang) => string;
  validate: (value: Record<string, unknown>, input: IO[A][0] | undefined, lang: Lang) => IO[A][1] | null;
  fallback: (input: IO[A][0], lang: Lang) => IO[A][1];
  /** Adds to an answer that passed the gate what the app knows for sure (see completeAnswer). */
  complete?: (answer: IO[A][1], input: IO[A][0], lang: Lang) => IO[A][1];
};
