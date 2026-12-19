// The journey for any ISCO-08 occupation (the "general mode"), next to the detailed mode of
// ISCO 4110 (lib/data/ + lib/instruments.ts), which stays as it is.
//
// Which mode: no occupation chosen, or 4110 → detailed 4110 mode (hand-made catalogue with
// the ILO/Eloundou crosswalk). Any other code → general mode: the catalogue is the ILO
// tasks of that occupation, each with its own ILO 2025 score, and the ESCO skills of its
// group. Everything here is deterministic: no figure is computed or chosen by a model.
//
// Nothing here is client-only, so the server uses it too.

import { messages, type Lang } from "./i18n";
import { normalizeSearch } from "./occupation-search";

export const PILOT_ISCO = "4110";

export const ESCO_SKILL_PREFIX = "http://data.europa.eu/esco/skill/";

/** The ISCO code that switches on the general mode, or null for the detailed 4110 mode. */
export function generalIsco(occupation: string | null | undefined): string | null {
  return occupation && /^\d{4}$/.test(occupation) && occupation !== PILOT_ISCO ? occupation : null;
}

/** An ESCO skill id: the UUID at the end of its URI (after ESCO_SKILL_PREFIX). */
export const isEscoSkillId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);

/**
 * "Què continua sent teu", by ILO band. Generic on purpose: the ILO publishes a score per
 * task, not what stays human, and writing that per task with a model would be inventing it.
 * The page says it is the text of the band, not of the task.
 */
export const STILL_YOURS_BY_LEVEL: Record<1 | 2 | 3 | 4, string> = {
  1: "Fer la tasca: hi compten les mans, la presència, la relació o el criteri, i la IA no hi arriba.",
  2: "El gruix de la tasca i les decisions. La IA, com a molt, et pot preparar alguna peça concreta.",
  3: "Revisar el que proposi la IA, corregir-ho i decidir si és prou bo per fer-lo servir.",
  4: "Supervisar la IA: comprovar-ne el resultat, detectar-ne els errors i respondre del que surt.",
};

const STILL_YOURS_BY_LEVEL_EN: Record<1 | 2 | 3 | 4, string> = {
  1: "Doing the task: it takes hands, presence, relationships or judgement, and AI cannot reach it.",
  2: "Most of the task and the decisions. At most, AI can prepare a specific piece for you.",
  3: "Reviewing what AI proposes, correcting it and deciding whether it is good enough to use.",
  4: "Supervising AI: checking its output, spotting its mistakes and answering for the result.",
};

/** "What is still yours" by ILO band, in a language. */
export const stillYoursByLevel = (lang: Lang) => (lang === "en" ? STILL_YOURS_BY_LEVEL_EN : STILL_YOURS_BY_LEVEL);

const TEXT = messages({ ca: { task: "Tasca" }, en: { task: "Task" } });

/** First word of a task, for small labels ("Prendre nota de les comandes…" → "Prendre"). */
export function shortLabel(text: string, lang: Lang): string {
  const w = text.trim().split(/\s+/)[0] ?? "";
  const word = w.replace(/[.,;:]+$/, "");
  return word.length > 14 ? `${word.slice(0, 13)}…` : word || TEXT[lang].task;
}

// ---------- word stems, for deterministic matching ----------
// Used to (1) relate validated tasks to ESCO skills on /capital and (2) the demo-mode task
// detector. A crude, transparent rule: lower case without accents, words of 4+ letters that
// are not function words or very generic verbs, with the plural/feminine ending cut
// ("comandes", "comanda" → "comand"). The screen shows the shared words, so a person can see
// why a skill is suggested and ignore it.

const GENERIC = new Set(
  (
    "amb aquest aquesta aquests aquestes altre altra altres cada com dels des dins entre fins mitjancant molt para pels per perque quan quin quina segons sense sobre tots totes una uns unes " +
    "fer feia faig fent realitzar realitza dur portar duu gestionar gestio gestiona assegurar garantir mantenir manteniment utilitzar usar emprar aplicar aplicacio treballar treball feina " +
    "preparar preparacio controlar control proporcionar oferir donar prendre seguir supervisar coordinar organitzar comprovar verificar revisar elaborar establir participar ajudar assistir " +
    "activitat activitats tasca tasques persones persona diversos diverses relacionats relacionades relacionat relacionada tipus necessari necessaris necessaries adequat adequada adequats " +
    "general generals altres basic basics basica procediment procediments norma normes politica politiques equip equips eina eines material materials servei serveis informacio area arees " +
    "dades sistema sistemes metode metodes tecnica tecniques ahir vaig vam van dia avui mati tarda nit hora hores " +
    // English: the ILO and ESCO original labels, and what people write on the English pages.
    "about after also among based before being both each from have into more most other over such than that their them then there these they this those through under were what when where which while with within without your yours " +
    "perform performs performing carry carries carrying ensure ensures ensuring maintain maintains maintaining using provide provides providing make makes making take takes taking keep keeps " +
    "prepare prepares preparing control controls check checks checking review reviews reviewing manage manages managing work works working task tasks people person various related type types " +
    "general basic procedure procedures rule rules policy policies team teams tool tools material materials service services information area areas data system systems method methods " +
    "technique techniques yesterday today morning afternoon evening night hour hours spent done"
  ).split(" "),
);

function stem(token: string): string {
  let t = token;
  if (t.length > 5 && t.endsWith("es")) t = t.slice(0, -2);
  else if (t.length > 4 && (t.endsWith("s") || t.endsWith("a"))) t = t.slice(0, -1);
  return t.slice(0, 6);
}

/** Meaningful word stems of a text, with one original word for each (to show on screen). */
export function stems(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const w of normalizeSearch(text).split(" ")) {
    if (w.length < 4 || GENERIC.has(w)) continue;
    const s = stem(w);
    if (s.length >= 4 && !out.has(s)) out.set(s, w);
  }
  return out;
}

/** Words two texts share by stem (as written in `b`), or [] if none. */
export function sharedWords(a: Map<string, string>, b: Map<string, string>): string[] {
  return [...b.entries()].filter(([s]) => a.has(s)).map(([, w]) => w);
}

/** Demo-mode task detector: ILO tasks of the occupation whose text in `lang` shares a meaningful word with the text. */
export function overlapTasks(text: string, tasks: { id: string; ca: string; en: string }[], lang: Lang, max = 7): string[] {
  const own = stems(text);
  return tasks.filter((t) => sharedWords(own, stems(t[lang])).length > 0).slice(0, max).map((t) => t.id);
}
