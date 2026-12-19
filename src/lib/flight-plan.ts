// The final "Pla de vol": three concrete steps the person picks for the week after the
// journey (learn, practise, talk to someone), plus a calendar reminder built on the device.
//
// Pure logic, no React. Nothing here is ranked, scored or chosen by a model: every list is
// alphabetical and comes from the curated catalogues (lib/resources.ts, lib/flights/), and
// the person picks one option per step or none. The plan keeps only ids; titles and links
// are resolved from the catalogues each time, so a stale or tampered id simply disappears.
//
// Languages: every function that returns text takes the language (`lang`). Resource titles,
// providers and the names of public services come from the catalogues as they are (proper
// names stay in Catalan).

import { FLIGHT_BY_ID, flightByIdFor, flightsForIsco, type FlightId } from "./flights";
import { localePath, type Lang } from "./i18n";
import { PILOT_ISCO } from "./occupation-journey";
import { RESOURCE_BY_ID, SERVICE_BY_ID, resourcesFor, type Resource, type Topic } from "./resources";

export const PLAN_STEPS = ["aprendre", "practicar", "parlar"] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];

/** Ids only: `aprendre` a resource id, `practicar` a flight id or TALLER, `parlar` SOC or a municipality id. */
export type FlightPlan = Record<PlanStep, string | null>;

export const EMPTY_PLAN: FlightPlan = { aprendre: null, practicar: null, parlar: null };

/** The workshop (/taller) as a practice step. */
const TALLER = "taller";
/** The SOC employment offices as the "talk to someone" step (catalogue record soc-oficines). */
const SOC = "soc";
const SOC_RESOURCE = "soc-oficines";

const STEP_LABELS: Record<Lang, Record<PlanStep, string>> = {
  ca: {
    aprendre: "Aprendre",
    practicar: "Practicar",
    parlar: "Parlar-ne amb algú",
  },
  en: {
    aprendre: "Learn",
    practicar: "Practise",
    parlar: "Talk to someone",
  },
};

const STEP_HINTS: Record<Lang, Record<PlanStep, string>> = {
  ca: {
    aprendre: "Un curs o una acreditació pública per a les competències que et falten.",
    practicar: "Un vol de pràctica de la teva família d'ocupacions, o el taller de pilotatge.",
    parlar: "El servei d'ocupació del teu municipi o una oficina del SOC.",
  },
  en: {
    aprendre: "A public course or accreditation for the skills you are missing.",
    practicar: "A practice flight from your family of occupations, or the piloting workshop.",
    parlar: "Your municipality's employment service or a SOC office (Catalan public employment service).",
  },
};

/** The name of each step of the plan, in a language. */
export const planStepLabels = (lang: Lang) => STEP_LABELS[lang];
/** The line under each step of the plan, in a language. */
export const planStepHints = (lang: Lang) => STEP_HINTS[lang];

/** What a chosen (or offered) step shows: title, a short line under it and where it leads. */
export type PlanOption = {
  id: string;
  title: string;
  detail: string;
  /**
   * Absolute for outside services; a path of LaCabina for practice, in the plan's language
   * ("/vol?f=…", "/en/simulator?f=…"). LocalLink maps either form to the page's language.
   */
  href: string;
  external: boolean;
};

const collators: Record<Lang, Intl.Collator> = {
  ca: new Intl.Collator("ca", { sensitivity: "base" }),
  en: new Intl.Collator("en", { sensitivity: "base" }),
};
const byTitle = (lang: Lang) => (a: { title: string }, b: { title: string }) => collators[lang].compare(a.title, b.title);

/** The ISCO code the plan works with: the chosen occupation, or the pilot one (4110). */
export const planIsco = (occupation: string | null | undefined) => (occupation && /^\d{4}$/.test(occupation) ? occupation : PILOT_ISCO);

// ---------- validation ----------

