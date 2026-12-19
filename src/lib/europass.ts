// Export of the passport as a Europass CV file, built and downloaded in the browser.
//
// What Europass imports (checked on 23/11/2026, see fase3/e3-simulador-passaport.md): the
// "Start from a Europass CV" option of the CV editor and of the profile wizard
// takes only Europass files, a bare Europass XML or a Europass PDF with the XML
// inside. The current format is the Europass "Candidate" XML (HR-Open / HR-XML 3
// with Europass and EURES extensions, ECV schema documentation v3.0.0, 2020). There
// is no import of JSON, Word or other PDFs, and no field keeps an ESCO URI as an
// ESCO skill, so the competences travel as a custom section with their ESCO label
// and URI written out. Element names follow real editor exports, documented by the
// community project github.com/J0ker98/europass-cv (no official XSD is published).
//
// `lang: "en"` builds the same file in English (section titles, comments, file name and
// languageCode "en"); the Catalan file is unchanged.

import { COMPETENCES } from "./data";
import { COMPETENCES_EN } from "./data/en";
import { downloadFile, fileId } from "./files";
import type { PlanStep } from "./flight-plan";
import { messages, type Lang } from "./i18n";
import { aiParts, aiActRef, fileSlug, type PassportData } from "./passport-pdf";
import { escapeXml as xml } from "./text";

type EuropassData = Pick<PassportData, "lang" | "name" | "headline" | "about" | "aiDrafted" | "tasks" | "cv" | "minutes" | "occupation"> & {
  licence: string;
  competences: { name: string; esco: string; escoUri: string | null; escoEn: string | null }[];
  practice: string[];
  /** The final flight plan (lib/flight-plan.ts), chosen by the person. */
  plan?: { step: PlanStep; label: string; title: string; url: string }[];
};

/**
 * The flight plan travels as a "Pla d'aprenentatge" section with the learning and practice
 * steps only: the "talk to someone" step names the person's municipal employment service,
 * which says where they live and has no place in a CV sent to employers.
 */
const EUROPASS_PLAN_STEPS: PlanStep[] = ["aprendre", "practicar"];

// Europass has no Catalan CV language (profileLanguages): Spanish is the closest one
// it offers. Only the section headings that Europass adds change; the texts stay as written.
const EUROPASS_CV_LANGUAGE = "es";
/** CV language of the English export. */
const EUROPASS_CV_LANGUAGE_EN = "en";
export const EUROPASS_EDITOR_URL = "https://europa.eu/europass/eportfolio/screen/cv-editor";

// The digital skill "reviewing AI-generated texts" (competence revisarIA), by its name in each language.
const REVIEW_AI = new Set([COMPETENCES.revisarIA.name, COMPETENCES_EN.revisarIA.name]);

