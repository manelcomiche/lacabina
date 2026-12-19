"use client";

import Link from "@/components/LocalLink";
import { Icon } from "@/components/ui";
import { useToday } from "@/hooks/useToday";
import { messages, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/lang-context";
import { track } from "@/lib/metrics";
import { placeName, resourceLabels, resourcesFor, type Resource, type ResourceQuery } from "@/lib/resources";
import styles from "./ResourceList.module.css";

const T = messages({
  ca: {
    newTab: " (pestanya nova)",
    features: "Característiques",
    inPerson: (place: string) => `presencial a ${place}`,
    inLangs: (langs: string[]) => `En ${langs.join(" i ")}`,
    audience: "Per a qui",
    duration: "Durada",
    cost: "Cost",
    until: "Fins al",
    verified: (date: string) => `Comprovat el ${date}`,
    count: (n: number) => `${n} recursos públics, en ordre alfabètic. `,
    notAdvice: "No és una recomanació: tria tu.",
    none: "No hi ha cap recurs del catàleg per a aquesta combinació.",
    more: "Tots els recursos i el servei d'ocupació del teu municipi",
    noData: "LaCabina no en rep res ni hi envia les teves dades.",
  },
  en: {
    newTab: " (new tab)",
    features: "Details",
    inPerson: (place: string) => `in person in ${place}`,
    inLangs: (langs: string[]) => `In ${langs.length > 1 ? `${langs.slice(0, -1).join(", ")} and ${langs[langs.length - 1]}` : langs[0]}`,
    audience: "Who it is for",
    duration: "Duration",
    cost: "Cost",
    until: "Until",
    verified: (date: string) => `Checked on ${date}`,
    count: (n: number) => `${n} public resources, in alphabetical order. `,
    notAdvice: "This is not a recommendation: you choose.",
    none: "There is no resource in the catalogue for this combination.",
    more: "All resources and your local employment service",
    noData: "LaCabina receives nothing from them and does not send them your data.",
  },
});

/** Texts of the records (descriptions, audience, notes) are in Catalan: mark them as such on English pages. */
export const caLang = (lang: Lang) => (lang === "en" ? "ca" : undefined);

/** "2026-11-24" → "24/11/2026" (the same in Catalan and British English). */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function where(r: Resource, lang: Lang): string {
  const scope = resourceLabels(lang).scope;
  const place = placeName(r.place);
  if (r.scope === "municipi") return place ?? scope.municipi;
  if (place && r.modality !== "en-linia") return `${scope[r.scope]} · ${T[lang].inPerson(place)}`;
  return scope[r.scope];
}

export function ResourceCard({ r, headingLevel = 3 }: { r: Resource; headingLevel?: 2 | 3 | 4 }) {
  const lang = useLang();
  const t = T[lang];
  const L = resourceLabels(lang);
  const H = `h${headingLevel}` as "h2" | "h3" | "h4";
  // In Catalan, the language is only shown when the resource is not in Catalan; in English, always.
  const showLangs = lang === "en" || !r.languages.includes("ca");
  const ca = caLang(lang);
  return (
    <article className={styles.card}>
      <H className={styles.title}>
        <a href={r.url} target="_blank" rel="noreferrer" onClick={() => track("course_open", "cataleg")}>
          <span lang={ca}>{r.title}</span>
          <span className="sr-only">{t.newTab}</span>
          <Icon name="link" size={14} />
        </a>
      </H>
      <p className={styles.provider} lang={ca}>
        {r.provider}
      </p>
      <ul className={styles.tags} aria-label={t.features}>
        <li className="tag font">{L.kind[r.kind]}</li>
        <li className="tag sim">{L.modality[r.modality]}</li>
        <li className={`tag ${r.cost === "gratuit" ? "persona" : "sim"}`}>{L.cost[r.cost]}</li>
        <li className="tag sim">{where(r, lang)}</li>
        {showLangs && <li className="tag sim">{t.inLangs(r.languages.map((l) => L.lang[l]))}</li>}
      </ul>
      <p className={styles.desc} lang={ca}>
        {r.description}
      </p>
      <dl className={styles.facts}>
        <div>
          <dt>{t.audience}</dt>
          <dd lang={ca}>{r.audience}</dd>
        </div>
        {r.duration && (
          <div>
            <dt>{t.duration}</dt>
            <dd lang={ca}>{r.duration}</dd>
          </div>
        )}
        {r.costNote && (
          <div>
            <dt>{t.cost}</dt>
            <dd lang={ca}>{r.costNote}</dd>
          </div>
        )}
        {r.validUntil && (
          <div>
            <dt>{t.until}</dt>
            <dd>{fmtDate(r.validUntil)}</dd>
          </div>
        )}
      </dl>
      {r.note && (
        <p className={styles.note} lang={ca}>
          {r.note}
        </p>
      )}
      <p className={styles.verified}>{t.verified(fmtDate(r.verified))}</p>
    </article>
  );
}

/**
 * Real public resources for an occupation and the skills a person wants to practise,
 * in alphabetical order (see resourcesFor in lib/resources.ts).
 */
export default function ResourceList({
  isco = null,
  skills = [],
  topics = [],
  headingLevel = 3,
  showMoreLink = true,
}: ResourceQuery & { headingLevel?: 2 | 3 | 4; showMoreLink?: boolean }) {
  const t = T[useLang()];
  // About fifty records: filtering on every render is cheaper than memoising array props.
  const on = useToday();
  const list = resourcesFor({ isco, skills, topics, on });
  return (
    <div className={styles.wrap}>
      <p className="muted small">
        {t.count(list.length)}
        <b>{t.notAdvice}</b>
      </p>
      {list.length > 0 ? (
        <ul className={styles.list}>
          {list.map((r) => (
            <li key={r.id}>
              <ResourceCard r={r} headingLevel={headingLevel} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="small">{t.none}</p>
      )}
      {showMoreLink && (
        <p className="small">
          <Link href="/recursos">{t.more}</Link>
        </p>
      )}
      <p className="muted small">{t.noData}</p>
    </div>
  );
}
