// Dated courses from the open data of the Generalitat de Catalunya, refreshed by the server
// (lib/courses-feed.ts, /api/cursos) and filtered on the device: the occupation never leaves it.
//
// Two public sources, both under the "Llicència oberta d'ús d'informació – Catalunya"
// (cite the source and its update date):
// - SOC, «Cursos de formació professional per a l'ocupació» (dataset x2rn-i8ss): dated courses
//   for people registered as unemployed.
// - Consorci per a la Formació Contínua de Catalunya: the training actions for people in work
//   (hhvr-cedj, still without dates: "en programació") and the programmed groups with dates
//   (qv5z-dgk3, used as soon as it has any).
//
// Nothing here is ranked: dated courses go by start date, the rest alphabetically. The match
// between an occupation and the professional families of the courses is LaCabina's own
// correspondence (FAMILIES_BY_ISCO below), deterministic and documented; no model takes part.

/** Professional families of the Spanish/Catalan certificates (first 3 letters of a specialty code). */
export const FAMILY_NAMES = {
  ADG: "Administració i gestió",
  AFD: "Activitats físiques i esportives",
  AGA: "Agrària",
  ARG: "Arts gràfiques",
  ART: "Arts i artesanies",
  COM: "Comerç i màrqueting",
  ELE: "Electricitat i electrònica",
  ENA: "Energia i aigua",
  EOC: "Edificació i obra civil",
  FME: "Fabricació mecànica",
  HOT: "Hostaleria i turisme",
  IEX: "Indústries extractives",
  IFC: "Informàtica i comunicacions",
  IMA: "Instal·lació i manteniment",
  IMP: "Imatge personal",
  IMS: "Imatge i so",
  INA: "Indústries alimentàries",
  MAM: "Fusta, moble i suro",
  MAP: "Marítimopesquera",
  QUI: "Química",
  SAN: "Sanitat",
  SEA: "Seguretat i medi ambient",
  SSC: "Serveis socioculturals i a la comunitat",
  TCP: "Tèxtil, confecció i pell",
  TMV: "Transport i manteniment de vehicles",
  VIC: "Vidre i ceràmica",
} as const;
export type FamilyCode = keyof typeof FAMILY_NAMES;

/** The same families in English, for the /en pages (our translation; the course titles stay as published). */
export const FAMILY_NAMES_EN: Record<FamilyCode, string> = {
  ADG: "Administration and management",
  AFD: "Physical activities and sport",
  AGA: "Agriculture",
  ARG: "Graphic arts",
  ART: "Arts and crafts",
  COM: "Commerce and marketing",
  ELE: "Electricity and electronics",
  ENA: "Energy and water",
  EOC: "Building and civil engineering",
  FME: "Mechanical manufacturing",
  HOT: "Hospitality and tourism",
  IEX: "Extractive industries",
  IFC: "Computing and communications",
  IMA: "Installation and maintenance",
  IMP: "Personal image",
  IMS: "Image and sound",
  INA: "Food industries",
  MAM: "Wood, furniture and cork",
  MAP: "Maritime and fishing",
  QUI: "Chemistry",
  SAN: "Health",
  SEA: "Safety and the environment",
  SSC: "Sociocultural and community services",
  TCP: "Textiles, clothing and leather",
  TMV: "Transport and vehicle maintenance",
  VIC: "Glass and ceramics",
};

export const isFamilyCode = (s: string): s is FamilyCode => Object.prototype.hasOwnProperty.call(FAMILY_NAMES, s);

/**
 * ISCO-08 sub-major group (2 digits) → the professional families whose courses fit it.
 * LaCabina's own correspondence, at the level of the sub-major group: a course is shown when
 * its family is here, or when it is about artificial intelligence (those are for everyone).
 */
