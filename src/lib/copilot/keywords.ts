// Keyword detector of the 4110 catalogue tasks. Used as the demo-mode answer for "tasks" and,
// with a key, to add what the model missed. Found with scripts/bias-test.mjs (November 2026):
// plain substring matching treated equivalent texts differently. "administrativa" and "arxivar"
// hit "iva" (payroll) while "administratiu" did not; "telèfon" missed "teléfono"; Spanish,
// Valencian and Balearic wording or a doubled consonant lost tasks. Now a keyword must start a
// word, accents are ignored, and these variants count too.

import { CATALOG_BY_ID, dataFor, TASK_CATALOG } from "../data";
import type { Lang } from "../i18n";
import { foldForMatching as fold } from "../text";

const KEYWORD_VARIANTS: Record<string, string[]> = {
  "t-consultes": ["llamad", "llamé", "llame", "trucar", "truqu"],
  "t-acta": ["actes"],
  "t-registres": ["hoja de calculo", "fulla de calcul", "registro", "listado", "proveedor", "provehidor", "base de datos"],
  "t-factures": ["fatur", "albaran"],
  "t-incidencies": ["dos veces", "dos vegades", "queja", "queix", "reclam"],
  "t-correu": ["correo", "coreu", "correspondencia"],
  "t-agenda": ["calendario"],
  "t-documents": ["documen"],
  "t-arxiu": ["archiv", "escane", "digitaliz"],
  // "atendre" alone also caught phone queries ("atendre les consultes telefòniques"),
  // which only the formal register writes that way.
  "t-atencio": ["atendre gent", "atendre la gent", "atendre persones", "atendre el public", "atender al publico", "atender a la gente", "ventanilla"],
  "t-comandes": ["comand", "compres", "pedido", "presupuesto"],
  "t-nomines": ["contab"],
  "t-prioritzar": ["priorid"],
};

/** A regular expression per task that matches any of `words` at the start of a word, in folded text. */
function keywordRegExps(keywords: (id: string) => string[]) {
  return new Map(
    TASK_CATALOG.map((t) => {
      const words = [...new Set(keywords(t.id).map(fold))];
      const alt = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
      return [t.id, new RegExp(String.raw`(^|[^\p{L}\p{N}])(${alt})`, "u")];
    }),
  );
}

const KEYWORD_RE: Record<Lang, Map<string, RegExp>> = {
  ca: keywordRegExps((id) => [...CATALOG_BY_ID[id].keywords, ...(KEYWORD_VARIANTS[id] ?? [])]),
  // English catalogue keywords, plus the Catalan ones (someone on the English pages may still
  // write in Catalan or Spanish): the detector only proposes, the person confirms.
  en: keywordRegExps((id) => [...dataFor("en").CATALOG_BY_ID[id].keywords, ...(CATALOG_BY_ID[id]?.keywords ?? []), ...(KEYWORD_VARIANTS[id] ?? [])]),
};

/** Catalogue tasks whose keywords appear in the text (start of a word, accents ignored). */
export function keywordTasks(text: string, lang: Lang): string[] {
  const t = fold(text);
  return TASK_CATALOG.filter((c) => KEYWORD_RE[lang].get(c.id)?.test(t)).map((c) => c.id);
}
