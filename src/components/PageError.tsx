"use client";

import { useEffect } from "react";
import { localePath, messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang-context";
import { clearJourneyData } from "@/lib/storage";
import styles from "./PageError.module.css";

const T = messages({
  ca: {
    title: "Turbulències",
    body: "Alguna cosa no ha anat bé en aquesta pantalla. Torna-ho a provar; si es repeteix, pots reiniciar el viatge (s'esborren les dades d'aquest navegador).",
    retry: "Torna-ho a provar",
    reset: "Reinicia el viatge",
  },
  en: {
    title: "Turbulence",
    body: "Something went wrong on this screen. Try again; if it happens again, you can restart the journey (this deletes the data saved in this browser).",
    retry: "Try again",
    reset: "Restart the journey",
  },
});

// Page-level error boundary (app/(ca)/error.tsx, app/(en)/en/error.tsx): the shell (and the 3D
// scene) stay; only the page content is replaced. A default export, because those route files
// re-export it as theirs.
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = useLang();
  const t = T[lang];
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={`panel ${styles.box}`} role="alert">
      <h1 className={styles.title}>{t.title}</h1>
      <p>{t.body}</p>
      <div className={styles.actions}>
        <button type="button" className="btn orange" onClick={reset}>
          {t.retry}
        </button>
        <button
          type="button"
          className="btn ghost small"
          onClick={() => {
            clearJourneyData();
            window.location.href = localePath("/", lang);
          }}
        >
          {t.reset}
        </button>
      </div>
    </div>
  );
}