const validId: Record<PlanStep, (id: string) => boolean> = {
  aprendre: (id) => !!RESOURCE_BY_ID[id] && isLearning(RESOURCE_BY_ID[id]),
  practicar: (id) => id === TALLER || id in FLIGHT_BY_ID,
  parlar: (id) => id === SOC || !!SERVICE_BY_ID[id],
};

/** A plan read from the browser: keeps only ids that still exist in the catalogues. */
export function sanitizePlan(raw: unknown): FlightPlan {
  const o = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out = { ...EMPTY_PLAN };
  for (const s of PLAN_STEPS) {
    const v = o[s];
    out[s] = typeof v === "string" && validId[s](v) ? v : null;
  }
  return out;
}

export function stepCount(plan: FlightPlan): 0 | 1 | 2 | 3 {
  return PLAN_STEPS.filter((s) => plan[s]).length as 0 | 1 | 2 | 3;
}

// ---------- the options of each step ----------

/** "Aprendre" offers courses and accreditations; guidance and services belong to "Parlar-ne". */
function isLearning(r: Resource): boolean {
  return r.kind === "curs" || r.kind === "acreditacio";
}

function resourceOption(r: Resource): PlanOption {
  return { id: r.id, title: r.title, detail: r.provider, href: r.url, external: true };
}

/**
 * Learning resources for an occupation and the skills the person still lacks, alphabetical.
 * When no resource matches those skills, falls back to every learning resource of the
 * occupation (`bySkills` false), so the step is never empty.
 */
export function learnOptions({ isco, skills, on }: { isco: string; skills: string[]; on?: string }): { list: Resource[]; bySkills: boolean } {
  const bySkill = skills.length ? resourcesFor({ isco, skills, on }).filter(isLearning) : [];
  if (bySkill.length) return { list: bySkill, bySkills: true };
  return { list: resourcesFor({ isco, on }).filter(isLearning), bySkills: false };
}

/** Topics present in a list of resources, for the person to narrow it down (no default, no order but the alphabet). */
export function topicsOf(list: Resource[]): Topic[] {
  return [...new Set(list.flatMap((r) => r.topics))];
}

/** Practice flights of the person's family plus the workshop, alphabetical. */
export function practiceOptions(isco: string, lang: Lang): PlanOption[] {
  const flights = flightsForIsco(isco).map((id) => practiceOption(id, isco, lang)!);
  return [...flights, practiceOption(TALLER, isco, lang)!].sort(byTitle(lang));
}

const PRACTICE_TEXT = {
  ca: {
    workshop: "Taller de pilotatge",
    workshopDetail: "Escrius una instrucció, un model real l'aplica i en revises el resultat.",
    flight: (title: string) => `Vol «${title}»`,
  },
  en: {
    workshop: "Piloting workshop",
    workshopDetail: "You write an instruction, a real model applies it and you check the result.",
    flight: (title: string) => `Flight “${title}”`,
  },
};

function practiceOption(id: string, isco: string, lang: Lang): PlanOption | null {
  const t = PRACTICE_TEXT[lang];
  if (id === TALLER)
    return {
      id,
      title: t.workshop,
      detail: t.workshopDetail,
      href: localePath(`/taller?isco=${encodeURIComponent(isco)}`, lang),
      external: false,
    };
  const f = flightByIdFor(lang)[id as FlightId];
  if (!f) return null;
  return { id, title: t.flight(f.title), detail: f.task, href: localePath(`/vol?f=${f.id}`, lang), external: false };
}

/** The municipal employment service (when the municipality is one of the AMB) and the SOC, alphabetical. */
export function talkOptions(municipality: string, lang: Lang): PlanOption[] {
  const out = [talkOption(SOC, lang)!];
  const own = municipality ? talkOption(municipality, lang) : null;
  if (own) out.push(own);
  return out.sort(byTitle(lang));
}

const SOC_TEXT = {
  ca: { title: "Oficina de Treball del SOC", detail: "A tot Catalunya. Troba la que et correspon pel codi postal." },
  en: { title: "Oficina de Treball del SOC (public employment office)", detail: "All over Catalonia. Find yours by postcode." },
};

