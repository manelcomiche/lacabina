// Practice flights and simulator content, grouped by family of occupations.
//
// Which families: the ISCO-08 sub-major groups (2 digits) that employ most people in
// Catalonia, plus the pilot occupation. Source: Idescat, "Població ocupada. Per subgrups
// principals d'ocupació i sexe. Catalunya. 2023", from the INE annual population census
// (https://www.idescat.cat/pub/?id=censph&n=17977). That table uses CCO-2011 (the Catalan
// version of CNO-11), whose 2-digit groups do not match ISCO-08 one to one; the totals below
// add up the CCO-2011 groups that fall mostly in each family, as an order of magnitude only.
// The EPA (Idescat/INE) does not publish occupation at 2 digits for Catalonia.
//
//   oficis (71–75, 81–82)      ≈ 327,000   comerç (52)               ≈ 277,000
//   empresa (24, 33)           ≈ 259,000   restauració (51)          ≈ 244,000
//   ensenyament (23)           ≈ 188,000   logística (83, 93)        ≈ 185,000
//   atenció (42)               ≈ 171,000   neteja (91)               ≈ 163,000
//   salut (22, 32)             ≈ 152,000   administració (41, 44)    ≈ 136,000
//   cures (53)                 ≈ 103,000   TIC (25, 35)              ≈  94,000
//   comptabilitat (43)         ≈  85,000   total employed            3,418,566
//
// These figures are only used to choose which families to write. The app never shows a
// ranking of occupations and never computes or chooses any exposure figure here.

import { ADMINISTRACIO } from "./administracio.ts";
import { ATENCIO } from "./atencio.ts";
import { COMERC } from "./comerc.ts";
import { COMPTABILITAT } from "./comptabilitat.ts";
import { CURES } from "./cures.ts";
import { EMPRESA } from "./empresa.ts";
import { ENSENYAMENT } from "./ensenyament.ts";
import { GENERAL_PROMPTS, GENERAL_TOWER } from "./general.ts";
import { LOGISTICA } from "./logistica.ts";
import { NETEJA } from "./neteja.ts";
import { OFICIS } from "./oficis.ts";
import { RESTAURACIO } from "./restauracio.ts";
import { SALUT } from "./salut.ts";
import { TIC } from "./tic.ts";
import { ADMINISTRACIO_EN } from "./en/administracio.ts";
import { ATENCIO_EN } from "./en/atencio.ts";
import { COMERC_EN } from "./en/comerc.ts";
import { COMPTABILITAT_EN } from "./en/comptabilitat.ts";
import { CURES_EN } from "./en/cures.ts";
import { EMPRESA_EN } from "./en/empresa.ts";
import { ENSENYAMENT_EN } from "./en/ensenyament.ts";
import { GENERAL_PROMPTS_EN, GENERAL_TOWER_EN } from "./en/general.ts";
import { LOGISTICA_EN } from "./en/logistica.ts";
import { NETEJA_EN } from "./en/neteja.ts";
import { OFICIS_EN } from "./en/oficis.ts";
import { RESTAURACIO_EN } from "./en/restauracio.ts";
import { SALUT_EN } from "./en/salut.ts";
import { TIC_EN } from "./en/tic.ts";
import { shapeErrors } from "./shape.ts";
import type { ComposedLine, Family, FamilyId, Flight, FlightId, PromptRound, TowerCard, WrongVariant } from "./types";
import type { Lang } from "../i18n";

export type * from "./types";
export { GENERAL_PROMPTS, GENERAL_TOWER } from "./general.ts";

/** In ISCO order (major group, then sub-major group), administration first: it is the pilot. */
export const FAMILIES: Family[] = [ADMINISTRACIO, ATENCIO, COMPTABILITAT, EMPRESA, TIC, SALUT, ENSENYAMENT, RESTAURACIO, COMERC, CURES, OFICIS, LOGISTICA, NETEJA];