const TEXT = messages({
  ca: {
    cvLanguage: EUROPASS_CV_LANGUAGE,
    noName: ["Nom", "Cognoms"] as [string, string],
    work: "Experiència: el que faig",
    occupation: "Ocupació",
    occupationText: (title: string, isco: string) => `${title} (ISCO-08 ${isco}), triada per la persona a LaCabina.`,
    tasks: "Tasques habituals",
    cv: "Com ho explico",
    skills: "Competències (ESCO v1.2.1)",
    practice: "Pràctica amb IA",
    practiceText: (time: string) => `${time} de pràctica supervisant textos d'IA i decidint què s'hi delega, al simulador de LaCabina (lacabina.cat).`,
    plan: "Pla d'aprenentatge",
    planTitle: "Propers passos",
    planNote: "Triats per la persona a LaCabina (lacabina.cat) d'unes llistes de recursos públics en ordre alfabètic. No els ha proposat cap IA.",
    commentMade: "  Europass CV generat amb LaCabina (lacabina.cat) al dispositiu de la persona. LaCabina no en guarda cap còpia.",
    commentAi: (ref: string, parts: string) => `  Conté textos generats amb IA i revisats per la persona (${ref}): ${parts}.`,
    aiPart: { headline: "titular", about: "extracte", "cv-phrases": "frases de CV" } as Record<string, string>,
    commentNoAi: "  No conté textos generats amb IA.",
    commentOpen: "  Per obrir-lo: editor de CV d'Europass > començar des d'un CV Europass > pujar aquest fitxer.",
    file: (slug: string) => `passaport-lacabina${slug}-europass.xml`,
  },
  en: {
    cvLanguage: EUROPASS_CV_LANGUAGE_EN,
    noName: ["Name", "Surname"] as [string, string],
    work: "Experience: what I do",
    occupation: "Occupation",
    occupationText: (title: string, isco: string) => `${title} (ISCO-08 ${isco}), chosen by the person in LaCabina.`,
    tasks: "Usual tasks",
    cv: "How I describe it",
    skills: "Skills (ESCO v1.2.1)",
    practice: "Practice with AI",
    practiceText: (time: string) => `${time} of practice supervising AI texts and deciding what to delegate to AI, in the LaCabina simulator (lacabina.cat).`,
    plan: "Learning plan",
    planTitle: "Next steps",
    planNote: "Chosen by the person in LaCabina (lacabina.cat) from lists of public resources in alphabetical order. No AI suggested them.",
    commentMade: "  Europass CV generated with LaCabina (lacabina.cat) on the person's device. LaCabina keeps no copy of it.",
    commentAi: (ref: string, parts: string) => `  Contains AI-generated texts reviewed by the person (${ref}): ${parts}.`,
    aiPart: { headline: "headline", about: "summary", "cv-phrases": "CV sentences" } as Record<string, string>,
    commentNoAi: "  Contains no AI-generated texts.",
    commentOpen: "  To open it: Europass CV editor > start from a Europass CV > upload this file.",
    file: (slug: string) => `lacabina-passport${slug}-europass.xml`,
  },
});

// Europass stores rich text as escaped HTML inside the element: the text is escaped
// for HTML, wrapped in tags, and the whole string is escaped again for XML (`rich`).
const rich = xml;
const p = (t: string) => `<p>${xml(t)}</p>`;
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${xml(i)}</li>`).join("")}</ul>`;

/** "Marta Puig Soler" -> ["Marta", "Puig Soler"]. Europass rejects a file without a name. */
function splitName(name: string, lang: Lang): [string, string] {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return TEXT[lang].noName;
  return [parts[0], parts.slice(1).join(" ")];
}

function others(section: string, title: string, html: string): string {
  return [
    "    <Others>",
    `      <Title>${xml(section)}</Title>`,
    "      <Other>",
    `        <Title>${xml(title)}</Title>`,
    `        <Description>${rich(html)}</Description>`,
    "      </Other>",
    "    </Others>",
  ].join("\n");
}