function talkOption(id: string, lang: Lang): PlanOption | null {
  if (id === SOC) {
    // The catalogue record is the office finder; the step is the office itself.
    const r = RESOURCE_BY_ID[SOC_RESOURCE];
    return { id, ...SOC_TEXT[lang], href: r.url, external: true };
  }
  // Municipal services keep their own (Catalan) names.
  const s = SERVICE_BY_ID[id];
  if (!s) return null;
  return { id, title: s.service, detail: `${s.name}${s.phone ? ` · ${s.phone}` : ""}`, href: s.url, external: true };
}

const optionOf: Record<PlanStep, (id: string, isco: string, lang: Lang) => PlanOption | null> = {
  aprendre: (id) => resourceOption(RESOURCE_BY_ID[id]),
  practicar: practiceOption,
  parlar: (id, _isco, lang) => talkOption(id, lang),
};

/** A chosen step with its title and link, or null if it is empty or no longer exists. */
export function resolveStep(step: PlanStep, id: string | null, isco: string, lang: Lang): PlanOption | null {
  return id && validId[step](id) ? optionOf[step](id, isco, lang) : null;
}

type ResolvedStep = { step: PlanStep; label: string; option: PlanOption };

/** The chosen steps, in plan order, ready for the screen, the PDF, the JSON and the calendar. */
export function resolvePlan(plan: FlightPlan, isco: string, lang: Lang): ResolvedStep[] {
  const labels = planStepLabels(lang);
  return PLAN_STEPS.flatMap((step) => {
    const option = resolveStep(step, plan[step], isco, lang);
    return option ? [{ step, label: labels[step], option }] : [];
  });
}

/** A link that works outside the app (calendar, PDF, JSON): LaCabina paths get the origin. */
export function absoluteHref(o: PlanOption, origin: string): string {
  return o.external ? o.href : `${origin.replace(/\/$/, "")}${o.href}`;
}

// ---------- skills the person still lacks ----------

type Skill = { uri: string; ca: string | null; es: string; en?: string; relation: "essential" | "optional" };
/**
 * Catalan: ours, or ESCO's Spanish label. English: ESCO's original English label. The resource
 * catalogue matches skills by their Catalan keywords, so matching always uses the "ca" list;
 * the "en" one is only for showing.
 */
const label = (lang: Lang) => (s: Skill) => (lang === "en" && s.en ? s.en : (s.ca ?? s.es));

/** Essential skills of a route's target occupation that the person's occupation does not list (as on /rutes). */
export function missingForRoute(mine: { escoSkills: Skill[] }, target: { escoSkills: Skill[] }, lang: Lang, max = 15): string[] {
  const own = new Set(mine.escoSkills.filter((s) => s.relation === "essential").map((s) => s.uri));
  return target.escoSkills
    .filter((s) => s.relation === "essential" && !own.has(s.uri))
    .slice(0, max)
    .map(label(lang));
}

/** Essential skills of the person's occupation that they have not sealed on /capital. */
export function unsealedSkills(mine: { escoSkills: Skill[] }, sealedUris: Set<string>, lang: Lang, max = 15): string[] {
  return mine.escoSkills
    .filter((s) => s.relation === "essential" && !sealedUris.has(s.uri))
    .slice(0, max)
    .map(label(lang));
}

// ---------- reminder (.ics) ----------

export const REMINDERS = ["2s", "1m", "3m"] as const;
export type Reminder = (typeof REMINDERS)[number];
const REMINDER_LABELS: Record<Lang, Record<Reminder, string>> = {
  ca: { "2s": "D'aquí a 2 setmanes", "1m": "D'aquí a 1 mes", "3m": "D'aquí a 3 mesos" },
  en: { "2s": "In 2 weeks", "1m": "In 1 month", "3m": "In 3 months" },
};
/** The name of each reminder delay, in a language. */
export const reminderLabels = (lang: Lang) => REMINDER_LABELS[lang];

