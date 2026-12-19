// Content for the LaCabina prototype, one kind per file: the task catalogue (./catalog.ts), the
// competences, how readings are presented (./readings.ts), the four routes of the pilot
// occupation, the options of the screens (./choices.ts) and what the passport awards. Each file
// is written in Catalan; ./en.ts has the English texts, keyed by the same ids.
//
// Exposure readings come from public data (lib/instruments.ts): each catalogue task is compared
// with one task of ILO WP140 and one of Eloundou et al. (its crosswalk, `ref`), and the readings
// are joined here. The copilot (LLM) never computes any of these numbers: it only maps what the
// person writes onto this catalogue, explains, and drafts practice texts.

import { flightByIdFor, flightsFor, type Flight } from "../flights";
import { fmtNum, type Lang } from "../i18n";
import { escoSkill, iloBands, iloCategoryName, iloOccupation, readTask, type IloOccupationKey, type Level, type TaskReading, type TaskRef } from "../instruments";
import { CATALOG_DEFS, type CatalogDef } from "./catalog";
import { DEMO_YESTERDAY, DESTINATIONS, EXAMPLE_CHIPS, FLIGHT_LENGTHS, MEANINGS } from "./choices";
import { COMPETENCE_DEFS, COMPETENCES, type CompetenceId } from "./competences";
import * as EN from "./en";
import { ACTIVITY_TITLE, LICENCES, STAMPS, type StampId } from "./passport";
import { ELO_9061, ILO_4110, LEVELS, OCCUPATION_REF, ORIGIN_LABEL } from "./readings";
import { ROUTES, routeExposure, type Route } from "./routes";

export type { Level } from "../instruments";
export { DEMO_YESTERDAY, DESTINATIONS, FLIGHT_LENGTHS, type DestinationId } from "./choices";
export { COMPETENCES, type CompetenceId } from "./competences";
export { STAMPS, type StampId } from "./passport";
export { LEVELS, type Origin } from "./readings";
export { ROUTES, type Mission, type Route } from "./routes";

// Practice flights live in ../flights (one file per family of occupations). The ones the rest of
// the app reads through lib/data are re-exported here.
export { composeFlight, FLIGHT_BY_ID } from "../flights";
export type { ComposedLine, FlightId, FlightLine } from "../flights";

export type CatalogTask = Omit<CatalogDef, "ref"> & TaskReading & { ref: TaskRef };

export const TASK_CATALOG: CatalogTask[] = CATALOG_DEFS.map((t) => ({ ...t, ...readTask(t.ref, "ca") }));

export const CATALOG_BY_ID = Object.fromEntries(TASK_CATALOG.map((t) => [t.id, t])) as Record<string, CatalogTask>;

// Title of a logbook entry (practice flight or simulator game).
function activityTitle(id: string, lang: Lang): string {
  const f = (flightByIdFor(lang) as Record<string, Flight | undefined>)[id];
  if (f) return f.title;
  return ((lang === "en" ? EN.ACTIVITY_TITLE_EN : ACTIVITY_TITLE) as Record<string, string>)[id] ?? id;
}

// ---------- the same content in each language ----------
// dataFor(lang) gives every text of this folder in one language, with the same ids, figures,
// crosswalks and links: `const { LEVELS, ROUTES } = useData()` in a component (lib/use-data.ts),
// dataFor(lang) elsewhere. The Catalan constants are the source the English texts map onto.

