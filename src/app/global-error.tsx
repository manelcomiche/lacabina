"use client";

import { langOfPath, localePath, messages } from "@/lib/i18n";
import { clearJourneyData } from "@/lib/storage";

// Last-resort boundary (errors in a root layout or the store). It replaces the whole
// document, so it stays self-contained: no app CSS (hence the inline styles), no fonts, no
// store; only the two import-free modules for the language and the browser storage. The
// language comes from the URL, like everywhere else (lib/i18n.ts).
const T = messages({
  ca: {
    title: "Turbulències",
    body: "LaCabina no s'ha pogut carregar. Torna-ho a provar; si es repeteix, reinicia el viatge (s'esborren les dades d'aquest navegador).",
    retry: "Torna-ho a provar",
    reset: "Reinicia el viatge",
  },
  en: {
    title: "Turbulence",
    body: "LaCabina could not load. Try again; if it happens again, restart the journey (this deletes the data saved in this browser).",
    retry: "Try again",
    reset: "Restart the journey",
  },
});

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = typeof window !== "undefined" ? langOfPath(window.location.pathname) : "ca";
  const t = T[lang];
  return (
    <html lang={lang}>
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6efe1", color: "#1f2a44", fontFamily: "system-ui, sans-serif" }}>
        <main role="alert" style={{ maxWidth: 480, padding: 24 }}>
          <h1 style={{ marginTop: 0 }}>{t.title}</h1>
          <p>{t.body}</p>
          <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ padding: "10px 16px", borderRadius: 999, border: 0, background: "#e8622c", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
              {t.retry}
            </button>
            <button
              type="button"
              onClick={() => {
                clearJourneyData();
                window.location.href = localePath("/", lang);
              }}
              style={{ padding: "10px 16px", borderRadius: 999, border: "1px solid #1f2a44", background: "transparent", color: "#1f2a44", cursor: "pointer" }}
            >
              {t.reset}
            </button>
          </p>
        </main>
      </body>
    </html>
  );
}
