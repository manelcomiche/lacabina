"use client";

import Link from "./LocalLink";
import { messages, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/lang-context";
import type { IconName } from "./ui";

export const CITILAB_URL = "https://www.citilab.eu";

type LegalLink = { href: string; label: string };
type InfoLink = { href: string; label: string; short: string; icon: IconName; prefetch?: false };

// Hrefs are Catalan paths: the links turn them into the page's language (components/LocalLink.tsx).
const LINKS = messages<{ legal: LegalLink[]; info: InfoLink[]; support: string; citilabAlt: string; aboutNav: string; legalNav: string }>({
  ca: {
    legal: [
      { href: "/avis-legal", label: "Avís legal" },
      { href: "/privacitat", label: "Privacitat" },
      { href: "/transparencia-ia", label: "Ús de la IA" },
    ],
    info: [
      { href: "/manual", label: "Manual de vol", short: "Manual", icon: "book" },
      { href: "/recursos", label: "Recursos i cursos", short: "Recursos", icon: "compass" },
      { href: "/eines-ia", label: "Quina IA faig servir?", short: "Eines d'IA", icon: "spark" },
      { href: "/professionals", label: "Per a professionals", short: "Professionals", icon: "clipboard" },
      { href: "/blog", label: "Blog", short: "Blog", icon: "edit" },
    ],
    support: "Amb el suport de",
    citilabAlt: "Citilab (s'obre en una pestanya nova)",
    aboutNav: "Sobre LaCabina",
    legalNav: "Informació legal",
  },
  en: {
    legal: [
      { href: "/avis-legal", label: "Legal notice" },
      { href: "/privacitat", label: "Privacy" },
      { href: "/transparencia-ia", label: "Use of AI" },
    ],
    info: [
      { href: "/manual", label: "Flight manual", short: "Manual", icon: "book" },
      { href: "/recursos", label: "Courses and resources", short: "Resources", icon: "compass" },
      { href: "/eines-ia", label: "Which AI should I use?", short: "AI tools", icon: "spark" },
      { href: "/professionals", label: "For professionals", short: "Professionals", icon: "clipboard" },
      { href: "/blog", label: "Blog", short: "Blog", icon: "edit" },
    ],
    support: "Supported by",
    citilabAlt: "Citilab (opens in a new tab)",
    aboutNav: "About LaCabina",
    legalNav: "Legal information",
  },
});

/** Legal pages, in the menu and the footer. */
export const legalLinks = (lang: Lang) => LINKS[lang].legal;
/** Pages about LaCabina, in the menu and the footer. */
export const infoLinks = (lang: Lang) => LINKS[lang].info;

/**
 * "Amb el suport de Citilab", the pages about LaCabina and the legal links. Fixed in a
 * corner on wide screens (AppShell) and at the end of each panel on phones (Panel).
 */
export function SiteCredit({ className = "" }: { className?: string }) {
  const t = LINKS[useLang()];
  return (
    <footer className={`site-credit ${className}`}>
      <a className="credit-logo" href={CITILAB_URL} target="_blank" rel="noopener noreferrer">
        <span>{t.support}</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, no optimisation needed */}
        <img src="/citilab.svg" alt={t.citilabAlt} width={74} height={20} />
      </a>
      <nav aria-label={t.aboutNav} className="credit-info">
        {t.info.map((l) => (
          <Link key={l.href} href={l.href} prefetch={l.prefetch}>
            {l.short}
          </Link>
        ))}
      </nav>
      <nav aria-label={t.legalNav}>
        {t.legal.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
