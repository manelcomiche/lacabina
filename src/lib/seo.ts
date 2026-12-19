import type { Metadata } from "next";
import { localePath, OG_LOCALE, type Lang } from "./i18n";

// Search and social metadata. The pages are client components, so each route
// exports its metadata from a small server layout that calls pageMeta() (or routeMeta()
// in lib/route-meta.ts, which holds the titles of every page in both languages).

export const SITE = {
  url: "https://lacabina.cat",
  name: "LaCabina",
  tagline: "La IA fa de copilot. Tu portes els comandaments.",
  description:
    "Eina gratuïta en català per entendre com la IA canvia les tasques que fas cada dia, posar en valor el que ja saps fer i practicar amb un copilot d'IA.",
  author: "Manel Comiche",
  locale: "ca_ES",
  og: { url: "/og.png", width: 1200, height: 630, alt: "LaCabina: la IA fa de copilot, tu portes els comandaments" },
} as const;

/** What changes with the language: the default title, tagline, description and social card text. */
export const SITE_TEXT: Record<Lang, { home: string; tagline: string; description: string; ogAlt: string }> = {
  ca: {
    home: `${SITE.name} · Entén com la IA canvia la teva feina`,
    tagline: SITE.tagline,
    description: SITE.description,
    ogAlt: SITE.og.alt,
  },
  en: {
    home: `${SITE.name} · Understand how AI is changing your job`,
    tagline: "AI is the copilot. You stay in command.",
    description:
      "A free tool to understand how AI changes the tasks you do every day, recognise what you already know how to do and practise with an AI copilot.",
    ogAlt: "LaCabina: AI is the copilot, you stay in command",
  },
};

/** hreflang alternates of a page, from its Catalan path. */
export function languageAlternates(path: string) {
  return { ca: localePath(path, "ca"), en: localePath(path, "en"), "x-default": localePath(path, "ca") };
}

export function pageMeta({
  title,
  description,
  path,
  index = true,
  og = SITE.og,
  lang,
  article,
  feed,
  languages,
}: {
  /** Page title without the brand; null uses the site's default title. */
  title: string | null;
  description: string;
  /** The page's Catalan path ("/manual"), whatever the language: the English URL is derived from it. */
  path: string;
  /** Personal pages that only show the visitor's own data are kept out of search results. */
  index?: boolean;
  /** Social card; the site's own by default. */
  og?: { url: string; width: number; height: number; alt: string };
  lang: Lang;
  /** Blog posts: Open Graph type "article" with its dates (ISO) and tags. */
  article?: { publishedTime: string; modifiedTime: string; tags: string[] };
  /** RSS feed advertised by the page. */
  feed?: { url: string; title: string };
  /**
   * hreflang alternates (language tag → path) for pages whose URLs are not derived from the
   * Catalan path (blog posts have their own slug per language). Only output when the page exists
   * in more than one language.
   */
  languages?: Partial<Record<Lang, string>>;
}): Metadata {
  const full = title ? `${title} · ${SITE.name}` : SITE_TEXT[lang].home;
  const url = localePath(path, lang);
  const card = og === SITE.og ? { ...og, alt: SITE_TEXT[lang].ogAlt } : og;
  const alternateLanguages = languages
    ? Object.keys(languages).length > 1
      ? { ...languages, "x-default": languages.ca ?? url }
      : undefined
    : languageAlternates(path);
  const base = {
    siteName: SITE.name,
    locale: OG_LOCALE[lang],
    ...(alternateLanguages ? { alternateLocale: OG_LOCALE[lang === "ca" ? "en" : "ca"] } : {}),
    url,
    title: full,
    description,
    images: [card],
  };
  return {
    title: title ?? { absolute: full },
    description,
    alternates: {
      canonical: url,
      ...(alternateLanguages ? { languages: alternateLanguages } : {}),
      ...(feed ? { types: { "application/rss+xml": [{ url: feed.url, title: feed.title }] } } : {}),
    },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: article
      ? { ...base, type: "article", publishedTime: article.publishedTime, modifiedTime: article.modifiedTime, authors: [SITE.author], tags: article.tags }
      : { ...base, type: "website" },
    twitter: { card: "summary_large_image", title: full, description, images: [card.url] },
  };
}
