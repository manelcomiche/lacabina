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
