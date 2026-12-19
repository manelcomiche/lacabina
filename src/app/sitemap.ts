import type { MetadataRoute } from "next";
import { BLOG_BASE, blogLangs, postPath, postsFor, translationsOf } from "@/content/blog";
import { LANGS, localePath, type Lang } from "@/lib/i18n";
import { indexedPages } from "@/lib/route-meta";
import { languageAlternates, SITE } from "@/lib/seo";

const absolute = (paths: Partial<Record<string, string>>) =>
  Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, SITE.url + v]));

// Every indexable page (lib/route-meta.ts decides which) and the blog index, in Catalan and
// English with their hreflang alternates, heaviest first; then every blog post in the language
// it is written in (with its translations as alternates).
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const withBlog = blogLangs();
  // The blog index of a language changes when its newest post does.
  const blogUpdated = new Map(withBlog.map((l) => [BLOG_BASE[l], postsFor(l).map((p) => p.updated).sort().at(-1)]));
  const indexed: { path: string; priority: number }[] = [...indexedPages(), { path: BLOG_BASE.ca, priority: 0.6 }];
  // Heaviest first; pages of the same weight keep their order.
  const pages = indexed.sort((a, b) => b.priority - a.priority).flatMap(({ path, priority }) => {
    // The blog index only exists in the languages that have posts.
    const langs: readonly Lang[] = path === BLOG_BASE.ca ? withBlog : LANGS;
    const alternates = Object.fromEntries(Object.entries(languageAlternates(path)).filter(([k]) => k === "x-default" || langs.includes(k as Lang)));
    return langs.map((lang) => {
      const url = localePath(path, lang);
      const updated = blogUpdated.get(url);
      return {
        url: SITE.url + url,
        lastModified: updated ? new Date(updated) : lastModified,
        changeFrequency: "monthly" as const,
        priority,
        ...(langs.length > 1 ? { alternates: { languages: absolute(alternates) } } : {}),
      };
    });
  });
  const posts = withBlog.flatMap(postsFor).map((p) => {
    const translations = translationsOf(p);
    return {
      url: SITE.url + postPath(p),
      lastModified: new Date(p.updated),
      changeFrequency: "yearly" as const,
      priority: 0.5,
      ...(Object.keys(translations).length > 1
        ? { alternates: { languages: absolute({ ...translations, "x-default": translations.ca ?? postPath(p) }) } }
        : {}),
    };
  });
  return [...pages, ...posts];
}
