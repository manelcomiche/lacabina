"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo } from "react";
import { DEFAULT_LANG, localePath, type Dict, type Lang } from "./i18n";

// The language of the page comes from its root layout (app/(ca) or app/(en)), never from the
// browser or a saved preference: the URL decides, so a shared link opens in the same language.

const LangCtx = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangCtx.Provider value={lang}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** The current language's entry of a dictionary built with messages(). */
export function useT<T>(dict: Dict<T>): T {
  return dict[useContext(LangCtx)];
}

/** Turns a Catalan internal path into the current language's URL. */
export function useLocalePath() {
  const lang = useLang();
  return useCallback((href: string) => localePath(href, lang), [lang]);
}

/** next/navigation's router, with push/replace taking Catalan paths like the links do. */
export function useLocalRouter() {
  const router = useRouter();
  const lang = useLang();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, opts?: Parameters<typeof router.push>[1]) => router.push(localePath(href, lang), opts),
      replace: (href: string, opts?: Parameters<typeof router.replace>[1]) => router.replace(localePath(href, lang), opts),
    }),
    [router, lang],
  );
}
