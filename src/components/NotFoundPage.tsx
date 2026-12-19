import type { Metadata } from "next";
import { messages, type Lang } from "@/lib/i18n";
import Link from "./LocalLink";
import { Panel, PlaneGlyph } from "./ui";

// The 404 page of each language (app/(ca)/not-found.tsx and app/(en)/en/not-found.tsx). Unknown
// URLs reach it through the catch-all route of each group ([...missing]/page.tsx).

const T = messages({
  ca: {
    meta: "Pàgina no trobada",
    eyebrow: "404 · Fora de ruta",
    title: "Aquesta pàgina no existeix",
    lede: "L'adreça no porta enlloc: potser s'ha escrit malament o la pàgina ha canviat de lloc.",
    manual: "Manual de vol",
    home: "Torna a l'inici",
    body: "LaCabina t'ajuda a entendre com la IA canvia la teva feina. El recorregut comença a la pàgina d'inici.",
  },
  en: {
    meta: "Page not found",
    eyebrow: "404 · Off course",
    title: "This page doesn't exist",
    lede: "The address doesn't lead anywhere: it may have been mistyped or the page may have moved.",
    manual: "Flight manual",
    home: "To the home page",
    body: "LaCabina helps you understand how AI is changing your job. The journey starts on the home page.",
  },
});

export function notFoundMetadata(lang: Lang): Metadata {
  return { title: T[lang].meta, robots: { index: false, follow: true }, alternates: null };
}

export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <Panel
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
      foot={
        <>
          <Link className="btn ghost small" href="/manual">
            {t.manual}
          </Link>
          <Link className="btn orange" href="/">
            {t.home} <PlaneGlyph size={15} />
          </Link>
        </>
      }
    >
      <p className="muted small">{t.body}</p>
    </Panel>
  );
}
