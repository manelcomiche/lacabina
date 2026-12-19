// "flight": the model rewords the composed draft of a practice flight, line by line, without
// fixing the errors planted in it. The planted errors are chosen on the server
// (app/api/copilot/route.ts), never by the client or the model.

import { composeFlight, FLIGHT_BY_ID, type FlightLine } from "../data";
import { flightByIdFor } from "../flights";
import type { Lang } from "../i18n";
import { boundedText, hasKeepWord, hasPlaceholder, notForeign, polish, sameNumbers } from "./gate";
import type { ActionSpec, FlightIn } from "./types";

function promptCa(i: FlightIn): string {
  const f = FLIGHT_BY_ID[i.flightId];
  const lines = (i.composed ?? composeFlight(i.flightId, Math.random, "ca")).map((l, n) => `${n + 1}. ${l.text}${l.keep.length ? `  [conserva: ${l.keep.join(", ")}]` : ""}`);
  return [
    `Exercici de formació. Aquest és l'esborrany del document "${f.draftTitle}" (${f.task.toLowerCase()}):`,
    lines.join("\n"),
    "",
    "Reescriu cada línia amb paraules diferents, com ho faria una persona d'oficina, mantenint el mateix sentit.",
    "Regles estrictes:",
    "- El mateix nombre de línies i en el mateix ordre.",
    "- Conserva EXACTAMENT totes les xifres, dates, imports i números de factura de cada línia, i les paraules indicades a [conserva: ...].",
    "- NO corregeixis res, encara que et sembli incorrecte: és un exercici i alguns errors hi són expressament.",
    "- No afegeixis informació nova ni noms de persona. Línies curtes. No escriguis el text [conserva: ...].",
    'Format: {"lines":["línia 1","línia 2","..."]}',
  ].join("\n");
}

function promptEn(i: FlightIn): string {
  const f = flightByIdFor("en")[i.flightId];
  const lines = (i.composed ?? composeFlight(i.flightId, Math.random, "en")).map((l, n) => `${n + 1}. ${l.text}${l.keep.length ? `  [keep: ${l.keep.join(", ")}]` : ""}`);
  return [
    `Training exercise. This is the draft of the document "${f.draftTitle}" (${f.task.toLowerCase()}):`,
    lines.join("\n"),
    "",
    "Rewrite each line with different words, as an office worker would, keeping the same meaning.",
    "Strict rules:",
    "- The same number of lines, in the same order.",
    "- Keep EXACTLY every figure, date, amount and invoice number of each line, and the words listed in [keep: ...].",
    "- DO NOT correct anything, even if it looks wrong: it is an exercise and some mistakes are there on purpose.",
    "- Do not add new information or names of people. Short lines. Do not write the text [keep: ...].",
    'Format: {"lines":["line 1","line 2","..."]}',
  ].join("\n");
}

/** The marker of the `keep` words in the prompt, which the answer must not copy. */
const KEEP_MARKER: Record<Lang, RegExp> = { ca: /\[conserva/i, en: /\[keep/i };

export const flight: ActionSpec<"flight"> = {
  prompt: (i, lang) => (lang === "en" ? promptEn(i) : promptCa(i)),

  // The model only rewords our composed lines; every number and `keep` word must survive, so
  // planted errors (and their explanations) stay valid.
  validate(v, input, lang) {
    const composed = input?.composed;
    if (!composed || !Array.isArray(v.lines) || v.lines.length !== composed.length) return null;
    const out: FlightLine[] = [];
    for (const [n, raw] of (v.lines as unknown[]).entries()) {
      const rawText = boundedText(typeof raw === "string" ? raw : (raw as { text?: unknown })?.text, 220);
      const text = rawText && lang === "ca" ? polish(rawText) : rawText;
      const src = composed[n];
      if (!text || hasPlaceholder(text) || KEEP_MARKER[lang].test(text)) return null;
      if (!sameNumbers(text, src.text)) return null;
      if (!src.keep.every((k) => hasKeepWord(text, k))) return null;
      out.push(src.error ? { text, error: src.error } : { text });
    }
    return notForeign(out.map((l) => l.text).join(" "), lang) ? { lines: out } : null;
  },

  fallback: (i, lang) => ({ lines: (i.composed ?? composeFlight(i.flightId, Math.random, lang)).map(({ text, error }) => (error ? { text, error } : { text })) }),
};
