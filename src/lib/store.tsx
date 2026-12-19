"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GAME_BY_ID, type GameId } from "./games";
import { CATALOG_BY_ID, COMPETENCES, dataFor, DEMO_YESTERDAY, DESTINATIONS, FLIGHT_BY_ID, ROUTES, STAMPS, type CompetenceId, type DestinationId, type FlightId, type Mission, type Origin, type StampId } from "./data";
import { messages, type Lang } from "./i18n";
import { useLang } from "./lang-context";
import { ISCO_CODES } from "./isco-codes";
import { iloLevel, type Level } from "./instruments";
import { ILO_TASK_ID } from "./metrics-events";
import { ESCO_SKILL_PREFIX, isEscoSkillId, PILOT_ISCO, shortLabel } from "./occupation-journey";
import { capFirst, isAutoRouteId } from "./occupation-routes";
import { downloadFile } from "./files";
import { EMPTY_PLAN, planExport, planIsco, sanitizePlan, type FlightPlan } from "./flight-plan";
import { setMetricsDemo, track } from "./metrics";
import { clearJourneyData, DISPLAY_PREFERENCES, readStored, STORAGE_KEYS, writeStored } from "./storage";
import { WORKSHOP_ID } from "./workshop";

// Everything lives in this browser only (localStorage, lib/storage.ts). No account, no server
// copy, nothing a third party can read. «Esborra-ho tot» really wipes it.

/**
 * A task of the person's list. `catalogId`: a task of the detailed ISCO 4110 catalogue (lib/data/catalog.ts).
 * `ilo`: in the general mode, the ILO WP140 task it comes from ("5131-4"), with its score copied
 * from the atlas only for the 3D gauges; the cabin always reads the score from the atlas.
 */
export type UserTask = { id: string; text: string; origin: Origin; catalogId?: string; ilo?: string; score?: number; kept: boolean };
/** An ESCO skill the person confirmed on /capital (general mode). `official`: the label is ESCO's Spanish one (no Catalan label). */
export type EscoPick = { id: string; label: string; official: boolean; en: string; knowledge: boolean };
export const escoUri = (p: Pick<EscoPick, "id">) => ESCO_SKILL_PREFIX + p.id;
// `flightId` is a practice flight, a simulator game or the workshop (/taller).
type LogEntry = { date: string; flightId: FlightId | GameId | typeof WORKSHOP_ID; min: number; ai: boolean };
/** Where a text came from: a model (`simulated` false) or a prepared answer. `model` is only known outside production. */
export type AiMeta = { model?: string | null; simulated: boolean; at: string };

/**
 * The data-model attribute that marks a generated text in the page: the model outside production,
 * "demostracio" for a prepared answer, and none for a model's answer in production.
 */
export const modelAttr = (meta: AiMeta | null | undefined): string | undefined => meta?.model ?? (meta && !meta.simulated ? undefined : "demostracio");

type Profile = { name: string; headline: string; about: string; cv: string[]; meta: AiMeta | null };

type State = {
  /** ISCO-08 unit group chosen on the home page or /punt-de-partida, or null (not chosen: the detailed 4110 mode). */
  occupation: string | null;
  /** The occupation question was answered (chosen or skipped), so /punt-de-partida goes on to the tasks. */
  occupationAsked: boolean;
  checklist: string[];
  yesterday: string;
  tasks: UserTask[];
  tasksMeta: AiMeta | null;
  confirmed: CompetenceId[];
  /** ESCO skills confirmed in the general mode (the 4110 mode uses `confirmed`). */
  escoSkills: EscoPick[];
  destination: DestinationId | null;
  meanings: string[];
  route: string | null;
  /** Title of an automatic route (isco-<code>), kept for the passport; hand-made routes have their own. */
  routeName: string | null;
  missions: Record<string, string[]>;
  log: LogEntry[];
  stamps: StampId[];
  explanations: Record<string, { text: string } & AiMeta>;
  profile: Profile;
  /** The final flight plan (/passaport): one step per kind, chosen by the person, ids only. */
  flightPlan: FlightPlan;
  literacyDone: boolean;
  /** Onboarding cards already dismissed (per screen). */
  seen: string[];
  largeText: boolean;
  motion: boolean;
  threeD: boolean;
};

