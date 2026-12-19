// Server side of the dated courses (lib/courses.ts): downloads the open data of the SOC and of
// the Consorci per a la Formació Contínua from the Generalitat's portal (Socrata), keeps only
// what the app shows and caches it in memory. Nothing about the person is sent anywhere: this
// runs on a timer-like cache, the same for everybody, and the browser filters it locally.

import { AI_TITLE, FAMILY_NAMES, isFamilyCode, type CourseOffer, type CoursesFeed, type DatedCourse, type FamilyCode, type PlannedCourse } from "./courses";
import { dayInCatalonia } from "./dates";

const PORTAL = "https://analisi.transparenciacatalunya.cat/resource";
const DATASET = { soc: "x2rn-i8ss", consorci: "hhvr-cedj", consorciGroups: "qv5z-dgk3", municipalities: "tp8v-a58g" } as const;
/** Refresh at most every 6 hours; on failure keep serving the last good copy for up to 3 days. */
const FRESH_MS = 6 * 3600_000;
const STALE_MS = 72 * 3600_000;
const TIMEOUT_MS = 20_000;

/** SOC area codes → professional family, for the courses whose syllabus link has no specialty code. */
const SOC_AREA_FAMILY: Record<string, FamilyCode> = {
  AEA: "AFD", AEP: "AFD", AFI: "ARG", AGD: "ADG", AGG: "ADG", ARU: "AGA", CML: "COM", CMM: "COM", CMT: "COM",
  EAA: "ENA", EAE: "ENA", EEE: "ELE", EEM: "ELE", EEQ: "ELE", EES: "ELE", FMC: "FME", FMH: "FME", HTR: "HOT",
  HTT: "HOT", IAD: "INA", IAF: "INA", IAV: "INA", ICD: "IFC", ICT: "IFC", IMQ: "IMA", IMR: "IMA", IPQ: "IMP",
  CTRR: "SAN", SAT: "SAN", SCB: "SSC", SCE: "SSC", SCG: "SSC", SCI: "SSC", SMD: "SEA", SMG: "SEA", TMG: "TMV", TMI: "TMV",
  TML: "TMV", TMO: "TMV",
};
const FAMILY_BY_NAME = new Map<string, FamilyCode>(Object.entries(FAMILY_NAMES).map(([k, v]) => [v.toLowerCase(), k as FamilyCode]));

// Rows as the portal returns them. Socrata makes each field name from the column title and drops
// the letters it cannot use, so some Consorci fields look misspelt but are the real names:
// fam_lia_professional (família professional), rea_professional (àrea professional),
// nom_de_l_acci (nom de l'acció) and nom_entitat_formaci (nom entitat formació).
// scripts/check-courses.mjs notices when the Generalitat renames a column.
type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const urlOf = (v: unknown) => (v && typeof v === "object" && "url" in v ? str((v as { url: unknown }).url) : str(v));

