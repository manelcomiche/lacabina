import type { Lang } from "../i18n";

/** What the passport page passes to the PDF (and to the Europass export). */
export type PassportData = {
  /** Language of the document. The texts below come already in this language. */
  lang: Lang;
  name: string;
  headline: string;
  about: string;
  aiDrafted: boolean;
  licence: { name: string; code: string };
  minutes: number;
  competences: string[];
  /** The occupation chosen at the start of the journey (title of the ISCO group in the document's language and its code). */
  occupation?: { title: string; isco: string };
  /** ESCO references of the competences that have one, printed with their URI. */
  escoRefs?: { name: string; uri: string }[];
  tasks: string[];
  cv: string[];
  log: { date: string; title: string; min: number }[];
  stamps: { label: string; place: string; color: string; earned: boolean }[];
  route?: { name: string; gate: string; missions: { text: string; done: boolean }[] };
  destination?: string;
  /** The final flight plan (lib/flight-plan.ts): the steps the person picked. Never drafted by a model. */
  plan?: { label: string; title: string; detail: string; url: string }[];
};
