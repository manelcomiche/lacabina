// Automatic routes for any occupation (/rutes), next to the four hand-made routes of ISCO 4110.
//
// Criterion (deterministic, explained on screen): another ISCO occupation is a route when it
// shares at least ROUTE_RULE.minShared essential ESCO skills with yours and those are at least
// ROUTE_RULE.share of your essential skills; if none passes, the share drops once to
// ROUTE_RULE.fallbackShare. The pairs are precomputed by scripts/build-routes.mjs into
// public/data/isco/rutes.json (same origin, loaded on demand). Routes are listed in
// alphabetical order of their title in the page language: never by the number of shared
// skills, and never by any exposure figure.

import { flightByIdFor, flightsForIsco } from "./flights";
import type { Mission, Route } from "./data";
import { messages, type Lang } from "./i18n";
import type { OccupationDetail } from "./occupations";

export const ROUTE_RULE = { minShared: 5, share: 0.2, fallbackShare: 0.1 } as const;

export type RouteRule = "share" | "fallback" | "none";
type RoutesFile = { rule: typeof ROUTE_RULE; routes: Record<string, { essential: number; rule: RouteRule; routes: [string, number][] }> };

let file: Promise<RoutesFile> | null = null;

/** Neighbours of an occupation by shared essential ESCO skills: [code, shared][] and which rule applied. */
export async function loadRouteNeighbours(code: string): Promise<{ rule: RouteRule; essential: number; routes: [string, number][] }> {
  file ??= fetch("/data/isco/rutes.json")
    .then((r) => {
      if (!r.ok) throw new Error(`routes: HTTP ${r.status}`);
      return r.json() as Promise<RoutesFile>;
    })
    .catch((e: unknown) => {
      file = null;
      throw e;
    });
  const f = await file;
  return f.routes[code] ?? { rule: "none", essential: 0, routes: [] };
}

export const autoRouteId = (code: string) => `isco-${code}`;
export const isAutoRouteId = (id: string) => /^isco-\d{4}$/.test(id);
export const autoRouteCode = (id: string) => (isAutoRouteId(id) ? id.slice(5) : null);

/** Gate on the departures board: a letter for the ISCO major group and the next two digits ("5132" → "E13"). */
function autoGate(code: string): string {
  return `${"ABCDEFGHI"[Number(code[0]) - 1] ?? "Z"}${code.slice(1, 3)}`;
}

const TEXT = messages({
  ca: {
    name: (code: string) => `Ocupació ISCO ${code}`,
    m1: (flight: string) => `Fes el vol «${flight}»`,
    m2: "Obre la pestanya «Recursos» d'aquesta ruta i mira'n un amb calma",
    m3: "Demana cita d'orientació al teu servei d'ocupació i ensenya-hi aquesta ruta",
    m4: "Copia una frase del teu passaport al CV",
  },
  en: {
    name: (code: string) => `ISCO occupation ${code}`,
    m1: (flight: string) => `Fly the «${flight}» flight`,
    m2: "Open this route's «Resources» tab and look through one of them calmly",
    m3: "Ask your employment service for a guidance appointment and show them this route",
    m4: "Copy a sentence from your passport into your CV",
  },
});

/**
 * The missions of an automatic route, in a language (the ids are the same in all).
 * m4 (copy a sentence to the CV) is marked from the passport, as in the hand-made routes.
 */
export function autoMissions(code: string, lang: Lang): Mission[] {
  const flight = flightByIdFor(lang)[flightsForIsco(code)[0]];
  const m = TEXT[lang];
  return [
    { id: "m1", text: m.m1(flight.title), flight: flight.id },
    { id: "m2", text: m.m2 },
    { id: "m3", text: m.m3 },
    { id: "m4", text: m.m4 },
  ];
}

/** What the passport, the PDF and Europass need of a route, hand-made or automatic. */
type RouteInfo = { id: string; name: string; gate: string; missions: Mission[]; isco: string };

/** `handmade`: the hand-made routes in the same language (useData().ROUTES). Missions follow `lang`. */
export function resolveRoute(id: string | null, name: string | null, handmade: Route[], lang: Lang): RouteInfo | null {
  if (!id) return null;
  const r = handmade.find((x) => x.id === id);
  if (r) return { id: r.id, name: r.name, gate: r.gate, missions: r.missions, isco: r.isco.replace(/\D/g, "") };
  const code = autoRouteCode(id);
  if (!code) return null;
  return { id, name: name || TEXT[lang].name(code), gate: autoGate(code), missions: autoMissions(code, lang), isco: code };
}

/** Essential skills of the target occupation split into the ones you already carry (shared) and the rest. */
export function compareSkills(mine: OccupationDetail, target: OccupationDetail) {
  const own = new Set(mine.escoSkills.filter((s) => s.relation === "essential").map((s) => s.uri));
  const essential = target.escoSkills.filter((s) => s.relation === "essential");
  return { shared: essential.filter((s) => own.has(s.uri)), missing: essential.filter((s) => !own.has(s.uri)) };
}

/** ESCO labels are lowercase; as a title (a card, a list item, the passport) they start with a capital. */
export const capFirst = (s: string) => s.charAt(0).toLocaleUpperCase("ca") + s.slice(1);
