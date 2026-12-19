// Curated catalogue of public learning, guidance and accreditation resources
// (src/data/recursos.json) and the local employment services of the 36
// municipalities of the AMB (src/data/serveis-ocupacio-amb.json).
//
// Every record was visited by hand and carries the date it was checked; the build fails on a
// malformed record (see the validation below), and `node scripts/check-links.mjs` finds links
// that broke since. Nothing here is
// ranked or scored: lists are always alphabetical, and the only filtering is by
// what the person chooses (topic, modality, cost, municipality) or by the
// occupation and skills they are looking at.

import catalogue from "@/data/recursos.json";
import services from "@/data/serveis-ocupacio-amb.json";
import { dayInCatalonia } from "./dates";
import type { Lang } from "./i18n";
import { readStored, STORAGE_KEYS, writeStored } from "./storage";
import { foldAccents } from "./text";
import { assertRecords, filled, isDay, isHttps } from "./validate-data";

type ResourceKind = "curs" | "orientacio" | "acreditacio" | "servei";
type Modality = "presencial" | "en-linia" | "mixta";
/** "no-consta": the official page does not say. "segons-curs": some are free, some are not. */
type Cost = "gratuit" | "pagament" | "segons-curs" | "no-consta";
export type Topic = "ia" | "digital" | "ciberseguretat" | "dades" | "gestio" | "atencio" | "idiomes" | "sector" | "orientacio" | "acreditacio";
/** Where the resource applies (not where it is based: see `place`). */
type Scope = "municipi" | "amb" | "provincia" | "catalunya" | "estat" | "ue" | "internacional";
/** A language a resource is offered in (not a language of the site). */
type ResourceLanguage = "ca" | "es" | "en";

export type Resource = {
  id: string;
  title: string;
  provider: string;
  url: string;
  kind: ResourceKind;
  modality: Modality;
  cost: Cost;
  costNote?: string;
  duration?: string;
  languages: ResourceLanguage[];
  scope: Scope;
  /** Municipality id (serveis-ocupacio-amb.json) where in-person sessions take place. */
  place?: string;
  topics: Topic[];
  /** ISCO-08 codes it is relevant to: "*" for any occupation, or a major group ("4"), sub-major ("41") or unit ("4110"). */
  isco: string[];
  /** Skill keywords in Catalan, close to ESCO skill labels, used to match the skills a person wants to practise. */
  skills: string[];
  audience: string;
  description: string;
  /** Date the record was checked against the official page (YYYY-MM-DD). */
  verified: string;
  /** Last day of a dated edition; the record is hidden after it. */
  validUntil?: string;
  note?: string;
};

export type EmploymentService = {
  id: string;
  name: string;
  service: string;
  url: string;
  phone: string | null;
  offers: string;
  note?: string;
};

const KIND_LABEL: Record<ResourceKind, string> = {
  curs: "Curs",
  orientacio: "Orientació",
  acreditacio: "Acreditació",
  servei: "Servei",
};

const MODALITY_LABEL: Record<Modality, string> = {
  presencial: "Presencial",
  "en-linia": "En línia",
  mixta: "Presencial i en línia",
};

const COST_LABEL: Record<Cost, string> = {
  gratuit: "Gratuït",
  pagament: "De pagament",
  "segons-curs": "Segons el curs",
  "no-consta": "Cost: no consta",
};

export const TOPIC_LABEL: Record<Topic, string> = {
  ia: "Intel·ligència artificial",
  digital: "Competències digitals",
  ciberseguretat: "Ciberseguretat",
  dades: "Protecció de dades",
  gestio: "Administració i gestió",
  atencio: "Atenció a les persones",
  idiomes: "Idiomes",
  sector: "Formació per sectors",
  orientacio: "Orientació i feina",
  acreditacio: "Acreditació i títols",
};

const SCOPE_LABEL: Record<Scope, string> = {
  municipi: "Municipal",
  amb: "Àrea metropolitana",
  provincia: "Província de Barcelona",
  catalunya: "Catalunya",
  estat: "Estat",
  ue: "Unió Europea",
  internacional: "Internacional",
};

