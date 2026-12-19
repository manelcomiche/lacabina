// The journey as the person sees it: a main path of six steps (about MAIN_MINUTES minutes) and two
// optional detours. One source for the step numbers, names and honest times shown in the progress
// bar, the panel headings, the briefing, the home page and the passport, and for the Continue and
// back buttons of every step (nextAfter, prevBefore). The stamps and the metrics keep their own
// ids, some from an older version of the journey (see StampId in lib/data/passport.ts).
//
// The routes step is the heart of the journey: where the person wants to go (/destinacio) and the
// city map with the routes that leave from their job, with courses and the local employment
// service (/rutes). It is one step that spans two pages.
//
// Paths are the Catalan ones; the English texts are at the end (mainSteps,
// optionalSteps, stepLabelFor, nextAfterFor, countWord).

import type { StampId } from "./data";
import type { GameId } from "./games";
import { catalanPath, type Lang, type PagePath } from "./i18n";

export type JourneyProgress = { stamps: readonly StampId[]; log: readonly unknown[] };

/** The first page of each main step: a step missing in MAIN_EN fails typecheck. */
type MainPath = "/punt-de-partida" | "/lectura" | "/capital" | "/destinacio" | "/vol" | "/passaport";
/** Where each detour starts ("Més exercicis" lives on /vol). */
type OptionalPath = "/vol?exercicis" | "/taller";

type MainStep = {
  /** The page where the step starts. */
  path: MainPath;
  /** Further pages of the same step, in order (the routes step goes on from /destinacio to /rutes). */
  also?: PagePath[];
  /** Short name in the progress bar and the panel heading. */
  short: string;
  /** What the person does there, in one line (briefing, home page, manual). */
  does: string;
  /** Indicative minutes, all the pages of the step together. */
  min: number;
  done: (p: JourneyProgress) => boolean;
};

const has = (p: JourneyProgress, s: StampId) => p.stamps.includes(s);

const MAIN_STEPS: MainStep[] = [
  { path: "/punt-de-partida", short: "La teva feina", does: "Tries la teva ocupació i expliques què fas: el copilot proposa tasques i tu les corregeixes.", min: 4, done: (p) => has(p, "facturacio") },
  { path: "/lectura", short: "Cabina", does: "Per a cada tasca, què hi pot fer la IA i què continua sent teu, amb fonts públiques.", min: 3, done: (p) => has(p, "cabina") },
  { path: "/capital", short: "Competències", does: "Segelles el que ja saps fer i no consta al currículum.", min: 3, done: (p) => has(p, "capital") },
  {
    path: "/destinacio",
    also: ["/rutes"],
    short: "Rutes",
    does: "Dius on vols anar i mires al mapa els camins que surten de la teva feina, amb cursos i el servei d'ocupació del teu municipi.",
    min: 4,
    done: (p) => has(p, "ruta"),
  },
  { path: "/vol", short: "Simulador", does: "Un vol de pràctica: el copilot fa una tasca amb errors amagats i tu els busques.", min: 5, done: (p) => p.log.length > 0 },
  { path: "/passaport", short: "Passaport", does: "El teu perfil professional en PDF, amb un pla per a la setmana que ve.", min: 3, done: (p) => has(p, "aterratge") },
];

/** What the steps add up to (22 minutes today). */
const SUM = MAIN_STEPS.reduce((t, s) => t + s.min, 0);

/** The total as it is said to people ("uns 20 minuts"): the sum of the steps, rounded to five minutes. */
export const MAIN_MINUTES = Math.round(SUM / 5) * 5;

/** The number of main steps in words, for running text ("sis passos"). */
export const MAIN_COUNT_WORD = ["zero", "un", "dos", "tres", "quatre", "cinc", "sis", "set", "vuit"][MAIN_STEPS.length] ?? String(MAIN_STEPS.length);

type OptionalStep = { path: OptionalPath; short: string; does: string; time: string; done: (p: JourneyProgress) => boolean };

