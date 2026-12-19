import type { Lang } from "./i18n";

/** Who runs the site, shown on the legal pages. */
export const OWNER = {
  name: "Manel Comiche",
  town: "Barcelona",
  email: "hola@lacabina.cat",
};

/**
 * The owner's tax ID (NIF), which the legal notice must show. It is read at request time from `OWNER_NIF` so that it
 * stays out of the code; the pages that show it call `connection()` first. Empty when the variable is not set.
 */
export function ownerNif(): string {
  return process.env.OWNER_NIF?.trim() ?? "";
}

export const LEGAL_UPDATED = "19 de desembre de 2026";

/** Date of the last update of the legal pages, in each language (the English pages are translations of the Catalan ones). */
export const LEGAL_UPDATED_IN: Record<Lang, string> = { ca: LEGAL_UPDATED, en: "19 December 2026" };

/**
 * The project's governance documents, published as PDFs in public/documents/ and linked from the AI transparency pages.
 * They are the versions delivered with the Phase 3 report (fase3/governanca/ in the project's repository), always in
 * Catalan: regenerate them there and copy them here when a document changes.
 */
export const GOVERNANCE_DOCS: { file: string; title: Record<Lang, string> }[] = [
  {
    file: "aipd-lleugera.pdf",
    title: { ca: "Avaluació d'impacte relativa a la protecció de dades (AIPD)", en: "Data protection impact assessment (DPIA)" },
  },
  {
    file: "reglament-ia-art-6-4.pdf",
    title: { ca: "Documentació de l'article 6(4) del Reglament d'IA", en: "AI Act, Article 6(4) documentation" },
  },
  { file: "fitxa-transparencia-algorismica.pdf", title: { ca: "Fitxa de transparència algorísmica", en: "Algorithmic transparency record" } },
  { file: "registre-de-canvis.pdf", title: { ca: "Registre de canvis", en: "Change log" } },
];
