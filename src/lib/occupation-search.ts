// Occupation search. scripts/check-occupations.mjs runs this very code as it is (see the note in
// tsconfig.json). Re-exported by lib/occupations.ts.

import type { OccupationSummary } from "./occupations";
import { foldAccents } from "./text.ts";

/** Lower case, no accents or punctuation ("Auxiliar d'Infermeria" → "auxiliar d infermeria", "ŀl" → "ll"). */
export function normalizeSearch(text: string): string {
  return foldAccents(text)
    .replace(/ŀ/g, "l")
    .replace(/·/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const STOPWORDS = new Set(
  "a al amb and con d de del dels el els en for i in l la las les los o of or para per the un una y".split(" "),
);

type Field = { text: string; tokens: string[]; weight: number };
type Prepared = { o: OccupationSummary; fields: Field[] };

const prepared = new WeakMap<OccupationSummary[], Prepared[]>();

function prepare(index: OccupationSummary[]): Prepared[] {
  let p = prepared.get(index);
  if (!p) {
    const field = (s: string, weight: number): Field => {
      const text = normalizeSearch(s);
      return { text, tokens: text.split(" ").filter(Boolean), weight };
    };
    p = index.map((o) => ({
      o,
      fields: [field(o.ca, 3), field(o.code, 3), field(o.en, 2), ...o.terms.map((t) => field(t, 2))],
    }));
    prepared.set(index, p);
  }
  return p;
}

/** What may differ between two forms of the same word: a short gender/number ending. */
const ENDING = /^[aeiosnuvdt]{0,3}$/;

function commonPrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

/** 2 = same word, 1 = same word up to gender/number or still being typed, 0 = no match. */
function tokenMatch(q: string, t: string): number {
  if (q === t) return 2;
  if (t.startsWith(q)) return 1; // typing in progress, or singular vs plural ("cambrer" → "cambrers")
  // gender and number endings: "infermera" ~ "infermeres", "administrativa" ~ "administratius",
  // "advocada" ~ "advocats"; but not "fuster" ~ "fusta" or "cambrer" ~ "cambra"
  if (q.length < 5) return 0;
  const n = commonPrefix(q, t);
  return n >= 4 && ENDING.test(q.slice(n)) && ENDING.test(t.slice(n)) ? 1 : 0;
}

/**
 * 100 = the same text; 90–95 = the same words up to gender and number ("comptable" ~
 * "Comptables", "infermera" ~ "infermer o infermera"); 30–65 = every query word is in the
 * field, fewer points the more other words it has; 0 = some query word is missing.
 */
function fieldScore(query: string, q: string[], f: Field): number {
  if (!f.tokens.length) return 0;
  if (f.text === query) return 100;
  let exact = 0;
  for (const qt of q) {
    let best = 0;
    for (const ft of f.tokens) {
      best = Math.max(best, tokenMatch(qt, ft));
      if (best === 2) break;
    }
    if (!best) return 0;
    if (best === 2) exact++;
  }
  let extra = 0;
  for (const ft of f.tokens) if (!STOPWORDS.has(ft) && !q.some((qt) => tokenMatch(qt, ft))) extra++;
  if (!extra) return 90 + Math.min(exact, 5);
  const starts = f.text.startsWith(query) ? 20 : 0;
  return 40 + starts + exact * 5 - Math.min(extra, 10);
}

/**
 * Find occupations by what people call themselves: Catalan, Spanish or English titles and ESCO
 * labels, ignoring case, accents and punctuation, and tolerant of gender and number endings
 * ("infermera", "cambrer", "conductor de camió"). Results are ordered by how well the words
 * match, never by exposure.
 */
export function searchOccupations(index: OccupationSummary[], query: string, limit = 10): OccupationSummary[] {
  const norm = normalizeSearch(query);
  if (!norm) return [];
  const all = norm.split(" ");
  const words = all.filter((w) => !STOPWORDS.has(w));
  const q = words.length ? words : all;
  const scored: { o: OccupationSummary; score: number }[] = [];
  for (const { o, fields } of prepare(index)) {
    // The best field decides; other matching fields (more names for the same job) break ties.
    let best = 0;
    let sum = 0;
    for (const f of fields) {
      const s = fieldScore(norm, q, f) * f.weight;
      best = Math.max(best, s);
      sum += s;
    }
    if (best > 0) scored.push({ o, score: best + Math.min(15, (sum - best) * 0.05) });
  }
  scored.sort((a, b) => b.score - a.score || a.o.code.localeCompare(b.o.code));
  return scored.slice(0, limit).map((s) => s.o);
}