// English: one file per family in ./en, the same objects with the texts translated. Everything
// that is not text (ids, ISCO prefixes, kinds, lanes, the best option, stamps, the number and
// order of slots and variants) must be identical: shapeErrors() checks it when this module
// loads, so a misaligned translation fails the build (and scripts/check-flights.mjs says where).
const EN_BY_ID: Record<FamilyId, Family> = {
  administracio: ADMINISTRACIO_EN,
  atencio: ATENCIO_EN,
  comptabilitat: COMPTABILITAT_EN,
  empresa: EMPRESA_EN,
  tic: TIC_EN,
  salut: SALUT_EN,
  ensenyament: ENSENYAMENT_EN,
  restauracio: RESTAURACIO_EN,
  comerc: COMERC_EN,
  cures: CURES_EN,
  oficis: OFICIS_EN,
  logistica: LOGISTICA_EN,
  neteja: NETEJA_EN,
};
export const FAMILIES_EN: Family[] = FAMILIES.map((f) => EN_BY_ID[f.id]);

{
  const errors = [
    ...FAMILIES.flatMap((f, i) => shapeErrors(f, FAMILIES_EN[i])),
    ...shapeErrors({ id: "general", tower: GENERAL_TOWER, prompts: GENERAL_PROMPTS }, { id: "general", tower: GENERAL_TOWER_EN, prompts: GENERAL_PROMPTS_EN }),
  ];
  if (errors.length) throw new Error(`English flights do not match the Catalan ones:\n${errors.slice(0, 20).join("\n")}`);
}

const byLang = <T>(ca: T, en: T) => ({ ca, en }) as Record<Lang, T>;

const FAMILY_BY_ID = Object.fromEntries(FAMILIES.map((f) => [f.id, f])) as Record<FamilyId, Family>;
const FAMILY_BY_LANG = byLang(FAMILY_BY_ID, EN_BY_ID);

/** The pilot occupation (ISCO 4110): the default while the person has not chosen an occupation. */
export const DEFAULT_FAMILY: FamilyId = "administracio";

export const FLIGHTS: Flight[] = FAMILIES.flatMap((f) => f.flights);
const FLIGHTS_EN: Flight[] = FAMILIES_EN.flatMap((f) => f.flights);

export const FLIGHT_BY_ID = Object.fromEntries(FLIGHTS.map((f) => [f.id, f])) as Record<FlightId, Flight>;
const FLIGHT_BY_ID_EN = Object.fromEntries(FLIGHTS_EN.map((f) => [f.id, f])) as Record<FlightId, Flight>;
const FLIGHT_BY_LANG = byLang(FLIGHT_BY_ID, FLIGHT_BY_ID_EN);

/** Families, flights and flight lookup in a language. */
export const familiesFor = (lang: Lang) => (lang === "en" ? FAMILIES_EN : FAMILIES);
export const flightsFor = (lang: Lang) => (lang === "en" ? FLIGHTS_EN : FLIGHTS);
export const flightByIdFor = (lang: Lang) => FLIGHT_BY_LANG[lang];
export const familyByIdFor = (lang: Lang) => FAMILY_BY_LANG[lang];

export const FLIGHT_FAMILY = Object.fromEntries(FAMILIES.flatMap((fam) => fam.flights.map((f) => [f.id, fam.id]))) as Record<FlightId, FamilyId>;

/** For occupations without a family of their own: communication tasks found in most jobs. */
export const GENERAL_FLIGHTS: FlightId[] = ["f-correu", "f-agenda", "f-client"];