const EMPTY: State = {
  occupation: null,
  occupationAsked: false,
  checklist: [],
  yesterday: "",
  tasks: [],
  tasksMeta: null,
  confirmed: [],
  escoSkills: [],
  destination: null,
  meanings: [],
  route: null,
  routeName: null,
  missions: {},
  log: [],
  stamps: [],
  explanations: {},
  profile: { name: "", headline: "", about: "", cv: [], meta: null },
  flightPlan: EMPTY_PLAN,
  literacyDone: false,
  seen: [],
  largeText: false,
  motion: true,
  threeD: true,
};

const demoTask = (catalogId: string, kept = true): UserTask => ({ id: catalogId, text: CATALOG_BY_ID[catalogId].text, origin: "ia", catalogId, kept });

/**
 * A task as shown in a language. Tasks from the 4110 catalogue or the ILO list are saved with the
 * text of the language they were picked in: while that text is still the source wording (in
 * either language) they follow the page language; once the person edits them, their words are
 * kept. What the person wrote (or a task the copilot added outside the list) is shown as written.
 */
export function taskLabel(t: UserTask, lang: Lang, occ?: { tasks: { id: string; ca: string; en: string }[] } | null): string {
  const src = t.catalogId
    ? { ca: dataFor("ca").CATALOG_BY_ID[t.catalogId]?.text, en: dataFor("en").CATALOG_BY_ID[t.catalogId]?.text }
    : t.ilo && occ
      ? occ.tasks.find((x) => x.id === t.ilo)
      : undefined;
  return src?.ca && src.en && (t.text === src.ca || t.text === src.en) ? src[lang] : t.text;
}

// A filled-in journey, used for demos and the screenshots in the study.
const DEMO_STATE: State = {
  ...EMPTY,
  occupation: PILOT_ISCO,
  occupationAsked: true,
  checklist: ["ia", "dades", "local"],
  yesterday: DEMO_YESTERDAY,
  tasks: [
    demoTask("t-consultes"),
    demoTask("t-acta"),
    demoTask("t-registres"),
    demoTask("t-incidencies"),
    demoTask("t-correu", false),
    { id: "u1", text: "Atendre una clienta que venia molesta", origin: "persona", kept: true },
  ],
  tasksMeta: { model: null, simulated: true, at: "2026-10-15T09:00:00Z" },
  confirmed: ["incidencies", "criteri", "client", "precisio"],
  destination: "d4",
  meanings: ["Més estabilitat", "Aprendre coses noves"],
  route: "r2",
  missions: { r2: ["m1"] },
  log: [
    { date: "06/10/2026", flightId: "f-client", min: 15, ai: false },
    { date: "09/10/2026", flightId: "f-registre", min: 15, ai: false },
    { date: "13/10/2026", flightId: "f-acta", min: 30, ai: false },
  ],
  stamps: ["embarcament", "facturacio", "cabina", "capital", "destinacio", "ruta", "f-client", "f-registre", "f-acta"],
  profile: {
    name: "",
    headline: "Professional d'administració · resolc incidències i detecto errors en dades · practicant amb IA",
    about:
      "Faig la feina d'oficina que no surt en cap descripció de lloc de treball: atendre clients, tancar incidències amb proveïdors i vigilar que les dades quadrin. Ara practico la supervisió de textos fets amb IA i exploro l'atenció a la ciutadania.",
    cv: [
      COMPETENCES.incidencies.cv,
      COMPETENCES.precisio.cv,
      COMPETENCES.client.cv,
      COMPETENCES.revisarIA.cv,
    ],
    meta: { model: null, simulated: true, at: "2026-10-15T09:00:00Z" },
  },
  // An example plan, as a person could pick it from the lists of the passport.
  flightPlan: { aprendre: "soc-cercador-cursos", practicar: "taller", parlar: "soc" },
};