const LANG_LABEL: Record<ResourceLanguage, string> = { ca: "català", es: "castellà", en: "anglès" };

/** Labels of the catalogue fields in each language of the site. The records themselves stay in Catalan. */
type ResourceLabels = {
  kind: Record<ResourceKind, string>;
  modality: Record<Modality, string>;
  cost: Record<Cost, string>;
  topic: Record<Topic, string>;
  scope: Record<Scope, string>;
  lang: Record<ResourceLanguage, string>;
};

const LABELS: Record<Lang, ResourceLabels> = {
  ca: { kind: KIND_LABEL, modality: MODALITY_LABEL, cost: COST_LABEL, topic: TOPIC_LABEL, scope: SCOPE_LABEL, lang: LANG_LABEL },
  en: {
    kind: { curs: "Course", orientacio: "Guidance", acreditacio: "Accreditation", servei: "Service" },
    modality: { presencial: "In person", "en-linia": "Online", mixta: "In person and online" },
    cost: { gratuit: "Free", pagament: "Paid", "segons-curs": "Depends on the course", "no-consta": "Cost: not stated" },
    topic: {
      ia: "Artificial intelligence",
      digital: "Digital skills",
      ciberseguretat: "Cybersecurity",
      dades: "Data protection",
      gestio: "Administration and management",
      atencio: "Customer and public service",
      idiomes: "Languages",
      sector: "Training by sector",
      orientacio: "Guidance and jobs",
      acreditacio: "Accreditation and qualifications",
    },
    scope: {
      municipi: "Municipal",
      amb: "Barcelona metropolitan area",
      provincia: "Province of Barcelona",
      catalunya: "Catalonia",
      estat: "Spain",
      ue: "European Union",
      internacional: "International",
    },
    lang: { ca: "Catalan", es: "Spanish", en: "English" },
  },
};

/** The catalogue's labels in the page's language. */
export const resourceLabels = (lang: Lang): ResourceLabels => LABELS[lang];

/** Date the whole catalogue was last checked. */
export const CATALOGUE_VERIFIED: string = catalogue.verified;

const collator = new Intl.Collator("ca", { sensitivity: "base" });