// ---------- selection by occupation ----------
// ISCO-08 prefix → family. Families declare their own 2-, 3- and 4-digit prefixes; the
// major groups (1 digit) give the fallback; `null` sends a group to the general set. The
// longest matching prefix wins, so "5312" (teachers' aides) goes to education although
// "53" is care, and "141" (hotel and restaurant managers) to hospitality although "1" is business.
const MAJOR_GROUP: Record<string, FamilyId | null> = {
  "0": null, // armed forces
  "1": "empresa", // managers
  "2": "empresa", // professionals without a family of their own (21, 26)
  "3": "empresa", // technicians and associate professionals (34)
  "4": "administracio",
  "5": "atencio", // protective services (54)
  "6": null, // skilled agricultural, forestry and fishery workers
  "7": "oficis",
  "8": "logistica",
  "9": "neteja",
};
const NO_FAMILY = ["92"]; // agricultural, forestry and fishery labourers

const PREFIXES: [string, FamilyId | null][] = [
  ...Object.entries(MAJOR_GROUP),
  ...NO_FAMILY.map((p): [string, null] => [p, null]),
  ...FAMILIES.flatMap((f) => f.isco.map((p): [string, FamilyId] => [p, f.id])),
].sort((a, b) => b[0].length - a[0].length);

/** Family for an ISCO-08 code (1 to 4 digits, any other characters ignored), or null for the general set. */
export function familyForIsco(code: string | null | undefined): FamilyId | null {
  const digits = (code ?? "").replace(/\D/g, "").slice(0, 4);
  if (!digits) return null;
  return PREFIXES.find(([p]) => digits.startsWith(p))?.[1] ?? null;
}

/** Flights for an occupation: its family's (by sub-major group, then major group), or the general set. */
export function flightsForIsco(code: string | null): FlightId[] {
  const fam = familyForIsco(code);
  return fam ? FAMILY_BY_ID[fam].flights.map((f) => f.id) : [...GENERAL_FLIGHTS];
}

/** "Torre de control" cards for a family (null: the general set). */
export function towerPool(family: FamilyId | null, lang: Lang): TowerCard[] {
  return family ? FAMILY_BY_LANG[lang][family].tower : lang === "en" ? GENERAL_TOWER_EN : GENERAL_TOWER;
}

/** "Instruccions de vol" situations for a family (null: the general set). */
export function promptPool(family: FamilyId | null, lang: Lang): PromptRound[] {
  return family ? FAMILY_BY_LANG[lang][family].prompts : lang === "en" ? GENERAL_PROMPTS_EN : GENERAL_PROMPTS;
}

// ---------- composing a flight ----------
// Picks 3 slots to go wrong (and which variant). `random` is injectable for tests. The pick
// depends only on the slots' structure, which is the same in both languages, so the same
// random numbers plant the same errors in Catalan and English.
export function composeFlight(id: FlightId, random: () => number, lang: Lang): ComposedLine[] {
  const f = FLIGHT_BY_LANG[lang][id];
  const candidates = f.slots.map((s, i) => (s.wrong?.length ? i : -1)).filter((i) => i >= 0);
  const picked = new Set<number>();
  while (picked.size < Math.min(3, candidates.length)) picked.add(candidates[Math.floor(random() * candidates.length)]);
  return f.slots.map((s, i) => {
    if (!picked.has(i)) return { text: s.text, keep: s.keep ?? [] };
    const w = s.wrong![Math.floor(random() * s.wrong!.length)];
    return { text: w.text, error: w.error, keep: w.keep };
  });
}

type PlantedError = WrongVariant & { matters: string; yours: string };

/**
 * The planted error behind a line of a flown flight. The copilot returns one line per slot,
 * in order, with the explanation of the variant that was planted there; the explanation is
 * looked up only among that slot's variants, so kind and depth come from the same object.
 */
export function plantedError(id: FlightId, slot: number, explanation: string, lang: Lang): PlantedError | null {
  const s = FLIGHT_BY_LANG[lang][id]?.slots[slot];
  const w = s?.wrong?.find((v) => v.error === explanation);
  if (!s || !w) return null;
  return { ...w, matters: w.matters ?? s.matters ?? "", yours: w.yours ?? s.yours ?? "" };
}