/** Detours: available from the menu, the simulator and the passport, never required. */
const OPTIONAL_STEPS: OptionalStep[] = [
  { path: "/vol?exercicis", short: "Més exercicis", does: "Dades que no s'han de donar a una IA, què delegar i com demanar-li les coses.", time: "5–10 min cadascun", done: (p) => p.stamps.some((s) => s.startsWith("g-") && s !== "g-taller") },
  { path: "/taller", short: "Taller de pilotatge", does: "Escriu tu la instrucció i mira què en fa un model d'IA de veritat.", time: "10–15 min", done: (p) => has(p, "g-taller") },
];

/** Optional pages reached by their own path ("Més exercicis" lives on /vol, a main step). */
const OPTIONAL_BY_PATH = { "/taller": "Taller de pilotatge" } satisfies Partial<Record<PagePath, string>>;

/** The entry of a dictionary keyed by page paths, for any path (undefined when it has none). */
const byPath = <T>(dict: Record<string, T>, path: string): T | undefined => dict[path];

/** The main step a page belongs to (its first page or one of its `also` pages), or -1 outside the main path. */
export function mainIndex(path: string): number {
  return MAIN_STEPS.findIndex((s) => s.path === path || !!s.also?.some((p) => p === path));
}

/** "Pas 4 de 6 · Rutes" (on /destinacio and on /rutes), "Opcional · Taller de pilotatge", or null outside the journey. */
export function stepLabel(path: string): { kind: "main"; n: number; of: number; name: string; min: number } | { kind: "optional"; name: string } | null {
  const i = mainIndex(path);
  if (i >= 0) return { kind: "main", n: i + 1, of: MAIN_STEPS.length, name: MAIN_STEPS[i].short, min: MAIN_STEPS[i].min };
  const optional = byPath(OPTIONAL_BY_PATH, path);
  return optional ? { kind: "optional", name: optional } : null;
}

/** Where to go on: the first main step not done yet, or the passport. */
function nextMain(p: JourneyProgress): MainStep {
  return MAIN_STEPS.find((s) => s.path !== "/passaport" && !s.done(p)) ?? MAIN_STEPS[MAIN_STEPS.length - 1];
}

/** Every page of the main path, in order: each step's first page, then its `also` pages. */
const JOURNEY_PATHS: string[] = MAIN_STEPS.flatMap((s) => [s.path, ...(s.also ?? [])]);

/** The words of the Continue button that leads to each page: one primary button per screen. */
const CONTINUE_TO = {
  "/lectura": "Continua: la cabina",
  "/capital": "Continua: les teves competències",
  "/destinacio": "Continua: on vols anar",
  "/rutes": "Mira les rutes",
  "/vol": "Continua: practica-ho",
  "/passaport": "Al passaport",
} satisfies Partial<Record<PagePath, string>>;

/** The next page of the main path and the label of its button, or null on the last one. */
function nextAfter(path: string): { path: string; label: string } | null {
  const i = JOURNEY_PATHS.indexOf(path);
  const to = i >= 0 ? JOURNEY_PATHS[i + 1] : undefined;
  return to ? { path: to, label: byPath(CONTINUE_TO, to) ?? `Continua: ${MAIN_STEPS[mainIndex(to)].short}` } : null;
}

/** The page the back link goes to: the previous page of the main path, or the home page before the first. */
export function prevBefore(path: string): string {
  const i = JOURNEY_PATHS.indexOf(path);
  return i > 0 ? JOURNEY_PATHS[i - 1] : "/";
}

/** Honest durations of the simulator exercises, as shown (the minutes logged stay those of lib/games.ts). */
export const EXERCISE_TIME: Record<GameId | "revisio" | "taller", string> = {
  revisio: "5 min",
  "g-seguretat": "3–5 min",
  "g-torre": "5–10 min",
  "g-instruccions": "5–10 min",
  taller: "10–15 min",
};

