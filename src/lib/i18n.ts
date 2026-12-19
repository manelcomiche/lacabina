// Languages of the site. Catalan is the default and keeps the original URLs (they are linked
// from the guide PDF, posts and social media); English lives under /en with its own slugs.
//
// Where each language's text lives, by kind (Catalan is always the source):
// - Words the code writes (labels, sentences, templates with parameters): a typed dictionary
//   next to the code that uses it, read with useT(T) in a component (lib/lang-context.tsx) and
//   T[lang] elsewhere. `messages` infers the shape from the Catalan object only, so a missing
//   (or extra) English string fails `npm run typecheck`:
//
//     const T = messages({ ca: { hello: "Hola" }, en: { hello: "Hello" } });
//
// - Any other value that depends on the language (a regular expression, a word list, a
//   collator, one string): a Record<Lang, T>.
// - Content records with ids (the task catalogue, flights, games, workshop cases,
//   questionnaires): the English record is keyed by the same id, in a FOO_EN twin next to the
//   Catalan one or, when it is long, in a sibling file or folder (lib/data/en.ts,
//   lib/flights/en/, lib/workshop-en.ts). An accessor takes the language (dataFor(lang),
//   flightsFor(lang)) and the types or a load-time check make sure both have the same shape.
// - Long texts built with logic (the copilot's prompts and prepared answers): one function per
//   language, side by side in the same file.
// - Records from outside sources (the occupation atlas, ESCO) keep each language as a field
//   (`ca`, `en`), picked where they are shown.
// A `lang === "en" ? … : …` only chooses between two of these, never between two literal texts.
//
// Free of runtime imports: used by server layouts, client components, the API routes and the scripts.

export const LANGS = ["ca", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "ca";

/** Name of each language in itself, for the switcher. */
export const LANG_NAME: Record<Lang, string> = { ca: "Català", en: "English" };
/** Open Graph locale. */
export const OG_LOCALE: Record<Lang, string> = { ca: "ca_ES", en: "en_GB" };

export type Dict<T> = Record<Lang, T>;

/** A dictionary per language. The shape comes from `ca`; `en` must match it exactly. */
export function messages<T>(m: { ca: T; en: NoInfer<T> }): Dict<T> {
  return m;
}

// ---------- URLs ----------
// Every internal link is written with the Catalan path ("/punt-de-partida"); localePath() turns
// it into the English one ("/en/check-in"). Pages are identified by their Catalan path everywhere
// in the code (route metadata, the journey, the sitemap); catalanPath() goes back from any URL.

/** English slug of each page, by its Catalan path. A page missing here fails typecheck where it is used. */
const EN_PATHS = {
  "/": "/en",
  "/punt-de-partida": "/en/check-in",
  "/lectura": "/en/cockpit",
  "/capital": "/en/passport-control",
  "/destinacio": "/en/destination",
  "/rutes": "/en/routes",
  "/vol": "/en/simulator",
  "/taller": "/en/workshop",
  "/passaport": "/en/passport",
  "/manual": "/en/manual",
  "/professionals": "/en/professionals",
  "/recursos": "/en/resources",
  "/eines-ia": "/en/ai-tools",
  "/privacitat": "/en/privacy",
  "/avis-legal": "/en/legal-notice",
  "/transparencia-ia": "/en/ai-transparency",
} as const;

export type PagePath = keyof typeof EN_PATHS;

const CA_BY_EN: Record<string, string> = Object.fromEntries(Object.entries(EN_PATHS).map(([ca, en]) => [en, ca]));

function splitHref(href: string): [string, string] {
  const i = href.search(/[?#]/);
  return i < 0 ? [href, ""] : [href.slice(0, i), href.slice(i)];
}

/**
 * The URL of an internal path in a language. Accepts a query or hash ("/passaport?tab=quadern").
 * External URLs, mailto:, bare hashes and files ("/guia-orientadors.pdf") are returned as they are.
 * A Catalan path with no English slug gets the /en prefix (for example, future blog posts).
 */
export function localePath(href: string, lang: Lang): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [path, rest] = splitHref(href);
  const catalan = catalanPath(path);
  if (/\.[a-z0-9]+$/i.test(catalan) || catalan.startsWith("/api/") || catalan.startsWith("/data/")) return href;
  if (lang === "ca") return catalan + rest;
  const en = (EN_PATHS as Record<string, string>)[catalan] ?? (catalan === "/" ? "/en" : `/en${catalan}`);
  return en + rest;
}

/** The language of a URL path: English under /en, Catalan otherwise. */
export function langOfPath(path: string): Lang {
  return path === "/en" || path.startsWith("/en/") ? "en" : "ca";
}

/** The Catalan path of a page, from its URL in any language: "/en/check-in" → "/punt-de-partida". */
export function catalanPath(path: string): string {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (langOfPath(clean) === "ca") return clean || "/";
  return CA_BY_EN[clean] ?? (clean.slice(3) || "/");
}

// ---------- formatting ----------

/** Decimal comma in Catalan, point in English: 0.6346 → "0,63" / "0.63". Figures are never rounded differently. */
export function fmtNum(n: number, lang: Lang, digits = 2): string {
  const s = n.toFixed(digits);
  return lang === "ca" ? s.replace(".", ",") : s;
}