/** The local day of the reminder: 14 days later, or the same day 1 or 3 months later (the last day if that month is shorter). */
export function reminderDate(from: Date, when: Reminder): Date {
  if (when === "2s") return new Date(from.getFullYear(), from.getMonth(), from.getDate() + 14);
  const months = when === "1m" ? 1 : 3;
  const last = new Date(from.getFullYear(), from.getMonth() + months + 1, 0).getDate();
  return new Date(from.getFullYear(), from.getMonth() + months, Math.min(from.getDate(), last));
}

const pad = (n: number) => String(n).padStart(2, "0");
const icsDay = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const icsStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** RFC 5545 line folding: at most 75 octets per line, continuation lines start with a space. */
function foldIcsLine(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = out.length ? 74 : 75; // the leading space of a continuation line counts
    if (bytes + n > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

const ICS_TEXT = {
  ca: {
    summary: "Torna al teu pla de vol",
    intro: "El pla de vol que vas triar a LaCabina:",
    yours: "L'has triat tu: no és una recomanació ni l'ha fet cap IA.",
    passport: (url: string) => `El passaport és al navegador on el vas fer: ${url}`,
    prodid: "PRODID:-//LaCabina//Pla de vol//CA",
  },
  en: {
    summary: "Back to your flight plan",
    intro: "The flight plan you chose in LaCabina:",
    yours: "You chose it yourself: it is not a recommendation and no AI made it.",
    passport: (url: string) => `Your passport is in the browser where you made it: ${url}`,
    prodid: "PRODID:-//LaCabina//Flight plan//EN",
  },
};

/**
 * The reminder as an iCalendar file: one all-day event on the chosen day with an alarm at
 * 9:00, the chosen steps and their links, and the link back to the passport. It carries
 * nothing the person did not choose: no name, no occupation, no municipality other than the
 * service they picked. `steps` should come from resolvePlan() in the same language.
 */
export function planIcs(steps: ResolvedStep[], opts: { day: Date; now: Date; origin: string; uid: string }, lang: Lang): string {
  const t = ICS_TEXT[lang];
  const next = new Date(opts.day.getFullYear(), opts.day.getMonth(), opts.day.getDate() + 1);
  const back = `${opts.origin.replace(/\/$/, "")}${localePath("/passaport?tab=pla", lang)}`;
  const description = [
    t.intro,
    ...steps.map((s, i) => `${i + 1}. ${s.label}: ${s.option.title} · ${absoluteHref(s.option, opts.origin)}`),
    "",
    t.yours,
    t.passport(back),
  ].join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    t.prodid,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${opts.uid}@lacabina.cat`,
    `DTSTAMP:${icsStamp(opts.now)}`,
    `DTSTART;VALUE=DATE:${icsDay(opts.day)}`,
    `DTEND;VALUE=DATE:${icsDay(next)}`,
    `SUMMARY:${icsText(t.summary)}`,
    `DESCRIPTION:${icsText(description)}`,
    `URL:${back}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsText(t.summary)}`,
    "TRIGGER;RELATED=START:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldIcsLine).join("\r\n") + "\r\n";
}

// ---------- export ----------

const EXPORT_NOTE: Record<Lang, string> = {
  ca: "No és una recomanació de LaCabina: cada pas l'has triat tu d'una llista en ordre alfabètic.",
  en: "This is not a recommendation from LaCabina: you chose each step yourself from an alphabetical list.",
};

/** The plan in the JSON export: what was chosen, by whom, and that no model took part. The keys are the same in every language. */
export function planExport(plan: FlightPlan, isco: string, origin: string, lang: Lang) {
  return {
    triat_per_la_persona: true,
    generat_per_ia: false,
    nota: EXPORT_NOTE[lang],
    passos: resolvePlan(plan, isco, lang).map((s) => ({ pas: s.step, nom: s.label, titol: s.option.title, detall: s.option.detail, enllac: absoluteHref(s.option, origin) })),
  };
}