function europassXml(d: EuropassData, id: string = fileId()): string {
  const lang = d.lang;
  const t = TEXT[lang];
  const [given, family] = splitName(d.name, lang);
  const personName = [
    "<PersonName>",
    `<oa:GivenName>${xml(given)}</oa:GivenName>`,
    family ? `<hr:FamilyName>${xml(family)}</hr:FamilyName>` : "",
    "</PersonName>",
  ].join("");
  const ai = aiParts(d);
  const summary = [d.headline && `<p><strong>${xml(d.headline)}</strong></p>`, d.about && p(d.about)].filter(Boolean).join("");

  const body: string[] = [];
  if (summary) body.push(`    <hr:ExecutiveSummary>${rich(summary)}</hr:ExecutiveSummary>`);

  const digital = d.competences.filter((c) => REVIEW_AI.has(c.name));
  if (digital.length) {
    body.push(
      "    <Skills>",
      ...digital.map((c) => `      <PersonCompetency><hr:TaxonomyID>Digital_Skill</hr:TaxonomyID><hr:CompetencyName>${xml(c.name)}</hr:CompetencyName></PersonCompetency>`),
      "    </Skills>",
    );
  }

  // Custom sections: each <Others> holds one entry; entries with the same section title are merged.
  if (d.occupation) body.push(others(t.work, t.occupation, p(t.occupationText(d.occupation.title, d.occupation.isco))));
  if (d.tasks.length) body.push(others(t.work, t.tasks, ul(d.tasks)));
  if (d.cv.length) body.push(others(t.work, t.cv, ul(d.cv)));

  for (const c of d.competences) {
    const html = c.escoUri ? `<p>${xml(`ESCO v1.2.1: ${c.escoEn ?? c.esco}`)}<br>${xml(c.escoUri)}</p>` : p(c.esco);
    body.push(others(t.skills, c.name, html));
  }

  if (d.minutes > 0) {
    const h = Math.floor(d.minutes / 60);
    const m = d.minutes % 60;
    const time = `${h ? `${h} h ` : ""}${m} min`;
    body.push(others(t.practice, `LaCabina · ${d.licence}`, p(t.practiceText(time)) + (d.practice.length ? ul(d.practice) : "")));
  }

  const plan = (d.plan ?? []).filter((s) => EUROPASS_PLAN_STEPS.includes(s.step));
  if (plan.length) body.push(others(t.plan, t.planTitle, ul(plan.map((s) => `${s.label}: ${s.title} (${s.url})`)) + p(t.planNote)));

  const sections = digital.length ? ["profile-skills"] : [];

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    "<!--",
    t.commentMade,
    ai.length ? t.commentAi(aiActRef(lang), ai.map((x) => t.aiPart[x] ?? x).join(", ")) : t.commentNoAi,
    t.commentOpen,
    "-->",
    '<Candidate xsi:schemaLocation="http://www.europass.eu/1.0 Candidate.xsd" xmlns="http://www.europass.eu/1.0" xmlns:oa="http://www.openapplications.org/oagis/9" xmlns:eures="http://www.europass_eures.eu/1.0" xmlns:hr="http://www.hr-xml.org/3" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">',
    `  <hr:DocumentID schemeID="${xml(id)}" schemeName="DocumentIdentifier" schemeAgencyName="EUROPASS" schemeVersionID="4.0"/>`,
    "  <CandidateSupplier>",
    `    <hr:PartyID schemeID="${xml(id)}" schemeName="PartyID" schemeAgencyName="EUROPASS" schemeVersionID="1.0"/>`,
    "    <hr:PartyName>Owner</hr:PartyName>",
    `    <PersonContact>${personName}</PersonContact>`,
    "    <hr:PrecedenceCode>1</hr:PrecedenceCode>",
    "  </CandidateSupplier>",
    "  <CandidatePerson>",
    `    ${personName}`,
    "  </CandidatePerson>",
    `  <CandidateProfile languageCode="${t.cvLanguage}">`,
    ...body,
    "  </CandidateProfile>",
    "  <RenderingInformation>",
    "    <Design>",
    "      <Template>Template1</Template>",
    "      <Color>Default</Color>",
    "      <FontSize>Medium</FontSize>",
    "      <Logo>FirstPage</Logo>",
    "      <PageNumbers>true</PageNumbers>",
    `      <SectionsOrder>${sections.map((s) => `<Section><Title>${s}</Title></Section>`).join("")}</SectionsOrder>`,
    "    </Design>",
    "  </RenderingInformation>",
    "</Candidate>",
    "",
  ].join("\n");
}

/** Builds the file in memory and hands it to the browser as a download. Nothing leaves the device. */
export function downloadEuropassXml(d: EuropassData): string {
  const name = TEXT[d.lang].file(fileSlug(d.name));
  downloadFile(name, europassXml(d), "application/xml");
  return name;
}