function buildEnglish() {
  const bands = iloBands("en");
  const LEVELS_L = Object.fromEntries(
    ([1, 2, 3, 4] as Level[]).map((l) => [l, { ...LEVELS[l], ...EN.LEVELS_EN[l], band: `ILO ${bands[l].range}` }]),
  ) as typeof LEVELS;
  const COMPETENCES_L = Object.fromEntries(
    (Object.keys(COMPETENCE_DEFS) as CompetenceId[]).map((id) => {
      const c = COMPETENCE_DEFS[id];
      const e = EN.COMPETENCES_EN[id];
      const skill = c.escoId ? escoSkill(c.escoId) : null;
      return [id, { name: e.name, cv: e.cv, esco: skill ? `ESCO · ${skill.en}` : (e.ref ?? ""), escoUri: skill?.uri ?? null, escoEn: skill?.en ?? null }];
    }),
  ) as typeof COMPETENCES;
  const TASK_CATALOG_L: CatalogTask[] = CATALOG_DEFS.map((t) => ({ ...t, ...EN.CATALOG_EN[t.id], ...readTask(t.ref, "en") }));
  const ROUTES_L: Route[] = ROUTES.map((r) => {
    const e = EN.ROUTES_EN[r.id];
    return {
      ...r,
      name: e.name,
      need: e.need,
      market: e.market,
      resources: r.resources.map((x, i) => ({ ...x, label: e.resources[i] ?? x.label })),
      missions: r.missions.map((m) => ({ ...m, text: e.missions[m.id] ?? m.text })),
    };
  });
  return {
    ORIGIN_LABEL: EN.ORIGIN_LABEL_EN,
    LEVELS: LEVELS_L,
    OCCUPATION_REF: {
      isco: OCCUPATION_REF.isco,
      name: ILO_4110.en,
      readings: [
        { source: "ILO WP140", date: "2025", value: fmtNum(ILO_4110.mean, "en"), note: EN.OCCUPATION_REF_EN.iloNote(ILO_4110.tasks, fmtNum(ILO_4110.sd, "en"), iloCategoryName(ILO_4110.category, "en")) },
        { source: "Eloundou et al. · GPT-4", date: "2024", value: fmtNum(ELO_9061.betaGpt4, "en"), note: EN.OCCUPATION_REF_EN.gpt4Note },
        { source: EN.OCCUPATION_REF_EN.humanSource, date: "2024", value: fmtNum(ELO_9061.betaHuman, "en"), note: EN.OCCUPATION_REF_EN.humanNote },
      ],
    },
    COMPETENCES: COMPETENCES_L,
    TASK_CATALOG: TASK_CATALOG_L,
    CATALOG_BY_ID: Object.fromEntries(TASK_CATALOG_L.map((t) => [t.id, t])) as Record<string, CatalogTask>,
    DEMO_YESTERDAY: EN.DEMO_YESTERDAY_EN,
    EXAMPLE_CHIPS: EN.EXAMPLE_CHIPS_EN,
    DESTINATIONS: DESTINATIONS.map((d) => ({ ...d, label: EN.DESTINATIONS_EN[d.id] })),
    MEANINGS: EN.MEANINGS_EN,
    ROUTES: ROUTES_L,
    routeExposure: (code: IloOccupationKey) => {
      const o = iloOccupation(code);
      return EN.routeExposureEn(fmtNum(o.mean, "en"), iloCategoryName(o.category, "en"));
    },
    FLIGHT_LENGTHS: FLIGHT_LENGTHS.map((f, i) => ({ ...f, ...EN.FLIGHT_LENGTHS_EN[i] })),
    LICENCES: LICENCES.map((l, i) => ({ ...l, name: EN.LICENCES_EN[i] ?? l.name })),
    STAMPS: Object.fromEntries((Object.keys(STAMPS) as StampId[]).map((id) => [id, { ...STAMPS[id], ...EN.STAMPS_EN[id] }])) as typeof STAMPS,
  };
}

function buildBundle(lang: Lang) {
  const base = {
    ORIGIN_LABEL,
    LEVELS,
    OCCUPATION_REF,
    COMPETENCES,
    TASK_CATALOG,
    CATALOG_BY_ID,
    DEMO_YESTERDAY,
    EXAMPLE_CHIPS,
    DESTINATIONS: DESTINATIONS.map((d) => ({ ...d })) as { id: (typeof DESTINATIONS)[number]["id"]; label: string; icon: (typeof DESTINATIONS)[number]["icon"] }[],
    MEANINGS,
    ROUTES,
    routeExposure,
    FLIGHT_LENGTHS,
    LICENCES,
    STAMPS,
  };
  const texts = lang === "en" ? buildEnglish() : base;
  return {
    lang,
    ...base,
    ...texts,
    FLIGHTS: flightsFor(lang),
    FLIGHT_BY_ID: flightByIdFor(lang),
    activityTitle: (id: string) => activityTitle(id, lang),
    /** The canonical (Catalan) value to save for the meaning shown at index i. */
    meaningValue: (i: number) => MEANINGS[i],
  };
}

type DataBundle = ReturnType<typeof buildBundle>;

const bundles: Partial<Record<Lang, DataBundle>> = {};
/** Every text of the content in one language (the ids, figures and links are the same in all). */
export function dataFor(lang: Lang): DataBundle {
  return (bundles[lang] ??= buildBundle(lang));
}
