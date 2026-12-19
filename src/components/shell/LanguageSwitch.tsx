"use client";

import { useEffect, useState } from "react";
import { LANG_NAME, LANGS, localePath, type Lang } from "@/lib/i18n";

/**
 * The same page in another language. A full page load (each language has its own root layout); the
 * journey lives in localStorage and stays. Most URLs are derived from the Catalan path; a blog post
 * has its own slug per language, so the page's hreflang alternates (set by its metadata) win, and a
 * post that is not translated leads to the other language's blog index.
 */
function otherLanguageHref(path: string, lang: Lang): string {
  const fallback = path.startsWith("/blog/") ? localePath("/blog", lang) : localePath(path, lang);
  if (typeof document === "undefined") return fallback;
  const link = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}"]`);
  if (!link) return fallback;
  try {
    return new URL(link.href).pathname;
  } catch {
    return fallback;
  }
}

/** The language choice in the menu: the current language marked, the others as links to the same page. */
export function LanguageSwitch({ path, current, label, note }: { path: string; current: Lang; label: string; note: string }) {
  // Read the alternates after mounting (the menu opens on the client), so the server markup matches.
  const [hrefs, setHrefs] = useState<Partial<Record<Lang, string>>>({});
  useEffect(() => {
    setHrefs(Object.fromEntries(LANGS.filter((l) => l !== current).map((l) => [l, otherLanguageHref(path, l)])));
  }, [path, current]);
  return (
    <div className="lang-switch" role="group" aria-label={label}>
      <span className="menu-note">{label}</span>
      <div className="lang-options">
        {LANGS.map((l) =>
          l === current ? (
            <span key={l} className="lang-option on" aria-current="true" lang={l}>
              {LANG_NAME[l]}
            </span>
          ) : (
            <a key={l} className="lang-option" href={hrefs[l] ?? localePath(path, l)} hrefLang={l} lang={l}>
              {LANG_NAME[l]}
            </a>
          ),
        )}
      </div>
      <span className="menu-note">{note}</span>
    </div>
  );
}