/** Only absolute http(s) links; a bare "www.example.cat" becomes https. */
function safeUrl(raw: string): string | null {
  if (!raw) return null;
  const candidate = /^https?:\/\//i.test(raw) ? raw : /^www\.|^[a-z0-9-]+\.[a-z]{2,}/i.test(raw) ? `https://${raw}` : "";
  try {
    const u = new URL(candidate);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const SMALL = new Set(["de", "del", "dels", "la", "les", "el", "els", "i", "d'", "l'", "a"]);
/** "SANT CUGAT DEL VALLÈS" → "Sant Cugat del Vallès"; "L'HOSPITALET DE LLOBREGAT" → "L'Hospitalet de Llobregat". */
function titleCasePlace(s: string): string {
  return s
    .toLocaleLowerCase("ca")
    .split(/(\s+|-)/)
    .map((w, i) => {
      if (!w.trim() || w === "-") return w;
      const apo = /^([dl]')(.*)$/.exec(w);
      if (apo) return (i === 0 ? apo[1].toUpperCase() : apo[1]) + apo[2].charAt(0).toLocaleUpperCase("ca") + apo[2].slice(1);
      if (i > 0 && SMALL.has(w)) return w;
      return w.charAt(0).toLocaleUpperCase("ca") + w.slice(1);
    })
    .join("");
}

/** Course titles: drop the SOC's "(H)"/"(G)" group suffixes and stray quotes. */
const cleanTitle = (s: string) => s.replace(/\s*\([A-Z]\)\s*$/, "").replace(/"+$/, "").replace(/\s+/g, " ").trim();
const day = (s: string) => (/^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "");
const hoursOf = (s: string) => {
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
};

async function fetchRows(dataset: string, params: Record<string, string>): Promise<{ rows: Row[]; updated: string | null }> {
  const url = `${PORTAL}/${dataset}.json?${new URLSearchParams(params)}`;
  const res = await fetch(url, { cache: "no-store", headers: { accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${dataset}: HTTP ${res.status}`);
  const rows: unknown = await res.json();
  if (!Array.isArray(rows)) throw new Error(`${dataset}: not a list`);
  const modified = res.headers.get("x-soda2-truth-last-modified");
  const updated = modified && !Number.isNaN(Date.parse(modified)) ? dayInCatalonia(new Date(modified)) : null;
  return { rows: rows as Row[], updated };
}

function socCourses(rows: Row[], places: Map<string, string>, on: string): DatedCourse[] {
  const seen = new Set<string>();
  const out: DatedCourse[] = [];
  for (const r of rows) {
    const id = str(r.codicurs);
    const start = day(str(r.datainici));
    const title = cleanTitle(str(r.nomcurs));
    if (!id || !title || !start || start < on || seen.has(id)) continue;
    seen.add(id);
    const spec = /([A-Z]{3})[A-Z]\d{4}\.pdf$/.exec(urlOf(r.temari))?.[1] ?? "";
    const family = isFamilyCode(spec) ? spec : (SOC_AREA_FAMILY[str(r.codiarea)] ?? null);
    const code = str(r.codimunicipi).padStart(5, "0");
    out.push({
      id: `soc:${id}`,
      source: "soc",
      title,
      start,
      end: null,
      hours: hoursOf(str(r.duradacurs)),
      modality: str(r.nommodalitat) || "Presencial",
      centre: str(r.nomcentre),
      place: places.get(code) ?? null,
      family,
      ai: AI_TITLE.test(title),
      url: safeUrl(urlOf(r.preinscripcio)),
    });
  }
  return out;
}

function consorciGroups(rows: Row[], on: string): DatedCourse[] {
  // The dataset sometimes lists the same group twice (same action and group number, December
  // 2026: consorci:317990-1). Like the SOC's repeated rows above, only the first one is kept, so
  // every course has a unique id and shows once.
  const seen = new Set<string>();
  const out: DatedCourse[] = [];
  for (const r of rows) {
    const id = `consorci:${str(r.identificador)}-${str(r.num_grup)}`;
    const start = day(str(r.data_inici));
    const title = cleanTitle(str(r.denominacio));
    if (!title || !start || start < on || seen.has(id)) continue;
    seen.add(id);
    const family = FAMILY_BY_NAME.get(str(r.familia_professional).toLowerCase()) ?? null;
    out.push({
      id,
      source: "consorci",
      title,
      start,
      end: day(str(r.data_final)) || null,
      hours: hoursOf(str(r.hores)),
      modality: str(r.modalitat) || "Presencial",
      centre: str(r.nom_entitat_formaci),
      place: str(r.nom_municipi) ? titleCasePlace(str(r.nom_municipi)) : null,
      family,
      ai: AI_TITLE.test(title),
      url: safeUrl(str(r.web)),
    });
  }
  return out;
}

const DIGITAL_AREA = "digitals / ofimàtica / tics";

function consorciPlanned(rows: Row[]): PlannedCourse[] {
  const byTitle = new Map<string, PlannedCourse>();
  for (const r of rows) {
    const title = cleanTitle(str(r.nom_de_l_acci));
    if (!title) continue;
    const ai = AI_TITLE.test(title);
    const digital = str(r.rea_professional).toLowerCase() === DIGITAL_AREA;
    if (!ai && !digital) continue;
    const key = title.toLocaleLowerCase("ca");
    const course = byTitle.get(key) ?? { title, ai, family: str(r.fam_lia_professional), hours: hoursOf(str(r.hores)), offers: [] };
    const offer: CourseOffer = {
      entity: str(r.entitat),
      place: str(r.nom_municipi) ? titleCasePlace(str(r.nom_municipi)) : null,
      modality: str(r.modalitat) || "Presencial",
      url: safeUrl(str(r.web)),
    };
    if (offer.entity && !course.offers.some((o) => o.entity === offer.entity && o.place === offer.place && o.modality === offer.modality)) course.offers.push(offer);
    byTitle.set(key, course);
  }
  for (const c of byTitle.values()) c.offers.sort((a, b) => (a.place ?? "").localeCompare(b.place ?? "", "ca") || a.entity.localeCompare(b.entity, "ca"));
  return [...byTitle.values()].filter((c) => c.offers.length);
}

async function build(): Promise<CoursesFeed> {
  const on = dayInCatalonia();
  const optional = { rows: [] as Row[], updated: null };
  const [soc, consorci, groups, municipalities] = await Promise.all([
    fetchRows(DATASET.soc, {
      $select: "codicurs,nomcurs,codiarea,duradacurs,nommodalitat,datainici,preinscripcio,nomcentre,codimunicipi,temari",
      $where: `datainici >= '${on}T00:00:00'`,
      $limit: "5000",
    }),
    fetchRows(DATASET.consorci, {
      $select: "identificador,fam_lia_professional,rea_professional,nom_de_l_acci,entitat,codi_municipi,nom_municipi,modalitat,hores,web",
      $limit: "20000",
    }),
    // Optional: the programmed groups with dates. Today it is almost empty; never fail for it.
    fetchRows(DATASET.consorciGroups, { $where: `data_inici >= '${on}T00:00:00'`, $limit: "5000" }).catch(() => optional),
    // «Codis postals per municipis de Catalunya»: the names for the SOC's municipality codes.
    fetchRows(DATASET.municipalities, { $select: "codi_municipi,nom_municipi", $limit: "5000" }).catch(() => optional),
  ]);
  // The SOC gives only the municipality code (INE, 5 digits without the leading zero). Names from the
  // municipalities table (6-digit code with check digit), else from the Consorci's data.
  const places = new Map<string, string>();
  for (const r of municipalities.rows) {
    const code = str(r.codi_municipi).slice(0, 5);
    if (/^\d{5}$/.test(code) && str(r.nom_municipi) && !places.has(code)) places.set(code, str(r.nom_municipi));
  }
  for (const r of consorci.rows) {
    const code = str(r.codi_municipi);
    if (/^\d{5}$/.test(code) && str(r.nom_municipi) && !places.has(code)) places.set(code, titleCasePlace(str(r.nom_municipi)));
  }
  return {
    fetchedAt: new Date().toISOString(),
    updated: { soc: soc.updated, consorci: consorci.updated },
    dated: [...socCourses(soc.rows, places, on), ...consorciGroups(groups.rows, on)],
    planned: consorciPlanned(consorci.rows),
  };
}

let cache: { at: number; feed: CoursesFeed } | null = null;
let inflight: Promise<CoursesFeed | null> | null = null;

/** The feed, refreshed every 6 hours; the last good copy if the portal fails; null if there is none. */
export async function getCoursesFeed(): Promise<CoursesFeed | null> {
  const age = cache ? Date.now() - cache.at : Infinity;
  if (cache && age < FRESH_MS) return cache.feed;
  inflight ??= build()
    .then((feed) => {
      cache = { at: Date.now(), feed };
      return feed;
    })
    .catch((err: unknown) => {
      console.error("[cursos] refresh failed:", err instanceof Error ? err.message : err);
      return cache && Date.now() - cache.at < STALE_MS ? cache.feed : null;
    })
    .finally(() => {
      inflight = null;
    });
  // With a usable copy, answer at once and let the refresh finish in the background.
  if (cache && age < STALE_MS) return cache.feed;
  return inflight;
}
