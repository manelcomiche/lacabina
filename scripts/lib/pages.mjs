// The URL of a page in each language, from the app's own table (src/lib/i18n.ts). Importing a .ts
// file needs Node's type stripping (Node 26, see .nvmrc); the npm scripts that do it silence the
// MODULE_TYPELESS_PACKAGE_JSON warning, since package.json cannot declare "type": "module" (the
// standalone server that Next.js writes is CommonJS).
import { localePath } from "../../src/lib/i18n.ts";

// Blog posts have a slug of their own in each language, so the app's table does not list them.
const EN_POSTS = {
  "/blog/que-diu-loit-de-la-feina-administrativa": "/en/blog/what-the-ilo-says-about-office-work",
};

/** A page's path in a language, from its Catalan path: pagePath("/vol", "en") → "/en/simulator". */
export const pagePath = (path, lang) => (lang === "en" ? (EN_POSTS[path] ?? localePath(path, "en")) : path);
