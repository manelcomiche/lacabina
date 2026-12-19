// «Quina IA faig servir?»: a neutral guide to AI tools by kind of work task, for people with no
// technical background (owner's testers, 16/12/2026: "no sé quina IA fer servir per a què").
//
// LaCabina is publicly funded, so it never ranks or recommends a brand:
// 1. first, the AI built into the office suite the person may already have at work (their
//    organisation decides whether it is enabled and with which data);
// 2. then general assistants anyone can open, in alphabetical order, with the company behind each;
// 3. then tools made for one job (answering from your own documents, translating Catalan).
// Every record in data/eines-ia.json is checked by hand on the official site and dated, like the
// resource catalogue. Nothing here is sent anywhere: it is a static page.
//
// English (/en/ai-tools): one source of facts. Each record keeps its facts once (URL, kind, free,
// tasks, date) and its Catalan texts at the top level; `en` holds the same texts in English, field
// by field, so a price, an age or a rename is never kept twice. The validator below fails the
// build if the English texts do not match the Catalan ones field for field.
import data from "@/data/eines-ia.json";
import type { Lang } from "./i18n";
import { assertRecords, filled, isDay, isHttps } from "./validate-data";

export type TaskId = "escriure" | "documents" | "reunions" | "fulls" | "presentacions" | "traduir" | "imatges";
type ToolKind = "suite" | "assistant" | "documents" | "translation";

/** The texts of a record in one language (the facts are shared). */
export type ToolText = {
  name: string;
  company: string;
  freeNote: string;
  account: string;
  catalan: string;
  minAge?: string;
  privacy?: string;
  workNote?: string;
  how?: Partial<Record<TaskId, string>>;
};

export type AiTool = {
  id: string;
  name: string;
  company: string;
  url: string;
  kind: ToolKind;
  free: boolean;
  /** What the free version includes, or why there is none (Catalan, short). */
  freeNote: string;
  /** Which account it asks for (Catalan, short). */
  account: string;
  /** Catalan: interface and answers, as the official pages state it (Catalan, short). */
  catalan: string;
  /** Minimum age, as the official terms state it (LaCabina is for 16+). */
  minAge?: string;
  /** What happens to what you type, only as the official pages state it (Catalan, short). */
  privacy?: string;
  tasks: TaskId[];
  /** Suites only: how it gets to the person's computer (organisation, licence). */
  workNote?: string;
  /** Per task, how this tool does it, when the official pages say so (Catalan, one line). */
  how?: Partial<Record<TaskId, string>>;
  verified: string;
  /** The same texts in English; `name` and `company` only when they change (renames stay in both). */
  en: Omit<ToolText, "name" | "company"> & { name?: string; company?: string };
};

type AiTask = {
  id: TaskId;
  label: string;
  /** What the person wants to do, in their words. */
  want: string;
  /** One practical caution for this kind of task. */
  tip: string;
};

const AI_TASKS: AiTask[] = [
  {
    id: "reunions",
    label: "Actes de reunions",
    want: "Treure l'acta o el resum d'una reunió.",
    tip: "Abans de gravar o transcriure una reunió, digues-ho a tothom i demana'n permís. Revisa els noms, les xifres i els acords abans d'enviar l'acta.",
  },
  {
    id: "escriure",
    label: "Correus i documents",
    want: "Escriure o refer un correu, una carta o un document.",
    tip: "Explica-li a qui va dirigit i amb quin to. Rellegeix-ho sempre: el text és teu i el signes tu.",
  },
  {
    id: "documents",
    label: "Resumir documents llargs",
    want: "Entendre un document llarg o trobar-hi una cosa concreta.",
    tip: "Demana-li que et digui de quina pàgina o apartat ho treu, i comprova-ho. No hi pugis documents amb dades personals o confidencials.",
  },
  {
    id: "fulls",
    label: "Fulls de càlcul",
    want: "Fer una fórmula, ordenar dades o treure'n un gràfic.",
    tip: "Demana-li la fórmula i prova-la tu en una còpia del full. No hi pugis fulls amb dades de persones o de clients.",
  },
  {
    id: "presentacions",
    label: "Presentacions",
    want: "Preparar unes diapositives a partir d'un text.",
    tip: "Fes-la servir per a l'esquema i el primer esborrany; les dades i els missatges clau, posa-hi tu.",
  },
  {
    id: "traduir",
    label: "Traduir i corregir",
    want: "Traduir un text o corregir-ne l'ortografia i la gramàtica.",
    tip: "Les traduccions automàtiques s'equivoquen amb noms propis i termes de la feina: rellegeix-les.",
  },
  {
    id: "imatges",
    label: "Imatges",
    want: "Fer una imatge o una il·lustració senzilla.",
    tip: "No hi facis imatges de persones reals ni amb logotips d'altres. Digues que la imatge l'ha feta una IA.",
  },
];