/** The example journey in English: the same choices, with English texts. */
function demoStateEn(): State {
  const d = dataFor("en");
  return {
    ...DEMO_STATE,
    yesterday: d.DEMO_YESTERDAY,
    tasks: DEMO_STATE.tasks.map((t) =>
      t.catalogId ? { ...t, text: d.CATALOG_BY_ID[t.catalogId].text } : t.id === "u1" ? { ...t, text: "Serving a customer who arrived upset" } : t,
    ),
    profile: {
      ...DEMO_STATE.profile,
      headline: "Administration professional · I resolve incidents and spot errors in data · practising with AI",
      about:
        "I do the office work that never appears in a job description: serving customers, closing incidents with suppliers and making sure the data adds up. I'm now practising how to supervise texts written with AI and exploring public service roles.",
      cv: [d.COMPETENCES.incidencies.cv, d.COMPETENCES.precisio.cv, d.COMPETENCES.client.cv, d.COMPETENCES.revisarIA.cv],
    },
  };
}

const demoState = (lang: Lang): State => (lang === "en" ? demoStateEn() : DEMO_STATE);

// Saved state comes from the browser and may be from an older version of the
// app: keep only well-formed values and ids that still exist, so a stale or
// tampered entry can never crash a page.

/** How much of a saved journey is kept: more than any real use needs, so a tampered entry stays small. */
const LIMITS = {
  /** Characters of a saved text, and of one item of a list of texts. */
  text: 4000,
  listItem: 2000,
  tasks: 40,
  log: 500,
  /** Minutes of one logbook entry. */
  entryMinutes: 600,
  /** Routes with missions ticked, and missions per route. */
  missionRoutes: 60,
  missions: 20,
  escoSkills: 60,
  escoLabel: 200,
  explanation: 1000,
  routeName: 160,
  name: 80,
  cv: 10,
  checklist: 10,
  confirmed: 40,
  meanings: 20,
  stamps: 40,
  seen: 20,
} as const;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const strs = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, LIMITS.listItem)).slice(0, max) : []);
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v.slice(0, LIMITS.text) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const meta = (v: unknown): AiMeta | null =>
  isObj(v) && typeof v.simulated === "boolean" ? { model: typeof v.model === "string" ? v.model : null, simulated: v.simulated, at: str(v.at) } : null;

/** The display settings of a state: they survive «Esborra-ho tot» and the example journey (lib/storage.ts). */
const displayPreferences = (s: State): Pick<State, (typeof DISPLAY_PREFERENCES)[number]> => ({ largeText: s.largeText, motion: s.motion, threeD: s.threeD });

const isRouteId = (v: unknown): v is string => typeof v === "string" && (ROUTES.some((r) => r.id === v) || isAutoRouteId(v));

