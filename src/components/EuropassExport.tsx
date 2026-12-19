"use client";

import { useState } from "react";
import { useCvMission } from "@/hooks/useCvMission";
import { downloadEuropassXml, EUROPASS_EDITOR_URL } from "@/lib/europass";
import { absoluteHref, planIsco, resolvePlan } from "@/lib/flight-plan";
import { messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { flightMinutes, licenceFor, passportCompetences, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { Icon } from "./ui";
import styles from "./EuropassExport.module.css";

const T = messages({
  ca: {
    title: "Porta-ho al teu CV Europass",
    intro:
      "Europass, el CV de la Unió Europea, només importa CV fets amb Europass. Aquest botó prepara el teu passaport en aquest format (un fitxer XML) i el desa al teu dispositiu. LaCabina no l'envia enlloc.",
    step1: "Descarrega el fitxer.",
    step2Open: "Obre l'",
    step2Link: "editor de CV d'Europass",
    newTab: " (pestanya nova)",
    step2Rest: "(no cal compte), tria començar des d'un CV Europass i puja-hi el fitxer.",
    step3: "Revisa-ho tot allà i completa el que falta: dades de contacte, empreses, dates i formació.",
    before: "Què has de saber abans",
    notes: [
      "Europass no ofereix el CV en català: s'obrirà amb els títols en castellà. El teu text es manté tal com és.",
      "Les competències hi arriben en una secció pròpia, amb el nom i l'enllaç d'ESCO. Europass no les converteix soles en competències ESCO: si vols que ho siguin, cerca-les a la secció de competències de l'editor.",
      "Les tasques hi van com a llista, perquè LaCabina no sap a quina empresa ni en quines dates les fas.",
      "Del teu pla de vol hi van els passos d'aprendre i de practicar, com a «Pla d'aprenentatge». El servei d'ocupació no hi va: diu on vius, i això no cal que ho sàpiga qui llegeixi el CV.",
      "Si el copilot t'ha redactat l'extracte o les frases, el fitxer ho indica. Llegeix-les abans de fer servir el CV.",
      "Europass és un servei de la Comissió Europea: el que hi pugis queda sota les seves condicions, no les de LaCabina.",
    ],
    download: "Descarrega per a Europass (XML)",
    failed: "No s'ha pogut preparar. Torna-ho a provar.",
    saved: (name: string) => `Desat: ${name}`,
  },
  en: {
    title: "Take it to your Europass CV",
    intro:
      "Europass, the European Union's CV, only imports CVs made with Europass. This button prepares your passport in that format (an XML file) and saves it on your device. LaCabina does not send it anywhere.",
    step1: "Download the file.",
    step2Open: "Open the ",
    step2Link: "Europass CV editor",
    newTab: " (new tab)",
    step2Rest: "(no account needed), choose to start from a Europass CV and upload the file.",
    step3: "Check everything there and fill in what is missing: contact details, employers, dates and education.",
    before: "What you should know first",
    notes: [
      "The CV will open in English, with Europass's English section headings. Your text stays as it is.",
      "The skills arrive in a section of their own, with their ESCO name and link. Europass does not turn them into ESCO skills by itself: if you want them to be, search for them in the editor's skills section.",
      "The tasks go in as a list, because LaCabina does not know which employer you do them for or on which dates.",
      "From your flight plan, the learning and practice steps go in, as a “Learning plan”. The employment service does not: it says where you live, and whoever reads your CV does not need to know that.",
      "If the copilot drafted your summary or sentences, the file says so. Read them before you use the CV.",
      "Europass is a European Commission service: whatever you upload there is subject to its terms, not LaCabina's.",
    ],
    download: "Download for Europass (XML)",
    failed: "It couldn't be prepared. Please try again.",
    saved: (name: string) => `Saved: ${name}`,
  },
});

// "Porta-ho a Europass": downloads the passport as a Europass CV file and says
// plainly what Europass will and will not do with it. The file is built in the
// browser; LaCabina never sends it anywhere.
// `tasks`: the kept tasks as shown on the page (in its language).
export function EuropassExport({ occupation, tasks }: { occupation?: { title: string; isco: string }; tasks: string[] }) {
  const lang = useLang();
  const t = useT(T);
  const { activityTitle } = useData();
  const { profile, confirmed, log, route, escoSkills, flightPlan, occupation: code } = useStore();
  const markCvMission = useCvMission();
  const [saved, setSaved] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const download = () => {
    setFailed(false);
    try {
      const minutes = flightMinutes(log);
      const name = downloadEuropassXml({
        lang,
        name: profile.name.trim(),
        headline: profile.headline,
        about: profile.about,
        aiDrafted: !!profile.meta && !profile.meta.simulated,
        tasks,
        cv: profile.cv,
        minutes,
        licence: licenceFor(minutes, lang).current.name,
        competences: passportCompetences({ confirmed, log, escoSkills }, lang),
        occupation,
        practice: [...new Set(log.map((l) => activityTitle(l.flightId)))],
        plan: resolvePlan(flightPlan, planIsco(code), lang).map((s) => ({ step: s.step, label: s.label, title: s.option.title, url: absoluteHref(s.option, window.location.origin) })),
      });
      setSaved(name);
      markCvMission(route);
    } catch (e) {
      console.error(e);
      setFailed(true);
    }
  };

  return (
    <section className="europass no-print" aria-labelledby="europass-title">
      <h2 id="europass-title">
        <Icon name="download" size={15} /> {t.title}
      </h2>
      <p className="small">{t.intro}</p>
      <ol className="small europass-steps">
        <li>{t.step1}</li>
        <li>
          {t.step2Open}
          <a href={EUROPASS_EDITOR_URL} target="_blank" rel="noopener noreferrer">
            {t.step2Link}
            <span className="sr-only">{t.newTab}</span>
          </a>{" "}
          {t.step2Rest}
        </li>
        <li>{t.step3}</li>
      </ol>
      <details className="small">
        <summary>{t.before}</summary>
        <ul>
          {t.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </details>
      <div className={`row ${styles.actions}`}>
        <button type="button" className="btn small" onClick={download}>
          <Icon name="download" size={15} /> {t.download}
        </button>
        <span className="muted small" aria-live="polite">
          {failed ? t.failed : saved ? t.saved(saved) : ""}
        </span>
      </div>
    </section>
  );
}