/** Municipality names sort without their article ("el Prat" goes with the P). */
const sortKey = (name: string) => name.replace(/^(el |la |l')/i, "");

// ---- validation -------------------------------------------------------------
// Both files are edited by hand: the build fails on a record the pages could not show or filter
// correctly (the same rules as scripts/check-links.mjs, which also visits every link). The
// records are checked as they are in the files, before anything is built from them.

const RAW_SERVICES = services.municipalities as EmploymentService[];
const RAW_RESOURCES = catalogue.resources as Resource[];
const AMB_MUNICIPALITIES = 36;
/** An ISCO-08 code the catalogue can name: "*" (any occupation) or a group of 1 to 4 digits. */
const ISCO_GROUP = /^(\*|\d{1,4})$/;
/** conforcat.cat is not the Consorci per a la Formació Contínua: its site is conforcat.gencat.cat. */
const NOT_THE_CONSORCI = /(^|\/\/)(www\.)?conforcat\.cat/;

const keysOf = (labels: Record<string, string>) => new Set(Object.keys(labels));
const KINDS = keysOf(KIND_LABEL);
const MODALITIES = keysOf(MODALITY_LABEL);
const COSTS = keysOf(COST_LABEL);
const SCOPES = keysOf(SCOPE_LABEL);
const TOPICS = keysOf(TOPIC_LABEL);
const LANGUAGES = keysOf(LANG_LABEL);

const oneOf = (set: Set<string>) => (v: unknown) => typeof v === "string" && set.has(v);
const listOf = (v: unknown, ok: (x: unknown) => boolean) => Array.isArray(v) && v.length > 0 && v.every(ok);
const optional = (v: unknown, ok: (x: unknown) => boolean) => v === undefined || ok(v);
const unique = (ids: string[]) => (id: string) => ids.indexOf(id) === ids.lastIndexOf(id);

const SERVICES_FILE = "src/data/serveis-ocupacio-amb.json";
if (RAW_SERVICES.length !== AMB_MUNICIPALITIES)
  throw new Error(`${SERVICES_FILE}: expected the ${AMB_MUNICIPALITIES} AMB municipalities, found ${RAW_SERVICES.length}`);
const serviceIds = RAW_SERVICES.map((s) => s.id);
const uniqueService = unique(serviceIds);
assertRecords(SERVICES_FILE, RAW_SERVICES, (s) => s.id, (s) => ({
  id: filled(s.id) && uniqueService(s.id),
  name: filled(s.name),
  service: filled(s.service),
  url: isHttps(s.url),
  phone: s.phone === null || filled(s.phone),
  offers: filled(s.offers),
  note: optional(s.note, filled),
}));

const uniqueResource = unique(RAW_RESOURCES.map((r) => r.id));
assertRecords("src/data/recursos.json", RAW_RESOURCES, (r) => r.id, (r) => ({
  id: filled(r.id) && uniqueResource(r.id),
  title: filled(r.title),
  provider: filled(r.provider),
  url: isHttps(r.url) && !NOT_THE_CONSORCI.test(r.url),
  kind: oneOf(KINDS)(r.kind),
  modality: oneOf(MODALITIES)(r.modality),
  cost: oneOf(COSTS)(r.cost),
  costNote: optional(r.costNote, filled),
  duration: optional(r.duration, filled),
  languages: listOf(r.languages, oneOf(LANGUAGES)),
  scope: oneOf(SCOPES)(r.scope),
  // A municipal resource says where it takes place, and a place is one of the AMB municipalities.
  place: optional(r.place, (p) => typeof p === "string" && serviceIds.includes(p)) && (r.scope !== "municipi" || !!r.place),
  topics: listOf(r.topics, oneOf(TOPICS)),
  isco: listOf(r.isco, (c) => typeof c === "string" && ISCO_GROUP.test(c)),
  skills: Array.isArray(r.skills) && r.skills.every(filled),
  audience: filled(r.audience),
  description: filled(r.description),
  verified: isDay(r.verified),
  validUntil: optional(r.validUntil, isDay),
  note: optional(r.note, filled),
}));

// ---- the catalogue, alphabetical -------------------------------------------

export const EMPLOYMENT_SERVICES: EmploymentService[] = RAW_SERVICES.slice().sort((a, b) => collator.compare(sortKey(a.name), sortKey(b.name)));

export const SERVICE_BY_ID: Record<string, EmploymentService> = Object.fromEntries(EMPLOYMENT_SERVICES.map((s) => [s.id, s]));

const ALL: Resource[] = RAW_RESOURCES.slice().sort((a, b) => collator.compare(a.title, b.title));

export const RESOURCE_BY_ID: Record<string, Resource> = Object.fromEntries(ALL.map((r) => [r.id, r]));

/** Every resource still in force on a day (YYYY-MM-DD, today in Catalonia by default), alphabetical. */
export function activeResources(on: string = dayInCatalonia()): Resource[] {
  return ALL.filter((r) => !r.validUntil || r.validUntil >= on);
}

/** URL of a catalogue record, for links kept elsewhere (route missions). Fails the build if the id is unknown. */
export function resourceUrl(id: string): string {
  const r = RESOURCE_BY_ID[id];
  if (!r) throw new Error(`Unknown resource id: ${id}`);
  return r.url;
}

export function placeName(id: string | undefined): string | null {
  return id ? (SERVICE_BY_ID[id]?.name ?? null) : null;
}

// ---- matching -------------------------------------------------------------

/** Lower case, no accents, no punctuation: "Intel·ligència" → "intel ligencia". */
function norm(s: string): string {
  return foldAccents(s)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Whole-word containment, so "ia" does not match "farmacia". */
function contains(text: string, phrase: string): boolean {
  if (!phrase) return false;
  return ` ${text} `.includes(` ${phrase} `);
}

// Word stems in a skill that point to a topic, for skills worded differently from
// the catalogue keywords. A stem matches the start of a word ("administra" →
// "administrativa"); two-letter stems must be whole words ("ia" ≠ "farmacia").
const TOPIC_HINTS: [Topic, string[]][] = [
  ["ia", ["ia", "intel ligencia artificial", "automatitza", "chatbot"]],
  ["digital", ["digital", "ofimatica", "full de calcul","processador de textos", "col laborativ", "informatic", "ordinador", "internet"]],
  ["ciberseguretat", ["ciberseguretat", "seguretat informatica", "contrasenya", "frau"]],
  ["dades", ["proteccio de dades", "dades personals", "rgpd", "privacitat"]],
  ["gestio", ["administra", "gestio", "comptab", "costos", "compres", "proveidor", "factur", "procediment", "pressupost", "arxiu"]],
  ["atencio", ["atencio", "ciutadan", "client", "usuari", "comunicacio"]],
  ["idiomes", ["catala", "angles", "frances", "alemany", "idioma", "llengua"]],
];

function startsWord(text: string, stem: string): boolean {
  return stem.length <= 2 ? contains(text, stem) : ` ${text}`.includes(` ${stem}`);
}

function skillTopics(skill: string): Topic[] {
  const s = norm(skill);
  return TOPIC_HINTS.filter(([, stems]) => stems.some((w) => startsWord(s, w))).map(([t]) => t);
}

function iscoMatches(r: Resource, code: string): boolean {
  if (r.isco.includes("*")) return true;
  // Prefix in both directions: group "4" covers "4110", and a person in major group "4" sees "41" resources.
  return r.isco.some((c) => code.startsWith(c) || c.startsWith(code));
}

function skillMatches(r: Resource, skills: string[]): boolean {
  const keys = r.skills.map(norm);
  return skills.some((raw) => {
    const s = norm(raw);
    return keys.some((k) => contains(s, k) || contains(k, s));
  });
}

export type ResourceQuery = {
  /** ISCO-08 code in any form ("ISCO-08 4110", "4110", "41"); null or absent means any occupation. */
  isco?: string | null;
  /** Skills the person wants to practise, as free text (ESCO labels or the route's "Et falta practicar"). */
  skills?: string[];
  topics?: Topic[];
  /** Day to check dated editions against (YYYY-MM-DD); defaults to today. */
  on?: string;
};

/**
 * Resources that fit an occupation and, when given, some skills or topics.
 * A resource fits the occupation when it is for any occupation or for its ISCO
 * group; it fits the skills when one of its keywords appears in them or it shares
 * a topic with them. The result is alphabetical: there is no ranking.
 */
export function resourcesFor({ isco, skills = [], topics = [], on }: ResourceQuery = {}): Resource[] {
  // "ISCO-08 4110" → "4110" (the "08" is the classification's edition, not part of the code).
  const code = (isco ?? "").replace(/isco[\s-]*08/i, "").replace(/\D/g, "");
  const wanted = new Set<Topic>([...topics, ...skills.flatMap(skillTopics)]);
  const filterBySkill = skills.length > 0 || topics.length > 0;
  return activeResources(on).filter((r) => {
    if (code && !iscoMatches(r, code)) return false;
    if (!filterBySkill) return true;
    return r.topics.some((t) => wanted.has(t)) || skillMatches(r, skills);
  });
}

// ---- municipality ---------------------------------------------------------

/** Value for "another municipality of Catalonia" (outside the AMB). */
export const OUTSIDE_AMB = "fora";

/** The municipality the person picked, if it still exists. It stays in this browser and is never counted in the metrics. */
export function readMunicipality(): string {
  const v = readStored(STORAGE_KEYS.municipality) ?? "";
  return v === OUTSIDE_AMB || SERVICE_BY_ID[v] ? v : "";
}

/** Saves the municipality the person picked ("" forgets it). */
export function saveMunicipality(id: string) {
  writeStored(STORAGE_KEYS.municipality, id || null);
}

/**
 * Whether a resource is reachable from a municipality: everything that applies to
 * all of Catalonia or beyond, plus local resources based there. Resources of the
 * metropolitan area or the province count for any AMB municipality.
 */
export function availableIn(r: Resource, municipality: string): boolean {
  if (!municipality) return true;
  if (r.scope === "municipi") return r.place === municipality;
  if (r.scope === "amb" || r.scope === "provincia") return municipality !== OUTSIDE_AMB;
  return true;
}