function loadState(raw: unknown): State {
  if (!isObj(raw)) return EMPTY;
  const occupation = typeof raw.occupation === "string" && ISCO_CODES.has(raw.occupation) ? raw.occupation : null;
  const tasks: UserTask[] = Array.isArray(raw.tasks)
    ? raw.tasks
        .filter(isObj)
        .filter((t) => typeof t.id === "string" && typeof t.text === "string")
        .map((t) => ({
          id: t.id as string,
          text: str(t.text),
          origin: (t.origin === "ia" || t.origin === "font" ? t.origin : "persona") as Origin,
          catalogId: typeof t.catalogId === "string" && CATALOG_BY_ID[t.catalogId] ? t.catalogId : undefined,
          ...(typeof t.ilo === "string" && ILO_TASK_ID.test(t.ilo) && occupation && t.ilo.startsWith(`${occupation}-`)
            ? { ilo: t.ilo, ...(typeof t.score === "number" && t.score >= 0 && t.score <= 1 ? { score: t.score } : {}) }
            : {}),
          kept: bool(t.kept, true),
        }))
        .slice(0, LIMITS.tasks)
    : [];
  const log: LogEntry[] = Array.isArray(raw.log)
    ? raw.log
        .filter(isObj)
        .filter((l) => typeof l.flightId === "string" && ((FLIGHT_BY_ID as Record<string, unknown>)[l.flightId] || (GAME_BY_ID as Record<string, unknown>)[l.flightId] || l.flightId === WORKSHOP_ID))
        .map((l) => ({ date: str(l.date), flightId: l.flightId as LogEntry["flightId"], min: Math.max(0, Math.min(LIMITS.entryMinutes, Number(l.min) || 0)), ai: bool(l.ai, false) }))
        .slice(0, LIMITS.log)
    : [];
  const missions: Record<string, string[]> = {};
  if (isObj(raw.missions))
    for (const [k, v] of Object.entries(raw.missions).slice(0, LIMITS.missionRoutes)) if (isRouteId(k) && Array.isArray(v)) missions[k] = strs(v, LIMITS.missions);
  const escoSkills: EscoPick[] = Array.isArray(raw.escoSkills)
    ? raw.escoSkills
        .filter(isObj)
        .filter((k) => typeof k.id === "string" && isEscoSkillId(k.id) && typeof k.label === "string")
        .map((k) => ({ id: k.id as string, label: str(k.label).slice(0, LIMITS.escoLabel), official: bool(k.official, false), en: str(k.en).slice(0, LIMITS.escoLabel), knowledge: bool(k.knowledge, false) }))
        .slice(0, LIMITS.escoSkills)
    : [];
  const explanations: State["explanations"] = {};
  if (isObj(raw.explanations))
    for (const [k, v] of Object.entries(raw.explanations)) {
      const m = meta(v);
      if (m && isObj(v) && typeof v.text === "string") explanations[k] = { ...m, text: v.text.slice(0, LIMITS.explanation) };
    }
  const p = isObj(raw.profile) ? raw.profile : {};
  return {
    occupation,
    occupationAsked: bool(raw.occupationAsked, false) || !!occupation,
    checklist: strs(raw.checklist, LIMITS.checklist),
    yesterday: str(raw.yesterday),
    tasks,
    tasksMeta: meta(raw.tasksMeta),
    confirmed: strs(raw.confirmed, LIMITS.confirmed).filter((c): c is CompetenceId => c in COMPETENCES),
    escoSkills: [...new Map(escoSkills.map((k) => [k.id, k])).values()],
    destination: DESTINATIONS.find((d) => d.id === raw.destination)?.id ?? null,
    meanings: strs(raw.meanings, LIMITS.meanings),
    route: isRouteId(raw.route) ? raw.route : null,
    routeName: isRouteId(raw.route) && isAutoRouteId(raw.route) && typeof raw.routeName === "string" ? raw.routeName.slice(0, LIMITS.routeName) : null,
    missions,
    log,
    stamps: [...new Set(strs(raw.stamps, LIMITS.stamps).filter((x): x is StampId => x in STAMPS))],
    explanations,
    profile: { name: str(p.name).slice(0, LIMITS.name), headline: str(p.headline), about: str(p.about), cv: strs(p.cv, LIMITS.cv), meta: meta(p.meta) },
    flightPlan: sanitizePlan(raw.flightPlan),
    literacyDone: bool(raw.literacyDone, false),
    seen: strs(raw.seen, LIMITS.seen),
    largeText: bool(raw.largeText, false),
    motion: bool(raw.motion, true),
    threeD: bool(raw.threeD, true),
  };
}