// ---------- English ----------
// The same steps in English, by path. A step missing here fails typecheck (Record over the same keys).

const MAIN_EN: Record<MainPath, { short: string; does: string }> = {
  "/punt-de-partida": { short: "Your job", does: "You choose your occupation and say what you do: the copilot suggests tasks and you correct them." },
  "/lectura": { short: "Cockpit", does: "For each task, what AI can do there and what is still yours, from public sources." },
  "/capital": { short: "Skills", does: "You stamp what you already know how to do and is not on your CV." },
  "/destinacio": {
    short: "Routes",
    does: "You say where you want to go and look on the map at the paths that lead on from your job, with courses and your town's employment service.",
  },
  "/vol": { short: "Simulator", does: "A practice flight: the copilot does a task with hidden mistakes and you look for them." },
  "/passaport": { short: "Passport", does: "Your professional profile as a PDF, with a plan for next week." },
};

const OPTIONAL_EN: Record<OptionalPath, { short: string; does: string; time: string }> = {
  "/vol?exercicis": { short: "More exercises", does: "Data you should not give an AI, what to delegate and how to ask it for things.", time: "5–10 min each" },
  "/taller": { short: "Piloting workshop", does: "Write the instruction yourself and see what a real AI model does with it.", time: "10–15 min" },
};

const OPTIONAL_BY_PATH_EN: Record<keyof typeof OPTIONAL_BY_PATH, string> = { "/taller": "Piloting workshop" };

/** The words of the Continue button in English, by the page it leads to (same keys as CONTINUE_TO). */
const CONTINUE_TO_EN: Record<keyof typeof CONTINUE_TO, string> = {
  "/lectura": "Continue: the cockpit",
  "/capital": "Continue: your skills",
  "/destinacio": "Continue: where you want to go",
  "/rutes": "See the routes",
  "/vol": "Continue: practise it",
  "/passaport": "To the passport",
};

/** The main steps with their texts in a language (paths stay the Catalan ones: links localise them). */
export function mainSteps(lang: Lang): MainStep[] {
  return lang === "ca" ? MAIN_STEPS : MAIN_STEPS.map((s) => ({ ...s, ...MAIN_EN[s.path] }));
}

/** The detours with their texts in a language. */
export function optionalSteps(lang: Lang): OptionalStep[] {
  return lang === "ca" ? OPTIONAL_STEPS : OPTIONAL_STEPS.map((s) => ({ ...s, ...OPTIONAL_EN[s.path] }));
}

/** stepLabel() for a URL in any language ("/en/routes" → "Step 4 of 6 · Routes"). */
export function stepLabelFor(path: string, lang: Lang): ReturnType<typeof stepLabel> {
  const catalan = catalanPath(path);
  const s = stepLabel(catalan);
  if (!s || lang === "ca") return s;
  if (s.kind === "main") return { ...s, name: MAIN_EN[MAIN_STEPS[s.n - 1].path].short };
  const name = byPath(OPTIONAL_BY_PATH_EN, catalan);
  return name ? { ...s, name } : s;
}

/** nextMain() with the texts in a language. */
export function nextMainFor(p: JourneyProgress, lang: Lang): MainStep {
  const s = nextMain(p);
  return lang === "ca" ? s : { ...s, ...MAIN_EN[s.path] };
}

/** nextAfter() with the button label in a language (the path stays the Catalan one). */
export function nextAfterFor(path: string, lang: Lang): { path: string; label: string } | null {
  const n = nextAfter(path);
  if (!n || lang === "ca") return n;
  const label = byPath(CONTINUE_TO_EN, n.path) ?? `Continue: ${MAIN_EN[MAIN_STEPS[mainIndex(n.path)].path].short}`;
  return { ...n, label };
}

/** The number of main steps in words, in a language ("sis" / "six"). */
export function countWord(lang: Lang): string {
  if (lang === "ca") return MAIN_COUNT_WORD;
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"][MAIN_STEPS.length] ?? String(MAIN_STEPS.length);
}