const AI_TASKS_EN: Record<TaskId, Omit<AiTask, "id">> = {
  reunions: {
    label: "Meeting minutes",
    want: "Get the minutes or a summary of a meeting.",
    tip: "Before recording or transcribing a meeting, tell everyone and ask for their permission. Check the names, figures and decisions before sending the minutes.",
  },
  escriure: {
    label: "Emails and documents",
    want: "Write or rework an email, a letter or a document.",
    tip: "Tell it who it is for and what tone to use. Always reread it: the text is yours and you are the one who signs it.",
  },
  documents: {
    label: "Summarising long documents",
    want: "Understand a long document or find something specific in it.",
    tip: "Ask it which page or section it took the answer from, and check it. Do not upload documents with personal or confidential data.",
  },
  fulls: {
    label: "Spreadsheets",
    want: "Write a formula, sort data or make a chart from it.",
    tip: "Ask it for the formula and try it yourself on a copy of the sheet. Do not upload sheets with data about people or customers.",
  },
  presentacions: {
    label: "Presentations",
    want: "Prepare some slides from a text.",
    tip: "Use it for the outline and the first draft; the data and the key messages are yours to put in.",
  },
  traduir: {
    label: "Translating and proofreading",
    want: "Translate a text or correct its spelling and grammar.",
    tip: "Machine translations get proper names and work terms wrong: reread them.",
  },
  imatges: {
    label: "Images",
    want: "Make an image or a simple illustration.",
    tip: "Do not make images of real people or with other people's logos. Say that the image was made by an AI.",
  },
};

/** The kinds of task, in the page's order, with their texts in a language. */
export function aiTasks(lang: Lang): AiTask[] {
  return lang === "ca" ? AI_TASKS : AI_TASKS.map((t) => ({ id: t.id, ...AI_TASKS_EN[t.id] }));
}

export const TOOLS_VERIFIED: string = data.verified;
const AI_TOOLS = data.tools as AiTool[];

/** A record's texts in a language (the English ones fall back to the Catalan name and company). */
export function toolText(t: AiTool, lang: Lang): ToolText {
  if (lang === "ca") return t;
  return { ...t.en, name: t.en.name ?? t.name, company: t.en.company ?? t.company };
}

// The JSON is edited by hand: fail the build on a record the page cannot show correctly, in
// either language. The English texts must cover exactly the same fields and tasks as the Catalan.
const TASK_IDS = new Set<string>(AI_TASKS.map((t) => t.id));
const KINDS = new Set<string>(["suite", "assistant", "documents", "translation"]);
const OPTIONAL = ["minAge", "privacy", "workNote"] as const;
assertRecords("src/data/eines-ia.json", AI_TOOLS, (t) => t.id, (t) => {
  const en: Partial<AiTool["en"]> = t.en ?? {};
  const how = t.how ?? {};
  return {
    url: isHttps(t.url),
    verified: isDay(t.verified),
    kind: KINDS.has(t.kind),
    tasks: t.tasks.length > 0 && t.tasks.every((x) => TASK_IDS.has(x)),
    how: Object.keys(how).every((x) => t.tasks.includes(x as TaskId)) && Object.values(how).every(filled),
    name: filled(t.name),
    company: filled(t.company),
    freeNote: filled(t.freeNote),
    account: filled(t.account),
    catalan: filled(t.catalan),
    // English: the same texts, field for field.
    en: !!t.en,
    "en.name": en.name === undefined || filled(en.name),
    "en.company": en.company === undefined || filled(en.company),
    "en.freeNote": filled(en.freeNote),
    "en.account": filled(en.account),
    "en.catalan": filled(en.catalan),
    ...Object.fromEntries(OPTIONAL.map((k) => [`en.${k}`, (t[k] === undefined) === (en[k] === undefined) && (en[k] === undefined || filled(en[k]))])),
    "en.how": Object.keys(en.how ?? {}).sort().join() === Object.keys(how).sort().join() && Object.values(en.how ?? {}).every(filled),
  };
});

/** The tools for a task, in the guide's three groups; each group in alphabetical order of the name in that language (no ranking). */
export function toolsFor(task: TaskId, lang: Lang): { work: AiTool[]; general: AiTool[]; specific: AiTool[] } {
  const byName = (a: AiTool, b: AiTool) => toolText(a, lang).name.localeCompare(toolText(b, lang).name, lang);
  const fit = AI_TOOLS.filter((t) => t.tasks.includes(task));
  return {
    work: fit.filter((t) => t.kind === "suite").sort(byName),
    general: fit.filter((t) => t.kind === "assistant").sort(byName),
    specific: fit.filter((t) => t.kind === "documents" || t.kind === "translation").sort(byName),
  };
}
