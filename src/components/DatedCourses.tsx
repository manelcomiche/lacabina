"use client";

import { useEffect, useState } from "react";
import { fmtDate } from "@/components/ResourceList";
import { Icon } from "@/components/ui";
import { useToday } from "@/hooks/useToday";
import {
  CONSORCI_SEARCH,
  datedCoursesFor,
  FAMILY_NAMES,
  FAMILY_NAMES_EN,
  familiesForIsco,
  OPEN_DATA_LICENCE,
  plannedCourses,
  SOC_SEARCH,
  type CoursesFeed,
  type DatedCourse,
  type PlannedCourse,
} from "@/lib/courses";
import { messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { track } from "@/lib/metrics";
import styles from "./DatedCourses.module.css";

// The course titles, centres, entities and places are shown as the Generalitat publishes them
// (in Catalan or Spanish) in both languages; the English page says so under the block.
const T = messages({
  ca: {
    newTab: " (pestanya nova)",
    features: "Característiques",
    online: "En línia",
    mixed: "Presencial i en línia",
    // The open data says "Presencial" (or another word): shown as it comes in Catalan.
    modality: (m: string) => m,
    free: "Gratuït",
    ai: "IA",
    offers: (n: number): string => (n === 1 ? "entitat l'ofereix" : "entitats l'ofereixen"),
    onlineCount: (n: number) => `${n} en línia`,
    where: "On es fa",
    offerOnline: "en línia",
    offerAt: (modality: string, place: string | null) => `${modality.toLowerCase()}${place ? ` a ${place}` : ""}`,
    loading: "Carregant els cursos amb data…",
    failedBefore: "Ara no podem carregar els cursos amb data. Els trobaràs al ",
    socSearch: "cercador del SOC",
    failedMiddle: " i al ",
    consorciSearch: "cercador del Consorci per a la Formació Contínua",
    block: "Cursos amb data",
    socTitle: "Si estàs a l'atur: cursos del SOC que comencen aviat",
    socIntro: "Gratuïts, per a persones inscrites com a demandants d'ocupació. Per data d'inici: no és una recomanació.",
    families: (names: string[]) => (names.length ? ` Famílies professionals: ${names.join(", ").toLowerCase()}, i els cursos d'IA.` : " Només els cursos d'IA."),
    fewer: "Mostra'n menys",
    all: (n: number) => `Mostra'ls tots (${n})`,
    noneBefore: "Ara no n'hi ha cap d'aquestes famílies. Mira tota l'oferta al ",
    consorciTitle: "Si treballes: cursos d'IA del Consorci per a la Formació Contínua",
    consorciIntro: "Gratuïts, per a persones ocupades. Encara no tenen data («en programació»): a cada entitat t'hi poden apuntar o avisar. En ordre alfabètic.",
    hideDigital: "Amaga els de competències digitals",
    showDigital: (n: number) => `Mostra també els de competències digitals (${n})`,
    howTitle: "D'on surten i com els triem",
    how: "De les dades obertes de la Generalitat de Catalunya: «Cursos de formació professional per a l'ocupació» del Servei d'Ocupació de Catalunya i el catàleg d'accions formatives del Consorci per a la Formació Contínua. El servidor de LaCabina les descarrega cada poques hores; el teu navegador hi tria els cursos de les famílies professionals de l'ocupació que mires (una correspondència pròpia entre els grups ISCO i les famílies dels certificats) i els d'IA. La teva ocupació no surt del dispositiu. Cap model d'IA els tria. Comprova sempre les places i els requisits a la pàgina del curs.",
    // Only on English pages: the titles are not translated.
    asPublished: null as string | null,
    source: (updated: string | null) => `Font: Generalitat de Catalunya, dades obertes${updated ? `, actualitzades el ${updated}` : ""} · `,
    licence: "Llicència oberta d'ús d'informació",
  },
  en: {
    newTab: " (new tab)",
    features: "Features",
    online: "Online",
    mixed: "In person and online",
    modality: (m: string) => (/^presencial$/i.test(m) ? "In person" : m),
    free: "Free",
    ai: "AI",
    offers: (n: number) => (n === 1 ? "organisation offers it" : "organisations offer it"),
    onlineCount: (n: number) => `${n} online`,
    where: "Where it runs",
    offerOnline: "online",
    offerAt: (modality: string, place: string | null) => `${/^presencial$/i.test(modality) ? "in person" : /^mixta$/i.test(modality) ? "in person and online" : modality.toLowerCase()}${place ? ` in ${place}` : ""}`,
    loading: "Loading the courses with dates…",
    failedBefore: "We cannot load the courses with dates right now. You will find them in the ",
    socSearch: "SOC course finder",
    failedMiddle: " and in the ",
    consorciSearch: "course finder of the Consorci per a la Formació Contínua",
    block: "Courses with dates",
    socTitle: "If you are unemployed: SOC courses starting soon",
    socIntro:
      "Free, for people registered as job seekers with the SOC (the Catalan public employment service). By start date: this is not a recommendation.",
    families: (names: string[]) => (names.length ? ` Professional families: ${names.join(", ").toLowerCase()}, and the AI courses.` : " Only the AI courses."),
    fewer: "Show fewer",
    all: (n: number) => `Show them all (${n})`,
    noneBefore: "There are none from these families right now. See everything on offer in the ",
    consorciTitle: "If you are in work: AI courses from the Consorci per a la Formació Contínua",
    consorciIntro:
      "Free, for people in work. They have no date yet (“being scheduled”): each organisation can sign you up or let you know. In alphabetical order.",
    hideDigital: "Hide the digital skills courses",
    showDigital: (n: number) => `Also show the digital skills courses (${n})`,
    howTitle: "Where they come from and how we choose them",
    how: "From the Generalitat de Catalunya's open data: the Catalan public employment service's (SOC) vocational training courses for employment and the catalogue of training courses of the Consorci per a la Formació Contínua. LaCabina's server downloads them every few hours; your browser picks out the courses of the professional families of the occupation you are looking at (our own correspondence between ISCO groups and the families of the certificates) and the AI ones. Your occupation does not leave your device. No AI model chooses them. Always check the places and requirements on the course page.",
    asPublished:
      "The course titles, organisations and places are shown as the Generalitat publishes them, in Catalan or Spanish. Most of these courses are taught in Catalan or Spanish.",
    source: (updated: string | null) => `Source: Generalitat de Catalunya, open data${updated ? `, updated on ${updated}` : ""} · `,
    licence: "Open information use licence",
  },
});

/** One request per page load, shared by every block on the page. It carries nothing about the person. */
let feedRequest: Promise<CoursesFeed | null> | null = null;
function loadFeed(): Promise<CoursesFeed | null> {
  feedRequest ??= fetch("/api/cursos", { headers: { accept: "application/json" } })
    .then((r) => (r.ok ? (r.json() as Promise<CoursesFeed>) : null))
    .catch(() => null)
    .then((feed) => {
      if (!feed) feedRequest = null; // try again on the next visit
      return feed;
    });
  return feedRequest;
}

const SHOWN = 6;

function DatedItem({ c, H }: { c: DatedCourse; H: "h3" | "h4" | "h5" }) {
  const t = useT(T);
  const online = /tele|en l[ií]nia|online/i.test(c.modality);
  return (
    <article className={styles.item}>
      <p className={styles.when}>
        <span className={styles.date}>{fmtDate(c.start)}</span>
        {c.end && c.end !== c.start ? <span> – {fmtDate(c.end)}</span> : null}
      </p>
      <H className={styles.title}>
        {c.url ? (
          <a href={c.url} target="_blank" rel="noreferrer" onClick={() => track("course_open", c.source)}>
            {c.title}
            <span className="sr-only">{t.newTab}</span>
            <Icon name="link" size={13} />
          </a>
        ) : (
          c.title
        )}
      </H>
      <p className={styles.meta}>
        {c.centre}
        {c.place && !online ? ` · ${c.place}` : ""}
      </p>
      <ul className={styles.tags} aria-label={t.features}>
        <li className="tag sim">{online ? t.online : c.modality === "Mixta" ? t.mixed : t.modality(c.modality)}</li>
        {c.hours ? <li className="tag sim">{c.hours} h</li> : null}
        <li className="tag persona">{t.free}</li>
        {c.ai && <li className="tag ia">{t.ai}</li>}
      </ul>
    </article>
  );
}

function PlannedItem({ c, H }: { c: PlannedCourse; H: "h3" | "h4" | "h5" }) {
  const t = useT(T);
  const online = c.offers.filter((o) => /tele|en l[ií]nia/i.test(o.modality)).length;
  return (
    <article className={styles.item}>
      <H className={styles.title}>{c.title}</H>
      <p className={styles.meta}>
        {c.offers.length} {t.offers(c.offers.length)}
        {online ? ` · ${t.onlineCount(online)}` : ""}
        {c.hours ? ` · ${c.hours} h` : ""}
      </p>
      <details className={styles.offers}>
        <summary>{t.where}</summary>
        <ul>
          {c.offers.map((o) => (
            <li key={`${o.entity}|${o.place}|${o.modality}`}>
              {o.url ? (
                <a href={o.url} target="_blank" rel="noreferrer" onClick={() => track("course_open", "consorci")}>
                  {o.entity}
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ) : (
                o.entity
              )}
              <span className="muted">
                {" "}
                · {/tele/i.test(o.modality) ? t.offerOnline : t.offerAt(o.modality, o.place)}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

/**
 * Courses with a date (SOC) and the AI courses of the Consorci that have none yet, from the
 * Generalitat's open data, refreshed by the server every few hours. The occupation is used only
 * here, on the device, to keep the courses of its professional families (lib/courses.ts).
 */
export default function DatedCourses({ isco, headingLevel = 3 }: { isco: string | null; headingLevel?: 2 | 3 | 4 }) {
  const on = useToday();
  const t = useT(T);
  const lang = useLang();
  const [feed, setFeed] = useState<CoursesFeed | null | undefined>(undefined);
  const [allDated, setAllDated] = useState(false);
  const [showDigital, setShowDigital] = useState(false);
  useEffect(() => {
    let alive = true;
    loadFeed().then((f) => alive && setFeed(f));
    return () => {
      alive = false;
    };
  }, []);

  const H = `h${headingLevel}` as "h2" | "h3" | "h4";
  const Sub = `h${headingLevel + 1}` as "h3" | "h4" | "h5";

  if (feed === undefined)
    return (
      <p className="muted small" role="status">
        {t.loading}
      </p>
    );
  if (feed === null)
    return (
      <p className="small" role="status">
        {t.failedBefore}
        <a href={SOC_SEARCH} target="_blank" rel="noreferrer">
          {t.socSearch}
          <span className="sr-only">{t.newTab}</span>
        </a>
        {t.failedMiddle}
        <a href={CONSORCI_SEARCH} target="_blank" rel="noreferrer">
          {t.consorciSearch}
          <span className="sr-only">{t.newTab}</span>
        </a>
        .
      </p>
    );

  const dated = datedCoursesFor(feed, isco, on);
  const planned = plannedCourses(feed);
  const names = lang === "en" ? FAMILY_NAMES_EN : FAMILY_NAMES;
  const families = familiesForIsco(isco).map((f) => names[f]);
  const updated = [feed.updated.soc, feed.updated.consorci].filter((d): d is string => !!d).sort()[0];

  return (
    <section className={styles.wrap} aria-label={t.block}>
      <H className={styles.h}>{t.socTitle}</H>
      <p className="muted small">
        {t.socIntro}
        {t.families(families)}
      </p>
      {dated.length ? (
        <>
          <ul className={styles.list}>
            {(allDated ? dated : dated.slice(0, SHOWN)).map((c) => (
              <li key={c.id}>
                <DatedItem c={c} H={Sub} />
              </li>
            ))}
          </ul>
          {dated.length > SHOWN && (
            <button type="button" className="link-btn small" aria-expanded={allDated} onClick={() => setAllDated(!allDated)}>
              {allDated ? t.fewer : t.all(dated.length)}
            </button>
          )}
        </>
      ) : (
        <p className="small">
          {t.noneBefore}
          <a href={SOC_SEARCH} target="_blank" rel="noreferrer">
            {t.socSearch}
            <span className="sr-only">{t.newTab}</span>
          </a>
          .
        </p>
      )}

      {planned.ai.length > 0 && (
        <>
          <H className={styles.h}>{t.consorciTitle}</H>
          <p className="muted small">{t.consorciIntro}</p>
          <ul className={styles.list}>
            {planned.ai.map((c) => (
              <li key={c.title}>
                <PlannedItem c={c} H={Sub} />
              </li>
            ))}
          </ul>
          {planned.digital.length > 0 && (
            <>
              <button type="button" className="link-btn small" aria-expanded={showDigital} onClick={() => setShowDigital(!showDigital)}>
                {showDigital ? t.hideDigital : t.showDigital(planned.digital.length)}
              </button>
              {showDigital && (
                <ul className={styles.list}>
                  {planned.digital.map((c) => (
                    <li key={c.title}>
                      <PlannedItem c={c} H={Sub} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      )}

      <details className="small">
        <summary>{t.howTitle}</summary>
        <p>{t.how}</p>
      </details>
      {t.asPublished && <p className="muted small">{t.asPublished}</p>}
      <p className={styles.source}>
        {t.source(updated ? fmtDate(updated) : null)}
        <a href={OPEN_DATA_LICENCE} target="_blank" rel="noreferrer">
          {t.licence}
          <span className="sr-only">{t.newTab}</span>
        </a>
      </p>
    </section>
  );
}
