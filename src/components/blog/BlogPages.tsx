// The blog pages and feed, shared by both languages: app/(ca)/blog/* and app/(en)/en/blog/*
// are thin route files that call these with their language. Posts are listed only in the
// language they are written in; translations of the same post share a `key` (hreflang).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BLOG_BASE, BLOG_UI, LANG_TAG, formatDate, getPost, postPath, postsFor, translationsOf } from "@/content/blog";
import type { Lang } from "@/lib/i18n";
import { SITE, pageMeta } from "@/lib/seo";
import { escapeXml as esc } from "@/lib/text";
import Link from "../LocalLink";
import { Icon, Panel, PlaneGlyph } from "../ui";
import { BlogBlocks } from "./BlogBlocks";

const feedUrl = (lang: Lang) => `${BLOG_BASE[lang]}/feed.xml`;
const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** hreflang alternates of the blog index: only the languages that have posts. */
function indexLanguages(): Partial<Record<Lang, string>> {
  return Object.fromEntries((["ca", "en"] as const).filter((l) => postsFor(l).length > 0).map((l) => [l, BLOG_BASE[l]]));
}

// ---------- index ----------

export function blogIndexMetadata(lang: Lang): Metadata {
  const ui = BLOG_UI[lang];
  return pageMeta({
    title: ui.name,
    description: ui.description,
    path: BLOG_BASE[lang],
    lang,
    feed: { url: feedUrl(lang), title: ui.title },
    languages: indexLanguages(),
  });
}

export function BlogIndexPage({ lang }: { lang: Lang }) {
  const ui = BLOG_UI[lang];
  const base = BLOG_BASE[lang];
  const posts = postsFor(lang);
  if (posts.length === 0) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE.url}${base}#blog`,
    url: `${SITE.url}${base}`,
    name: ui.title,
    description: ui.description,
    inLanguage: LANG_TAG[lang],
    publisher: { "@id": `${SITE.url}/#author` },
    isPartOf: { "@id": `${SITE.url}/#website` },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      "@id": `${SITE.url}${postPath(p)}#article`,
      url: `${SITE.url}${postPath(p)}`,
      headline: p.title,
      datePublished: p.date,
      dateModified: p.updated,
      author: { "@type": "Person", "@id": `${SITE.url}/#author`, name: p.author },
    })),
  };

  return (
    <Panel
      eyebrow={ui.name}
      title={ui.title}
      lede={ui.lede}
      className="legal blog"
      foot={
        <>
          <a className="btn ghost small" href={feedUrl(lang)}>
            <Icon name="radio" size={15} /> <span className="hide-xs">{ui.feedLead}</span>RSS
          </a>
          <Link className="btn orange" href="/">
            {ui.start} <PlaneGlyph size={15} />
          </Link>
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <ol className="blog-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <article className="blog-card">
              <p className="blog-meta">
                <time dateTime={p.date}>{formatDate(p.date, lang)}</time> · {ui.minutes(p.readingMinutes)}
              </p>
              <h2>
                <Link href={postPath(p)}>{p.title}</Link>
              </h2>
              <p>{p.description}</p>
              <ul className="blog-tags" aria-label={ui.tags}>
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

// ---------- post ----------

export const blogPostParams = (lang: Lang) => postsFor(lang).map((p) => ({ slug: p.slug }));

export function blogPostMetadata(lang: Lang, slug: string): Metadata {
  const post = getPost(lang, slug);
  if (!post) return {};
  return pageMeta({
    title: post.title,
    description: post.description,
    path: postPath(post),
    lang,
    article: { publishedTime: post.date, modifiedTime: post.updated, tags: post.tags },
    feed: { url: feedUrl(lang), title: BLOG_UI[lang].title },
    languages: translationsOf(post),
  });
}

export function BlogPostPage({ lang, slug }: { lang: Lang; slug: string }) {
  const post = getPost(lang, slug);
  if (!post) notFound();
  const ui = BLOG_UI[lang];
  const base = BLOG_BASE[lang];
  const url = `${SITE.url}${postPath(post)}`;
  const translations = Object.entries(translationsOf(post)).filter(([l]) => l !== lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated,
        inLanguage: LANG_TAG[lang],
        keywords: post.tags.join(", "),
        wordCount: post.words,
        timeRequired: `PT${post.readingMinutes}M`,
        image: `${SITE.url}${SITE.og.url}`,
        isAccessibleForFree: true,
        author: { "@type": "Person", "@id": `${SITE.url}/#author`, name: post.author },
        publisher: { "@id": `${SITE.url}/#author` },
        isPartOf: { "@type": "Blog", "@id": `${SITE.url}${base}#blog`, name: ui.title, url: `${SITE.url}${base}` },
        ...(translations.length
          ? { workTranslation: translations.map(([l, path]) => ({ "@type": "BlogPosting", "@id": `${SITE.url}${path}#article`, inLanguage: l })) }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url + (lang === "ca" ? "" : "/en") },
          { "@type": "ListItem", position: 2, name: ui.name, item: `${SITE.url}${base}` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <Panel
      eyebrow={ui.name}
      title={post.title}
      lede={post.description}
      className="legal blog blog-post"
      foot={
        <>
          <Link className="btn ghost small" href={base}>
            <span aria-hidden="true">←</span> {ui.allPosts}
          </Link>
          <Link className="btn orange" href="/">
            {ui.start} <PlaneGlyph size={15} />
          </Link>
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <p className="blog-meta">
        {post.author} · {ui.published} <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
        {post.updated !== post.date && (
          <>
            , {ui.updated} <time dateTime={post.updated}>{formatDate(post.updated, lang)}</time>
          </>
        )}{" "}
        · {ui.minutes(post.readingMinutes)}
      </p>
      <div className="blog-body">
        <BlogBlocks blocks={post.body} labels={ui} />
        <p className="blog-disclosure">{post.disclosure}</p>
        <ul className="blog-tags" aria-label={ui.tags}>
          {post.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

// ---------- RSS ----------

/** RFC 822 date at noon UTC, so the day never shifts with time zones. */
const rfc822 = (iso: string) => new Date(`${iso}T12:00:00Z`).toUTCString();

/** RSS 2.0 feed of one language's posts. */
export function blogFeed(lang: Lang): Response {
  const ui = BLOG_UI[lang];
  const posts = postsFor(lang);
  const home = `${SITE.url}${BLOG_BASE[lang]}`;
  const self = `${home}/feed.xml`;
  const items = posts
    .map((p) => {
      const url = `${SITE.url}${postPath(p)}`;
      return [
        "    <item>",
        `      <title>${esc(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(p.date)}</pubDate>`,
        `      <dc:creator>${esc(p.author)}</dc:creator>`,
        `      <description>${esc(p.description)}</description>`,
        ...p.tags.map((t) => `      <category>${esc(t)}</category>`),
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  const latest = posts.map((p) => p.updated).sort().at(-1) ?? "2026-12-05";
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(ui.title)}</title>
    <link>${home}</link>
    <atom:link href="${self}" rel="self" type="application/rss+xml"/>
    <description>${esc(ui.description)}</description>
    <language>${LANG_TAG[lang]}</language>
    <lastBuildDate>${rfc822(latest)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