type Ctx = State & {
  ready: boolean;
  /** Showing the example journey (?demo); nothing is saved. */
  demo: boolean;
  lastStamp: StampId | null;
  set: <K extends keyof State>(key: K, value: State[K]) => void;
  update: (fn: (s: State) => Partial<State>) => void;
  earn: (stamp: StampId) => void;
  clearLastStamp: () => void;
  wipe: () => void;
  loadDemo: () => void;
  exportJson: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

/** The notes and file name of «Exporta les meves dades» (the JSON keys are the same in every language). */
const EXPORT_TEXT = messages({
  ca: {
    app: "LaCabina · passaport i quadern de vol",
    note: "Aquest fitxer és teu. LaCabina no en guarda cap còpia.",
    escoReference: (official: boolean) => `ESCO v1.2.1${official ? " · etiqueta oficial en castellà" : ""}`,
    file: "passaport-lacabina.json",
  },
  en: {
    app: "LaCabina · passport and logbook",
    note: "This file is yours. LaCabina keeps no copy of it.",
    escoReference: () => "ESCO v1.2.1 · official English label",
    file: "lacabina-passport.json",
  },
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const lang = useLang();
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);
  const [lastStamp, setLastStamp] = useState<StampId | null>(null);
  // ?demo shows an example journey kept in memory only: it never overwrites real data.
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    let isDemo = false;
    try {
      isDemo = new URLSearchParams(window.location.search).has("demo");
    } catch {}
    let saved: unknown = null;
    try {
      saved = JSON.parse(readStored(STORAGE_KEYS.journey) ?? "null");
    } catch {}
    const base = loadState(saved);
    // First visit: respect the system "reduce motion" setting.
    if (!saved) {
      try {
        base.motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      } catch {}
    }
    setDemo(isDemo);
    setState(isDemo ? { ...demoState(lang), ...displayPreferences(base) } : base);
    setReady(true);
    // The language never changes inside a page: each language has its own root layout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.large = state.largeText ? "1" : "0";
    document.documentElement.dataset.motion = state.motion ? "1" : "0";
    setMetricsDemo(demo);
    if (demo) return;
    writeStored(STORAGE_KEYS.journey, JSON.stringify(state));
  }, [state, ready, demo]);

  const set = useCallback(<K extends keyof State>(key: K, value: State[K]) => setState((s) => ({ ...s, [key]: value })), []);
  const update = useCallback((fn: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...fn(s) })), []);

  const stateRef = useRef(state);
  stateRef.current = state;
  const earn = useCallback((stamp: StampId) => {
    if (stateRef.current.stamps.includes(stamp)) return;
    // Journeys completed by stage: the first time a stamp is earned on this device.
    track("stage", stamp);
    setLastStamp(stamp);
    setState((s) => (s.stamps.includes(stamp) ? s : { ...s, stamps: [...s.stamps, stamp] }));
  }, []);

  const wipe = useCallback(() => {
    clearJourneyData();
    setDemo(false);
    setState((s) => ({ ...EMPTY, ...displayPreferences(s) }));
  }, []);

  const loadDemo = useCallback(() => {
    setDemo(true);
    setState((s) => ({ ...demoState(lang), ...displayPreferences(s) }));
  }, [lang]);
  const clearLastStamp = useCallback(() => setLastStamp(null), []);

  const exportJson = useCallback(() => {
    // Art. 50(2) AI Act: every AI-originated item carries machine-readable provenance.
    // The keys stay the same in every language (the file is machine-readable); only the notes change.
    const en = lang === "en";
    const t = EXPORT_TEXT[lang];
    const payload = {
      app: t.app,
      exportat: new Date().toISOString(),
      nota: t.note,
      ...(en ? { idioma: "en" } : {}),
      perfil: {
        nom: state.profile.name || null,
        titular: state.profile.headline,
        extracte: state.profile.about,
        frases_cv: state.profile.cv,
        generat_per_ia: !!state.profile.meta && !state.profile.meta.simulated,
        model: state.profile.meta?.model ?? null,
        revisat_per_la_persona: true,
      },
      ocupacio: state.occupation ? { isco_08: state.occupation, triada_per_la_persona: true } : null,
      tasques: state.tasks
        .filter((t) => t.kept)
        .map((t) => ({ text: t.text, origen: t.origin, ...(t.ilo ? { tasca_oit: t.ilo } : {}), proposada_per_ia: t.origin === "ia", validada_per_la_persona: true })),
      competencies: [
        ...state.confirmed.map((c) => {
          const comp = dataFor(lang).COMPETENCES[c];
          return { nom: comp.name, referencia: comp.esco, uri_esco: comp.escoUri, suggerida_per_ia: false, confirmada_per_la_persona: true };
        }),
        ...state.escoSkills.map((k) => ({
          nom: capFirst(en ? k.en || k.label : k.label),
          referencia: t.escoReference(k.official),
          uri_esco: escoUri(k),
          suggerida_per_ia: false,
          confirmada_per_la_persona: true,
        })),
      ],
      quadern_de_vol: state.log.map((l) => ({ ...l, text_practicat_generat_per_ia: l.ai })),
      segells: state.stamps,
      // Chosen by the person from alphabetical lists of public resources: no model took part.
      pla_de_vol: planExport(state.flightPlan, planIsco(state.occupation), window.location.origin, lang),
    };
    downloadFile(t.file, JSON.stringify(payload, null, 2), "application/json");
  }, [state, lang]);

  const value = useMemo(
    () => ({ ...state, ready, demo, lastStamp, set, update, earn, clearLastStamp, wipe, loadDemo, exportJson }),
    [state, ready, demo, lastStamp, set, update, earn, clearLastStamp, wipe, loadDemo, exportJson],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore outside StoreProvider");
  return ctx;
}

