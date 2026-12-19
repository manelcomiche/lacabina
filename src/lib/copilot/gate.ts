// The rules of the copilot's quality gate, used by each action's validation (./tasks.ts …): the
// answer is in the page's language, carries no placeholder, quotes no figure the sources do not
// give, and a reworded line keeps its numbers and `keep` words. Free models sometimes answer in
// English or Spanish, or leak placeholders that some providers inject: such answers are
// rejected so the next model in the chain (or the prepared answer) is used instead.
//
// scripts/copilot-gate.mjs and scripts/check-flights.mjs import this file as it is (see the
// note in tsconfig.json), so they apply these very rules.

import { fmtNum, type Lang } from "../i18n.ts";

/** The model's answer as JSON, without the Markdown fences or text some models add around it. */
export function parseJson(raw: string): unknown {
  const cleaned = raw.replace(/```(?:json)?/gi, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("no json");
  return JSON.parse(cleaned.slice(start, end + 1));
}

/** A non-empty string of at most `max` characters, trimmed; anything else is null. */
export const boundedText = (v: unknown, max: number) => (typeof v === "string" && v.trim().length > 0 && v.length <= max ? v.trim() : null);

// ---------- language ----------
const EN = /\b(the|and|with|for|of|my|is|are|this|that|you|your)\b/g;
const ES = /\b(y|los|las|con|para|pero|también|está|realizo|enseñar|hemos|usted|trabajo|trabajar|tengo|hago)\b|ñ/gi;
const CA = /\b(i|amb|per|els|les|de|la|que|és|una|del|com|teva|teu|meu|continua)\b|l'|d'|·l/gi;
const PLACEHOLDER = /\[[A-Z_ÀÈÉÍÒÓÚ]{3,}\]/;
// The mirror of the Catalan check for the English pages: English function words must be there,
// and Catalan or Spanish ones must not. Catalan proper names (a street, «Oficina de Treball del
// SOC») leave a word or two, hence the small allowance.
const CA_ONLY = /\b(amb|per|els|les|és|una|del|dels|com|teva|teu|meu|seva|continua|aquesta|aquest|també|però|perquè|feina)\b|\b[ld]'(?=[a-zà-ú])|·l/gi;
const EN_WORDS = /\b(the|and|with|for|of|my|is|are|this|that|you|your|to|it|can|not|in)\b/gi;

const count = (text: string, re: RegExp) => text.match(re)?.length ?? 0;
const wordCount = (text: string) => text.split(/\s+/).length;

export function looksCatalan(text: string): boolean {
  const words = wordCount(text);
  const en = count(text, EN);
  const es = count(text, ES);
  const ca = count(text, CA);
  if (words < 6) return en === 0 && !/ñ/i.test(text);
  return ca >= Math.max(2, words * 0.08) && en <= words * 0.05 && es <= Math.max(1, ca * 0.25);
}

export function looksEnglish(text: string): boolean {
  const words = wordCount(text);
  const en = count(text, EN_WORDS);
  const ca = count(text, CA_ONLY);
  const es = count(text, ES);
  if (/ñ/i.test(text)) return false;
  if (words < 6) return ca === 0 && es === 0;
  return en >= Math.max(2, words * 0.08) && ca <= Math.max(1, words * 0.04) && es <= Math.max(1, words * 0.03);
}

/** For data-like documents (invoice rows) that carry few function words: no more than a trace of another language. */
export function notForeign(text: string, lang: Lang): boolean {
  const words = wordCount(text);
  if (lang === "en") return !/ñ/i.test(text) && count(text, CA_ONLY) <= Math.max(1, words * 0.04) && count(text, ES) <= 1;
  return count(text, EN) <= words * 0.05 && count(text, ES) <= 1;
}

/** For short phrases (a task the person added): any word of another language gives it away. */
export function hasForeignWords(text: string, lang: Lang): boolean {
  if (/ñ/i.test(text)) return true;
  return lang === "en" ? count(text, CA_ONLY) > 0 || count(text, ES) > 0 : count(text, EN) > 0;
}

/** A placeholder such as [NOM] or [PERSON_NAME]. */
export const hasPlaceholder = (text: string) => PLACEHOLDER.test(text);

// ---------- polish ----------
// Deterministic fixes for recurring slips of free models in Catalan. Applied
// to every generated text before validation; the person can still edit it.
const POLISH: [RegExp, string][] = [
  [/\bqu'(?=[A-Za-zÀ-ÿ])/g, "que "],
  [/continua sent (teva|la persona|seva)\b/g, "continua sent cosa teva"],
  [/\bl'informació/g, "la informació"],
  [/\bL'informació/g, "La informació"],
  [/\bl'IA\b/g, "la IA"],
  [/\bL'IA\b/g, "La IA"],
  [/\bacords preses\b/g, "acords presos"],
  [/\brecibes\b/g, "rebuts"],
  [/^Gestione\b/, "Gestiono"],
  [/^Escriu\b/, "Escric"],
  [/^Trabajo\b/, "Treballo"],
  [/^Realizo\b/, "Faig"],
  [/^Respon\b/, "Responc"],
  [/\bi respon\b/g, "i responc"],
  [/estabil·litat/g, "estabilitat"],
  // Valencian first-person forms mixed into central Catalan text.
  [/\b(R|r)esole\b/g, "$1esolc"],
  [/\b(P|p)rioritze\b/g, "$1rioritzo"],
  [/\b(C|c)ol·labore\b/g, "$1ol·laboro"],
  [/\b(R|r)edacte\b/g, "$1edacto"],
  [/\b(D|d)etecte\b/g, "$1etecto"],
  [/\b(G|g)estione\b/g, "$1estiono"],
  [/\bAtencione\b/g, "Atenc"],
  // Seen with occupations other than 4110 (November 2026).
  [/\b(C|c)onduïsc\b/g, "$1ondueixo"],
  [/\b(V|v)etle\b/g, "$1etllo"],
  [/\b(D|d)isseny i (?=desenvolup)/g, "$1issenyo i "],
  [/\bAtenco\b/g, "Atenc"],
  [/(^|\s)At(?:eng|énc)(?=\s|$)/g, "$1Atenc"],
  [/\bde forma prompta\b/g, "amb rapidesa"],
  [/\bvols de pràctica\b/g, "pràctiques"],
  // Slips seen with the Dots, Cohere and MiniMax free models (October 2026).
  [/\bdels dades\b/g, "de les dades"],
  [/\bel borrador\b/g, "l'esborrany"],
  [/\bEl borrador\b/g, "L'esborrany"],
  [/\bdel borrador\b/g, "de l'esborrany"],
  [/\bborrador\b/g, "esborrany"],
  [/\bBorrador\b/g, "Esborrany"],
  [/\bno es prendre\b/g, "no es pren"],
  [/(^|\. )Treball amb\b/g, "$1Treballo amb"],
  // Apostrophe before a/e/o (unstressed i/u keep "la": la intel·ligència, la universitat).
  [/\b(l|L)a (?=[aeoàèéòó])/g, "$1'"],
];

/** A Catalan text with the known slips fixed (English texts are left as they are). */
export function polish(text: string): string {
  return POLISH.reduce((t, [re, to]) => t.replace(re, to), text.trim());
}

// ---------- figures ----------

/**
 * Numbers in a text, normalised ("05/10/2026" -> "5/10/2026"), plus their parts
 * ("5", "10", "2026") so "14 d'octubre" still matches a note saying "14/10".
 */
export function numbers(text: string): string[] {
  return (text.match(/\d+(?:[.,/]\d+)*/g) ?? []).map((n) => n.replace(/(^|[./,])0+(\d)/g, "$1$2"));
}

/** A reworded line keeps the numbers of its source: as many, and each of them found in the source. */
export function sameNumbers(text: string, source: string): boolean {
  const a = numbers(text);
  const b = numbers(source);
  return a.length === b.length && a.every((x) => b.includes(x));
}

/** A `keep` word of a flight line is in the text: as a whole word if it is short (3 letters or fewer). */
export function hasKeepWord(text: string, k: string): boolean {
  return k.length <= 3 ? new RegExp(String.raw`(^|[^\p{L}\p{N}])${k}($|[^\p{L}\p{N}])`, "iu").test(text) : text.toLowerCase().includes(k.toLowerCase());
}

const PERCENT: Record<Lang, RegExp> = { ca: /%|per cent/i, en: /%|per ?cent/i };

/**
 * The figures an explanation writes besides the task's ILO score as published ("0,63" in Catalan,
 * "0.63" in English), and "%" if it writes a percentage. The explanation may quote that score and
 * no other figure: no invented percentages.
 */
export function unknownFigures(text: string, score: number | null | undefined, lang: Lang): string[] {
  const allowed = score != null ? fmtNum(score, lang) : null;
  const figures = (text.match(/\d+[,.]\d+/g) ?? []).map((n) => (lang === "ca" ? n.replace(".", ",") : n)).filter((n) => n !== allowed);
  return PERCENT[lang].test(text) ? [...figures, "%"] : figures;
}
