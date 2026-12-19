// Typed content for the blog. One file per post and language: src/content/blog/<lang>/<slug>.ts.
// A translation is a new file in the other language's folder with the same `key` and its own
// slug; index.ts pairs them (hreflang) and the routes only list the posts of their language.
//
// Every number in a post must come from the repo's data or documents, with the source named
// in the text or in a figure. No invented statistics and no quotes attributed to people.

/** Languages the blog is published in: Catalan (/blog) and English (/en/blog). */
export type Lang = "ca" | "en";

/** Inline text: plain string, a link (internal paths start with "/"), bold or italic. */
export type Inline = string | { text: string; href: string } | { b: string } | { i: string };

/** A run of text: a plain string or a list of inline pieces. */
export type Rich = string | Inline[];

type Table = {
  head: string[];
  rows: string[][];
  /** Columns aligned to the right (numbers), by index. */
  numeric?: number[];
};

export type Block =
  | { type: "p"; text: Rich }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; ordered?: boolean; items: Rich[] }
  /** Verbatim text from a document or the app (never from a person), with where it comes from. */
  | { type: "quote"; text: Rich; source: Rich }
  /** A table with a caption and its source, always visible. */
  | { type: "figure"; caption: Rich; table: Table; source: Rich }
  | { type: "callout"; title?: string; text: Rich }
  /** Call to action that opens a stage of the app. */
  | { type: "stage"; href: string; label: string; text: Rich };

/** What a post file exports. Reading time is computed from the text (index.ts). */
export type PostSource = {
  /** Same value in every language version of the post. */
  key: string;
  lang: Lang;
  /** URL segment, unique within its language. Lowercase ASCII and hyphens. */
  slug: string;
  title: string;
  /** Meta description and lede: one or two sentences, ideally under 160 characters. */
  description: string;
  /** ISO dates (YYYY-MM-DD). */
  date: string;
  updated: string;
  author: string;
  tags: string[];
  body: Block[];
  /** Closing note on how the text was written. */
  disclosure: string;
};

export type Post = PostSource & { readingMinutes: number; words: number };
