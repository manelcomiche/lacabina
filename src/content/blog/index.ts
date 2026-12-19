// Blog registry. To add a post: create src/content/blog/<lang>/<slug>.ts exporting a PostSource
// and list it in SOURCES. To translate one: same `key`, the other `lang`, its own slug.
//
// Routes: Catalan lives at /blog and /blog/<slug>, English at /en/blog and /en/blog/<slug>.
// Each route lists only the posts of its language; versions of the same post share a `key`.

import type { Block, Inline, Lang, Post, PostSource, Rich } from "./types";
import { post as oitFeinaAdministrativa } from "./ca/que-diu-loit-de-la-feina-administrativa";
import { post as copilotSequivoca } from "./ca/per-que-el-copilot-sequivoca";
import { post as queNoFa } from "./ca/que-no-fa-lacabina";
import { post as iloOfficeWork } from "./en/what-the-ilo-says-about-office-work";
import { post as copilotWrong } from "./en/why-the-copilot-gets-things-wrong";
import { post as doesNotDo } from "./en/what-lacabina-does-not-do";

export type { Block, Inline, Lang, Post, Rich } from "./types";

const SOURCES: PostSource[] = [oitFeinaAdministrativa, copilotSequivoca, queNoFa, iloOfficeWork, copilotWrong, doesNotDo];

export const BLOG_BASE: Record<Lang, string> = { ca: "/blog", en: "/en/blog" };

/** BCP 47 tags for hreflang, <html lang> and JSON-LD. */
export const LANG_TAG: Record<Lang, string> = { ca: "ca", en: "en" };

/** Interface strings of the blog pages, per language. */
export const BLOG_UI: Record<
  Lang,
  {
    name: string;
    title: string;
    lede: string;
    description: string;
    minutes: (n: number) => string;
    published: string;
    updated: string;
    allPosts: string;
    tags: string;
    /** Lead-in before "RSS" on the feed button; visually hidden on phones. */
    feedLead: string;
    start: string;
    source: string;
    /** Screen-reader note after a link that opens in a new tab. */
    newTab: string;
    /** Accessible name of a table whose caption is not plain text. */
    table: string;
    fromBlog: string;
  }
> = {
  ca: {
    name: "Blog",
    title: "Blog de LaCabina",
    lede: "Articles curts sobre com la IA canvia les tasques de la feina, d'on surten les dades de LaCabina i com revisar el que escriu un copilot. Amb la font a la vista.",
    description:
      "Articles en català sobre la IA i la feina: què diuen les dades públiques de l'OIT sobre les tasques de cada ocupació, com detectar els errors d'un copilot d'IA i com funciona LaCabina.",
    minutes: (n) => `${n} min de lectura`,
    published: "Publicat el",
    updated: "actualitzat el",
    allPosts: "Tots els articles",
    tags: "Temes",
    feedLead: "Subscriu-t'hi per ",
    start: "Prova LaCabina",
    source: "Font",
    newTab: " (s'obre en una pestanya nova)",
    table: "Taula",
    fromBlog: "Del blog",
  },
  en: {
    name: "Blog",
    title: "LaCabina blog",
    lede: "Short articles on how AI changes the tasks of a job, where LaCabina's data comes from and how to check what an AI copilot writes. Sources in plain sight.",
    description: "Articles on AI and work: what public ILO data say about the tasks of each occupation, how to spot an AI copilot's mistakes and how LaCabina works.",
    minutes: (n) => `${n} min read`,
    published: "Published on",
    updated: "updated on",
    allPosts: "All articles",
    tags: "Topics",
    feedLead: "Subscribe via ",
    start: "Try LaCabina",
    source: "Source",
    newTab: " (opens in a new tab)",
    table: "Table",
    fromBlog: "From the blog",
  },
};

// ---------- text helpers ----------

function inlineText(piece: Inline): string {
  if (typeof piece === "string") return piece;
  if ("href" in piece) return piece.text;
  if ("b" in piece) return piece.b;
  return piece.i;
}

const richText = (r: Rich): string => (typeof r === "string" ? r : r.map(inlineText).join(""));

function blockText(b: Block): string {
  switch (b.type) {
    case "p":
    case "callout":
      return richText(b.text);
    case "h2":
    case "h3":
      return b.text;
    case "list":
      return b.items.map(richText).join(" ");
    case "quote":
      return `${richText(b.text)} ${richText(b.source)}`;
    case "figure":
      return [richText(b.caption), b.table.head.join(" "), b.table.rows.flat().join(" "), richText(b.source)].join(" ");
    case "stage":
      return `${b.label} ${richText(b.text)}`;
  }
}

/** Plain text of a post (reading time, feed). */
const postText = (p: PostSource) => p.body.map(blockText).join("\n");

/** ~200 words a minute, rounded up: a careful read, tables included. */
function withReadingTime(p: PostSource): Post {
  const words = postText(p).split(/\s+/).filter(Boolean).length;
  return { ...p, words, readingMinutes: Math.max(1, Math.ceil(words / 200)) };
}

// ---------- registry ----------

// Newest first; posts of the same day keep their order in SOURCES (the sort is stable).
const POSTS: Post[] = SOURCES.map(withReadingTime).sort((a, b) => b.date.localeCompare(a.date));

{
  // Fail the build on a duplicate slug or a malformed one (it becomes a URL).
  const seen = new Set<string>();
  for (const p of POSTS) {
    const id = `${p.lang}/${p.slug}`;
    if (seen.has(id)) throw new Error(`blog: duplicate slug ${id}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) throw new Error(`blog: bad slug ${id}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || !/^\d{4}-\d{2}-\d{2}$/.test(p.updated)) throw new Error(`blog: bad date in ${id}`);
    seen.add(id);
  }
}

/** Posts of one language, newest first. */
export const postsFor = (lang: Lang): Post[] => POSTS.filter((p) => p.lang === lang);

export const getPost = (lang: Lang, slug: string): Post | undefined => POSTS.find((p) => p.lang === lang && p.slug === slug);

export const postPath = (p: Pick<Post, "lang" | "slug">) => `${BLOG_BASE[p.lang]}/${p.slug}`;

/** The same post in every language it exists in (for hreflang). */
export function translationsOf(p: Post): Partial<Record<Lang, string>> {
  const out: Partial<Record<Lang, string>> = {};
  for (const t of POSTS) if (t.key === p.key) out[t.lang] = postPath(t);
  return out;
}

/** Languages that have at least one post (only those get a blog index). */
export const blogLangs = (): Lang[] => [...new Set(POSTS.map((p) => p.lang))];

// ---------- dates ----------

const MONTHS_CA = ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-05" → "5 de desembre de 2026" / "5 d'octubre de 2026" / "December 5, 2026". */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (lang === "en") return `${MONTHS_EN[m - 1]} ${d}, ${y}`;
  const month = MONTHS_CA[m - 1];
  return `${d} ${/^[aeiou]/.test(month) ? "d'" : "de "}${month} de ${y}`;
}
