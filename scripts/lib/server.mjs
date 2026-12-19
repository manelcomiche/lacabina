// Where the scripts find a running app. Every browser or API script takes the base URL as its
// first argument; without it they use http://localhost:3000, the default of `next start` and
// `next dev`.
const DEFAULT_PORT = 3000;
const DEFAULT_BASE_URL = `http://localhost:${DEFAULT_PORT}`;

/** The base URL given on the command line (or the default), without a trailing slash. */
export const baseUrl = (arg) => (arg || DEFAULT_BASE_URL).replace(/\/+$/, "");

/**
 * The site and the language to check, from a URL that may point at an English page:
 * "http://localhost:3000/en" (or ".../en/passport") → { base: "http://localhost:3000", lang: "en" };
 * any other path → Catalan.
 */
export function siteAndLang(arg) {
  const url = new URL(baseUrl(arg));
  const en = url.pathname === "/en" || url.pathname.startsWith("/en/");
  return { base: url.origin, lang: en ? "en" : "ca" };
}