// ---------- derived values ----------

export function suggestedCompetences(tasks: UserTask[], lang: Lang): { id: CompetenceId; from: string[] }[] {
  const map = new Map<CompetenceId, string[]>();
  for (const t of tasks) {
    if (!t.kept || !t.catalogId) continue;
    for (const c of CATALOG_BY_ID[t.catalogId]?.competences ?? []) map.set(c, [...(map.get(c) ?? []), taskLabel(t, lang)]);
  }
  return [...map.entries()].map(([id, from]) => ({ id, from }));
}

export function flightMinutes(log: LogEntry[]) {
  return log.reduce((s, l) => s + l.min, 0);
}

export function licenceFor(minutes: number, lang: Lang) {
  const list = dataFor(lang).LICENCES;
  let idx = 0;
  list.forEach((l, i) => {
    if (minutes >= l.min) idx = i;
  });
  const next = list[idx + 1] ?? null;
  return { current: list[idx], next, progress: next ? (minutes - list[idx].min) / (next.min - list[idx].min) : 1 };
}

export function competencesWithPractice(confirmed: CompetenceId[], log: LogEntry[]): CompetenceId[] {
  return log.length && !confirmed.includes("revisarIA") ? [...confirmed, "revisarIA"] : confirmed;
}

export function missionDone(s: Pick<State, "missions" | "log">, route: { id: string; missions: Mission[] }, missionId: string) {
  const m = route.missions.find((x) => x.id === missionId);
  if (!m) return false;
  if (m.flight && s.log.some((l) => l.flightId === m.flight)) return true;
  return (s.missions[route.id] ?? []).includes(missionId);
}

/**
 * Everything the passport, the PDF and Europass list as competences: the 4110 competences
 * (plus "Revisar textos generats per IA" after practising) and the ESCO skills confirmed in
 * the general mode, each with its ESCO URI when it has one.
 */
export function passportCompetences(
  s: Pick<State, "confirmed" | "log" | "escoSkills">,
  lang: Lang,
): { name: string; esco: string; escoUri: string | null; escoEn: string | null }[] {
  // In English, ESCO skills use ESCO's own English label (every skill has one).
  return [
    ...s.escoSkills.map((k) =>
      lang === "en" && k.en
        ? { name: capFirst(k.en), esco: `ESCO · ${k.en}`, escoUri: escoUri(k), escoEn: k.en }
        : { name: capFirst(k.label), esco: `ESCO · ${k.label}${k.official ? " (etiqueta oficial en castellà)" : ""}`, escoUri: escoUri(k), escoEn: k.en || null },
    ),
    ...competencesWithPractice(s.confirmed, s.log).map((c) => dataFor(lang).COMPETENCES[c]),
  ];
}

/**
 * The gauges of the 3D cockpit (components/shell/AppShell.tsx): up to 6 kept tasks with a reading,
 * from the 4110 catalogue or, in the general mode, from the ILO score copied with the task.
 */
export function cockpitGauges(tasks: UserTask[], lang: Lang): { id: string; label: string; level: Level }[] {
  const out: { id: string; label: string; level: Level }[] = [];
  const catalog = dataFor(lang).CATALOG_BY_ID;
  for (const t of tasks) {
    if (!t.kept) continue;
    const c = t.catalogId ? catalog[t.catalogId] : null;
    if (c?.level) out.push({ id: t.id, label: c.short, level: c.level });
    else if (!c && t.ilo && t.score != null) out.push({ id: t.id, label: shortLabel(t.text, lang), level: iloLevel(t.score) });
  }
  return out.slice(0, 6);
}
