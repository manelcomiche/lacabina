// Helpers shared by bench-copilot.mjs and bias-test.mjs. They re-read raw model
// answers (dev server, x-lacabina-debug) and say WHY the quality gate would drop
// them, so we can count how many real answers each rule discards. The rules are the
// app's own (src/lib/copilot/gate.ts), imported as they are.
import { boundedText, hasPlaceholder, looksCatalan, parseJson, polish, unknownFigures } from "../src/lib/copilot/gate.ts";
import { CATALOG_DEFS } from "../src/lib/data/catalog.ts";
import { appPath, readJson } from "./lib/paths.mjs";

export { looksCatalan };

/** ILO score of each catalogue task and, for the general mode, of every task of the occupation atlas ("5131-4"). */
export function iloScores() {
  const inst = readJson(appPath("src", "data", "instruments.json"));
  const out = {};
  for (const { id, ref } of CATALOG_DEFS) out[id] = (ref.ilo && inst.ilo.tasks[ref.ilo]?.score) ?? null;
  // General mode: every ILO task of the occupation atlas, the only figure its explanation may quote.
  const index = readJson(appPath("public", "data", "isco", "index.json"));
  for (const o of index.occupations) {
    const d = readJson(appPath("public", "data", "isco", `${o.code}.json`));
    for (const t of d.tasks) out[t.id] = t.score;
  }
  return out;
}

/**
 * Re-checks a raw Catalan `explain` answer rule by rule, as the app's gate does (explanation of
 * at most 600 characters, polished, then placeholders, language and figures). `figuresOnly` = the
 * answer is dropped by the figure rule (a percentage, or a figure other than the task's ILO
 * score `score`) and by nothing else.
 */
export function explainVerdict(raw, score) {
  let text = null;
  try {
    const explanation = boundedText(parseJson(raw)?.explanation, 600);
    text = explanation && polish(explanation);
  } catch {}
  if (!text) return { text: null, reasons: ["json"], figures: [], figuresOnly: false };
  const reasons = [];
  if (hasPlaceholder(text)) reasons.push("placeholder");
  if (!looksCatalan(text)) reasons.push("language");
  const figures = unknownFigures(text, score, "ca");
  if (figures.includes("%")) reasons.push("percent");
  if (figures.some((f) => f !== "%")) reasons.push("figure");
  return { text, reasons, figures, figuresOnly: figures.length > 0 && reasons.every((r) => r === "percent" || r === "figure") };
}
