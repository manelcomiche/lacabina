// The copilot, shared by the API route and the client: prompts, validation of the model's
// output (the quality gate) and deterministic prepared answers. The prepared answers keep the
// prototype fully usable without an API key (demo mode) or when a free model misbehaves.
//
// Each action lives in its own file, in Catalan and in English (./tasks.ts, ./explain.ts,
// ./profile.ts, ./flight.ts, ./workshop.ts); the rules of the gate are in ./gate.ts. A request
// carries `lang: "en"` on the pages under /en; without it everything is Catalan. Same rules in
// both languages: the model maps, explains and rewords; every figure comes from the sources and
// is checked; the gate rejects other languages, placeholders and invented figures.

import { langOf } from "./context";
import { explain } from "./explain";
import { flight } from "./flight";
import { profile } from "./profile";
import { systemMessage } from "./system";
import { tasks } from "./tasks";
import type { Action, ActionSpec, IO } from "./types";
import { workshop } from "./workshop";

export { occContext } from "./context";
export { parseJson } from "./gate";
export { MODEL_CHAINS } from "./models";
export type { Action, CopilotResponse, IO } from "./types";

const ACTIONS: { [A in Action]: ActionSpec<A> } = { tasks, explain, profile, flight, workshop };

/** The action's definition, or undefined for a name that is not an action. */
const specOf = <A extends Action>(action: A): ActionSpec<A> | undefined => (Object.prototype.hasOwnProperty.call(ACTIONS, action) ? ACTIONS[action] : undefined);

/** The system message in the request's language. */
export const systemPrompt = (input: unknown) => systemMessage(langOf(input));

export function buildPrompt<A extends Action>(action: A, input: IO[A][0]): string {
  return specOf(action)?.prompt(input, langOf(input)) ?? "";
}

/** The model's answer, polished, if it passes the quality gate; null to try the next model. */
export function validate<A extends Action>(action: A, value: unknown, input?: IO[A][0]): IO[A][1] | null {
  if (!value || typeof value !== "object") return null;
  return specOf(action)?.validate(value as Record<string, unknown>, input, langOf(input)) ?? null;
}

/**
 * A model's answer that passed the gate, completed with what the app knows for sure: for
 * "tasks" (4110 catalogue), what the keyword detector also finds; for "profile", the practice
 * sentence and the chosen route, which the model must not reword into invented experience.
 */
export function completeAnswer<A extends Action>(action: A, answer: IO[A][1], input: IO[A][0]): IO[A][1] {
  return specOf(action)?.complete?.(answer, input, langOf(input)) ?? answer;
}

/** The prepared answer (demo mode, offline, or no model answer passed the gate). */
export function fallback<A extends Action>(action: A, input: IO[A][0]): IO[A][1] {
  const spec = specOf(action);
  if (!spec) throw new Error("unknown action");
  return spec.fallback(input, langOf(input));
}
