// Text primitives shared by the deterministic matchers, the occupation search, the files the app
// builds and the pages. Free of imports: scripts load it through lib/occupation-search.ts.

/** Lower case without accents: "Intel·ligència" → "intel·ligencia". */
export function foldAccents(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * Text as the deterministic matchers compare it (the keyword detector, the workshop checks):
 * lower case, no accents, no Catalan middle dot, and typographic apostrophes made plain.
 */
export function foldForMatching(text: string): string {
  return foldAccents(text).replace(/·/g, "").replace(/’/g, "'");
}

/** "D'on surten les xifres" → "don-surten-les-xifres", for anchors and file names. */
export function slugify(text: string): string {
  return foldAccents(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Text for XML element content or a double-quoted attribute (Europass, the PDF's XMP, RSS). */
export function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
