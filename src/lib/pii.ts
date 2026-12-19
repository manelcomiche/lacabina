// Strips obvious personal data before any text leaves the device (and again on
// the server). It is deliberately conservative and shown to the person as a
// preview, so they can fix anything it misses or over-removes.
//
// Catalan and English: the Catalan rules are unchanged; English text gets English tags and,
// on top of the same patterns, UK/international phone numbers, National Insurance numbers,
// English street names and the capitalised words English writes mid-sentence (days, months,
// "I'm", languages, software).

import type { Lang } from "./i18n";

const KEEP_CA = [
  "excel", "word", "outlook", "gmail", "teams", "zoom", "drive", "google", "sap", "holded", "a3", "sage", "whatsapp", "pdf",
  "iva", "irpf", "nif", "cif", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte", "diumenge",
  "gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre",
  "ia", "ok", "rrhh", "soc", "seguretat", "social", "hisenda",
];

const KEEP_EN = [
  ...KEEP_CA,
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december",
  "i'm", "i've", "i'll", "i'd", "christmas", "easter", "english", "spanish", "catalan", "european", "microsoft", "office", "linkedin",
  "powerpoint", "slack", "sharepoint", "internet", "covid", "vat", "hmrc", "nhs", "mr", "mrs", "ms", "dr",
];

const KEEP: Record<Lang, Set<string>> = { ca: new Set(KEEP_CA), en: new Set(KEEP_EN) };

const RULES: Record<Lang, { re: RegExp; tag: string }[]> = {
  ca: [
    { re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, tag: "[CORREU]" },
    { re: /\b[A-Z]{2}\d{2}(?:\s?\d{4}){5}\b/gi, tag: "[IBAN]" },
    { re: /\b[XYZ]?\d{7,8}[A-Z]\b/gi, tag: "[DNI]" },
    { re: /(?:\+34\s?)?\b[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b/g, tag: "[TELÈFON]" },
    { re: /\b(?:c\/|carrer|avinguda|avda\.?|plaça|pl\.)\s+[^,.\n]{2,40}/gi, tag: "[ADREÇA]" },
  ],
  en: [
    { re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, tag: "[EMAIL]" },
    { re: /\b[A-Z]{2}\d{2}(?:\s?\d{4}){5}\b/gi, tag: "[IBAN]" },
    { re: /\b[XYZ]?\d{7,8}[A-Z]\b/gi, tag: "[ID_NUMBER]" },
    // UK National Insurance number (AB 12 34 56 C).
    { re: /\b[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/gi, tag: "[ID_NUMBER]" },
    { re: /(?:\+34\s?)?\b[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b/g, tag: "[PHONE]" },
    // International (+44 20 7946 0958) and UK national (020 7946 0958, 07700 900123) numbers.
    { re: /\+\d{1,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4}\b/g, tag: "[PHONE]" },
    { re: /\b0\d{2,4}[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/g, tag: "[PHONE]" },
    { re: /\b(?:c\/|carrer|avinguda|avda\.?|plaça|pl\.)\s+[^,.\n]{2,40}/gi, tag: "[ADDRESS]" },
    {
      re: /\b\d{1,5}[a-z]?,?\s+(?:[A-Z][\w'-]+\s+){1,3}(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Square|Sq|Drive|Dr|Way|Place|Pl|Close|Court|Crescent|Terrace|Gardens|Grove|Hill|Park|Row)\b\.?/g,
      tag: "[ADDRESS]",
    },
  ],
};

const NAME_TAG: Record<Lang, string> = { ca: "[NOM]", en: "[NAME]" };

type Redaction = { text: string; count: number };

export function redact(input: string, lang: Lang): Redaction {
  let count = 0;
  let text = input;
  for (const { re, tag } of RULES[lang]) {
    text = text.replace(re, () => {
      count++;
      return tag;
    });
  }
  const keep = KEEP[lang];
  // Capitalised words that are not at the start of a sentence are likely names
  // of people or companies.
  text = text.replace(/([^.!?\n:]\s)([A-ZÀÈÉÍÏÒÓÚÜÇ][a-zàèéíïòóúüç·'-]{2,}(?:\s+[A-ZÀÈÉÍÏÒÓÚÜÇ][a-zàèéíïòóúüç·'-]{2,})*)/g, (m, pre: string, word: string) => {
    if (keep.has(word.toLowerCase()) || word.split(/\s+/).every((w) => keep.has(w.toLowerCase()))) return m;
    count++;
    return `${pre}${NAME_TAG[lang]}`;
  });
  return { text, count };
}