const FAMILIES_BY_ISCO: Record<string, FamilyCode[]> = {
  "11": ["ADG", "COM"],
  "12": ["ADG", "COM"],
  "13": ["ADG", "COM"],
  "14": ["HOT", "COM"],
  "21": ["IFC", "QUI", "ENA", "ELE", "EOC"],
  "22": ["SAN"],
  "23": ["SSC", "AFD"],
  "24": ["ADG", "COM"],
  "25": ["IFC"],
  "26": ["SSC", "IMS", "ART", "ADG"],
  "31": ["ELE", "IMA", "QUI", "FME", "ENA", "EOC"],
  "32": ["SAN"],
  "33": ["ADG", "COM"],
  "34": ["SSC", "AFD", "IMS", "HOT"],
  "35": ["IFC", "IMS"],
  "41": ["ADG"],
  "42": ["ADG", "COM", "HOT"],
  "43": ["ADG", "COM"],
  "44": ["ADG"],
  "51": ["HOT", "IMP", "SSC"],
  "52": ["COM"],
  "53": ["SSC", "SAN"],
  "54": ["SEA"],
  "61": ["AGA"],
  "62": ["AGA", "MAP"],
  "63": ["AGA", "MAP"],
  "71": ["EOC", "IMA"],
  "72": ["FME", "TMV", "IMA"],
  "73": ["ARG", "ART", "VIC"],
  "74": ["ELE"],
  "75": ["INA", "MAM", "TCP"],
  "81": ["QUI", "FME", "INA", "TCP", "IEX"],
  "82": ["FME", "ELE"],
  "83": ["TMV"],
  "91": ["SSC"],
  "92": ["AGA"],
  "93": ["COM", "EOC", "FME"],
  "94": ["HOT"],
  "95": ["COM"],
  "96": ["SEA"],
};

/** The families that fit an ISCO-08 code (any length from 2 digits), or none. */
export function familiesForIsco(isco: string | null | undefined): FamilyCode[] {
  return isco && isco.length >= 2 ? (FAMILIES_BY_ISCO[isco.slice(0, 2)] ?? []) : [];
}

/** Titles about artificial intelligence (generative AI, ChatGPT, Copilot, machine learning…). */
export const AI_TITLE = /intel·?lig[eè]ncia artificial|inteligencia artificial|\bIA\b|chatgpt|copilot|generativ|aprenentatge autom[aà]tic|machine learning/i;

type Source = "soc" | "consorci";

/** A course with a start date. */
export type DatedCourse = {
  id: string;
  source: Source;
  title: string;
  /** YYYY-MM-DD */
  start: string;
  end: string | null;
  hours: number | null;
  /** As published: "Presencial", "Mixta", "Teleformació"… */
  modality: string;
  centre: string;
  /** Municipality name, when the source gives it or it can be resolved. */
  place: string | null;
  family: FamilyCode | null;
  ai: boolean;
  /** Pre-registration page (SOC) or the training centre's website (Consorci). */
  url: string | null;
};

/** One place that offers a course of the Consorci that has no date yet. */
export type CourseOffer = { entity: string; place: string | null; modality: string; url: string | null };

/** A course of the Consorci for people in work, still "en programació" (no date). */
export type PlannedCourse = {
  title: string;
  ai: boolean;
  family: string;
  hours: number | null;
  offers: CourseOffer[];
};

export type CoursesFeed = {
  /** When the server last refreshed it (ISO). */
  fetchedAt: string;
  /** Last update of each source as the open-data portal reports it (YYYY-MM-DD), or null. */
  updated: { soc: string | null; consorci: string | null };
  dated: DatedCourse[];
  planned: PlannedCourse[];
};

/** The dated courses for an occupation: its families, plus any course about AI. By start date. */
export function datedCoursesFor(feed: CoursesFeed, isco: string | null, on: string): DatedCourse[] {
  const fam = new Set<FamilyCode>(familiesForIsco(isco));
  return feed.dated
    .filter((c) => c.start >= on && (c.ai || (c.family !== null && fam.has(c.family))))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title, "ca"));
}

/** The Consorci courses without a date: the AI ones first, then the digital ones, each alphabetically. */
export function plannedCourses(feed: CoursesFeed): { ai: PlannedCourse[]; digital: PlannedCourse[] } {
  const byTitle = (a: PlannedCourse, b: PlannedCourse) => a.title.localeCompare(b.title, "ca");
  return { ai: feed.planned.filter((c) => c.ai).sort(byTitle), digital: feed.planned.filter((c) => !c.ai).sort(byTitle) };
}

/** Public search pages, for when the feed is not available. */
export const SOC_SEARCH = "https://serveiocupacio.gencat.cat/ca/persones/vull-formar-me/cercadors-formacio-especialitats/cercador-integrat";
export const CONSORCI_SEARCH = "https://conforcat.gencat.cat/ca/-persones-treballadores/cercador-de-cursos";
export const OPEN_DATA_LICENCE = "https://web.gencat.cat/ca/generalitat/dades-indicadors/dades-obertes/llicencies";
