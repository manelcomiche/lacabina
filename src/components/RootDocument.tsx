import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Fraunces } from "next/font/google";
import { AppShell } from "./shell/AppShell";
import { localePath, type Lang } from "@/lib/i18n";
import { LangProvider } from "@/lib/lang-context";
import { StoreProvider } from "@/lib/store";
import { SITE, SITE_TEXT, pageMeta } from "@/lib/seo";
import "@/app/globals.css";

// The document shared by the two root layouts: app/(ca)/layout.tsx (Catalan, the original URLs)
// and app/(en)/layout.tsx (English, under /en). Each sets <html lang> and its metadata.

const display = Fraunces({ variable: "--font-display", subsets: ["latin"], weight: ["400", "600", "700"] });
const body = DM_Sans({ variable: "--font-body", subsets: ["latin"] });
const mono = DM_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

const KEYWORDS: Record<Lang, string[]> = {
  ca: ["intel·ligència artificial", "IA i feina", "competències digitals", "orientació professional", "alfabetització en IA", "català"],
  en: ["artificial intelligence", "AI and work", "digital skills", "career guidance", "AI literacy", "Catalonia"],
};

export function rootMetadata(lang: Lang): Metadata {
  return {
    ...pageMeta({ title: null, description: SITE_TEXT[lang].description, path: "/", lang }),
    metadataBase: new URL(SITE.url),
    title: { default: SITE_TEXT[lang].home, template: `%s · ${SITE.name}` },
    applicationName: SITE.name,
    authors: [{ name: SITE.author }],
    creator: SITE.author,
    category: "education",
    keywords: KEYWORDS[lang],
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const rootViewport: Viewport = {
  themeColor: "#F6EFE1",
  colorScheme: "light",
  // Android: the on-screen keyboard shrinks the layout, so the panel (fixed, in dvh) keeps the
  // field being typed in and its buttons above the keyboard.
  interactiveWidget: "resizes-content",
};

const LD: Record<Lang, { browser: string; audience: string; features: string[] }> = {
  ca: {
    browser: "Requereix un navegador modern amb JavaScript.",
    audience: "Persones treballadores que volen entendre l'impacte de la IA en la seva feina",
    features: [
      "Llista de tasques a partir del que expliques de la teva feina",
      "Lectura de l'impacte de la IA per tasca amb fonts públiques (ESCO, ISCO-08, OIT)",
      "Competències validades per la persona",
      "Rutes professionals i simulador de pràctica amb IA",
      "Passaport professional descarregable en PDF",
    ],
  },
  en: {
    browser: "Requires a modern browser with JavaScript.",
    audience: "Workers who want to understand how AI affects their job",
    features: [
      "A list of tasks built from what you say about your job",
      "Task-by-task reading of AI exposure from public sources (ESCO, ISCO-08, ILO)",
      "Skills confirmed by the person",
      "Career routes and a practice simulator with AI",
      "Professional passport you can download as a PDF",
    ],
  },
};

// Structured data: what the site is, who makes it, and that it is free and in Catalan and English.
function jsonLd(lang: Lang) {
  const home = SITE.url + (lang === "ca" ? "" : localePath("/", lang));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        description: SITE_TEXT.ca.description,
        inLanguage: ["ca", "en"],
        publisher: { "@id": `${SITE.url}/#author` },
      },
      {
        "@type": "WebApplication",
        "@id": `${home}/#app`,
        name: SITE.name,
        url: home,
        description: SITE_TEXT[lang].description,
        slogan: SITE_TEXT[lang].tagline,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        browserRequirements: LD[lang].browser,
        inLanguage: lang,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        audience: { "@type": "Audience", audienceType: LD[lang].audience },
        featureList: LD[lang].features,
        image: `${SITE.url}${SITE.og.url}`,
        author: { "@id": `${SITE.url}/#author` },
        isPartOf: { "@id": `${SITE.url}/#website` },
      },
      { "@type": "Person", "@id": `${SITE.url}/#author`, name: SITE.author },
    ],
  };
}

export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(lang)).replace(/</g, "\\u003c") }} />
        <LangProvider lang={lang}>
          <StoreProvider>
            <AppShell>{children}</AppShell>
          </StoreProvider>
        </LangProvider>
      </body>
    </html>
  );
}
