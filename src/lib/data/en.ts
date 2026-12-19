// English texts of the content in this folder, keyed by the same ids. Only words live here:
// figures, crosswalks, competences and links stay in the Catalan files and are shared, so the
// English journey shows exactly the same readings. Every record must be translated
// (TypeScript fails if one is missing). Names of Catalan public services stay in Catalan,
// with what they are in English.

import type { Level } from "../instruments";
import type { CatalogId } from "./catalog";
import type { CompetenceId } from "./competences";
import type { StampId } from "./passport";
import type { Origin } from "./readings";
import type { RouteId } from "./routes";

export const ORIGIN_LABEL_EN: Record<Origin, string> = {
  persona: "You said it",
  font: "Public source",
  ia: "Copilot suggestion",
};

export const LEVELS_EN: Record<Level, { name: string; short: string; plain: string }> = {
  1: { name: "Depends on you", short: "Human", plain: "It relies on judgement, relationships or the unexpected. AI barely reaches it." },
  2: { name: "AI helps with parts", short: "Help", plain: "AI can prepare specific pieces; most of the task is still yours." },
  3: { name: "Draft and review", short: "Draft", plain: "AI can write a first draft. Reviewing it and deciding whether it is good is up to you." },
  4: { name: "High potential for assistance", short: "Assisted", plain: "AI can do a large part. The value shifts to knowing how to supervise it." },
};

export const OCCUPATION_REF_EN = {
  iloNote: (tasks: number, sd: string, category: string) => `mean of ${tasks} tasks (σ ${sd}): ${category}`,
  gpt4Note: "share of tasks exposed (O*NET 43-9061)",
  humanNote: "same measure, annotated by humans",
  humanSource: "Eloundou et al. · humans",
};

export const COMPETENCES_EN: Record<CompetenceId, { name: string; cv: string; ref?: string }> = {
  incidencies: { name: "Resolving incidents", cv: "I resolve incidents with customers and suppliers until they are closed" },
  criteri: { name: "Using judgement with incomplete information", cv: "I make sound decisions when the information is incomplete" },
  conflicte: { name: "Dealing with upset people", cv: "I handle difficult conversations calmly and focus on solutions" },
  tacit: {
    name: "Knowing where everything is",
    cv: "I know the organisation's processes, suppliers and exceptions in depth",
    ref: "Tacit knowledge · not in any qualification or in ESCO",
  },
  client: { name: "Customer service and communication", cv: "I serve and inform customers clearly, in writing and by phone" },
  precisio: { name: "Spotting errors in data", cv: "I spot errors and inconsistencies in data before they reach accounts" },
  organitzar: { name: "Organising information and workflows", cv: "I organise information and documents so the team can find them on time" },
  coordinacio: { name: "Coordinating people and deadlines", cv: "I coordinate deadlines and people from different departments" },
  negociacio: { name: "Negotiating agreements", cv: "I negotiate simple agreements with suppliers and customers" },
  comunicacio: { name: "Writing clearly", cv: "I write clear and complete minutes, reports and messages" },
  confidencialitat: { name: "Handling confidential information", cv: "I handle confidential information carefully" },
  revisarIA: {
    name: "Reviewing AI-generated texts",
    cv: "I review and correct AI-generated texts before using them",
    ref: "AI literacy · Article 4 of the AI Act (not in ESCO)",
  },
};

/** `keywords`: word starts for the demo-mode task detector (lower case, no accents). */
export const CATALOG_EN: Record<CatalogId, { short: string; text: string; stillYours: string; keywords: string[] }> = {
  "t-consultes": {
    short: "Queries",
    text: "Answering customer queries",
    stillYours: "Knowing when a question hides a complaint and who should receive it.",
    keywords: ["customer", "client", "quer", "question", "call", "phone", "enquir"],
  },
  "t-acta": {
    short: "Minutes",
    text: "Writing minutes and meeting summaries",
    stillYours: "Deciding what was agreed and what was only discussed.",
    keywords: ["minutes", "meeting", "summar"],
  },
  "t-registres": {
    short: "Records",
    text: "Keeping spreadsheets and records",
    stillYours: "Spotting the figure that doesn't add up before it reaches accounts.",
    keywords: ["spreadsheet", "excel", "record", "database", "supplier", "list"],
  },
  "t-factures": {
    short: "Invoices",
    text: "Entering and checking invoices",
    stillYours: "Knowing which invoice looks wrong even when the figures add up.",
    keywords: ["invoice", "delivery note", "charge", "payment", "bill"],
  },
  "t-incidencies": {
    short: "Incidents",
    text: "Resolving incidents with customers or suppliers",
    stillYours: "Calling, understanding what happened and reaching an agreement.",
    keywords: ["incident", "problem", "duplicat", "twice", "complain", "error", "issue"],
  },
  "t-correu": {
    short: "Email",
    text: "Managing and sorting email",
    stillYours: "Seeing what is really urgent and who it affects.",
    keywords: ["email", "e-mail", "mail", "inbox"],
  },
  "t-agenda": {
    short: "Diary",
    text: "Managing diaries and appointments",
    stillYours: "Fitting people and priorities together when everything changes at the last minute.",
    keywords: ["diary", "agenda", "appointment", "calendar", "schedul"],
  },
  "t-documents": {
    short: "Documents",
    text: "Preparing documents, letters and reports",
    stillYours: "Choosing the tone and knowing what should not be put in writing.",
    keywords: ["document", "report", "letter", "certificate"],
  },
  "t-arxiu": {
    short: "Filing",
    text: "Filing and digitising documents",
    stillYours: "Deciding what is kept, where, and who can access it.",
    keywords: ["filing", "file ", "archiv", "scan", "digitis", "digitiz", "folder"],
  },
  "t-atencio": {
    short: "Front desk",
    text: "Serving people in person",
    stillYours: "Reading the person in front of you and adapting to them.",
    keywords: ["in person", "front desk", "reception", "counter", "walk-in"],
  },
  "t-coordinacio": {
    short: "Coordination",
    text: "Coordinating with other departments",
    stillYours: "Knowing whom to ask for what, and how, so it gets done on time.",
    keywords: ["coordinat", "department", "colleague", "team", "management"],
  },
  "t-comandes": {
    short: "Orders",
    text: "Managing orders and purchases",
    stillYours: "Noticing when a supplier is letting us down before it becomes a problem.",
    keywords: ["order", "purchas", "quote", "stock", "supplies"],
  },
  "t-nomines": {
    short: "Payroll",
    text: "Preparing data for payroll or accounts",
    stillYours: "Understanding the exception (sick leave, a late payment) that no template covers.",
    keywords: ["payroll", "accounts", "accounting", "bank", "reconcil", "vat"],
  },
  "t-prioritzar": {
    short: "Priorities",
    text: "Deciding priorities when everything is urgent",
    stillYours: "Knowing what can wait and what can't: that is pure judgement.",
    keywords: ["urgent", "priorit", "rush", "unexpected"],
  },
};

export const DEMO_YESTERDAY_EN =
  "I opened my email and answered a few customers who were asking about invoices. " +
  "Then I wrote up the minutes of Monday's meeting, updated the suppliers spreadsheet " +
  "and had to sort out an invoice we had been charged twice.";

export const EXAMPLE_CHIPS_EN = [
  "I answered customer calls",
  "I prepared invoices",
  "I organised the management team's diary",
  "I filed documents",
  "I coordinated an order with a supplier",
];

export const DESTINATIONS_EN: Record<"d1" | "d2" | "d3" | "d4", string> = {
  d1: "Stay where I am, but get to grips with AI",
  d2: "Change role within the same company",
  d3: "Change sector",
  d4: "I don't know yet, I want to look around",
};

/** Same order as MEANINGS in ./choices.ts: the Catalan text is what is saved, so the choice survives a language switch. */
export const MEANINGS_EN = ["More stability", "More autonomy", "Less stress", "Better pay", "Learning new things", "Compatible hours"];

export const ROUTES_EN: Record<
  RouteId,
  { name: string; need: string[]; resources: string[]; market: string; missions: Record<string, string> }
> = {
  r1: {
    name: "Going further in administration with AI",
    need: ["Reviewing AI-generated texts", "Basic data protection"],
    resources: ["Cibernàrium · Barcelona Activa (free technology and AI courses)", "ACTIC certificate of digital skills (Catalan government)"],
    market: "It is a heavily female occupation (ODEE, 2026). This route prepares you to supervise AI, not to compete with it.",
    missions: {
      m1: "Fly the «Meeting minutes» flight",
      m2: "Fly the «Invoice record» flight",
      m3: "Look at a Cibernàrium course on AI",
      m4: "Copy a sentence from your passport into your CV",
    },
  },
  r2: {
    name: "Public service and citizen support",
    need: ["Administrative procedure", "Communicating in difficult situations"],
    resources: ["Servei Públic d'Ocupació de Catalunya (SOC, Catalan public employment service: career guidance)", "SOC course finder"],
    market: "The relational part (listening, understanding the case, referring it) is still human.",
    missions: {
      m1: "Fly the «Reply to a customer» flight",
      m5: "Fly the «Inbox summary» flight",
      m2: "Look for a citizen-service course in the SOC course finder",
      m3: "Ask your employment service for a guidance appointment",
      m4: "Copy a sentence from your passport into your CV",
    },
  },
  r3: {
    name: "Purchasing and supplier management",
    need: ["Advanced negotiation with suppliers", "Basic cost analysis"],
    resources: ["Consorci per a la Formació Contínua de Catalunya (continuing training consortium)"],
    market: "Negotiating with and choosing suppliers relies heavily on judgement. It is an alternative outside the clerical group.",
    missions: {
      m1: "Fly the «Invoice record» flight",
      m2: "Look for purchasing training at the Consorci",
      m3: "Ask your company whether there is internal mobility into purchasing",
      m4: "Copy a sentence from your passport into your CV",
    },
  },
  r4: {
    name: "Office coordination",
    need: ["Team planning", "Collaboration tools"],
    resources: ["Barcelona Activa · career guidance"],
    market: "Coordinating people and priorities is hard to automate.",
    missions: {
      m1: "Fly the «Meeting minutes» flight",
      m5: "Fly the «Meeting invitation» flight",
      m2: "Look at what Barcelona Activa's Cibernàrium offers",
      m3: "Volunteer to coordinate a small task this month",
      m4: "Copy a sentence from your passport into your CV",
    },
  },
};

export const routeExposureEn = (mean: string, category: string) => `ILO WP140 (2025): mean of ${mean} across the tasks · ${category}.`;

export const FLIGHT_LENGTHS_EN = [
  { label: "5 min", hint: "Between tasks" },
  { label: "15 min", hint: "A break" },
  { label: "30 min", hint: "Taking your time" },
];

export const LICENCES_EN = ["Student pilot", "First solo flight", "Private pilot", "Commercial pilot", "Captain"];

export const STAMPS_EN: Record<StampId, { label: string; place: string }> = {
  embarcament: { label: "On board", place: "Gate LCB" },
  facturacio: { label: "Bags checked in", place: "Desk 01" },
  cabina: { label: "Instruments read", place: "Cockpit" },
  capital: { label: "Assets declared", place: "Passport control" },
  destinacio: { label: "Destination chosen", place: "Departures board" },
  ruta: { label: "Flight plan", place: "Control tower" },
  "f-acta": { label: "Flight: minutes", place: "Simulator" },
  "f-client": { label: "Flight: customer", place: "Simulator" },
  "f-registre": { label: "Flight: record", place: "Simulator" },
  "f-correu": { label: "Flight: inbox", place: "Simulator" },
  "f-agenda": { label: "Flight: diary", place: "Simulator" },
  "f-ofici": { label: "Flight: your trade", place: "Simulator" },
  "g-seguretat": { label: "Security cleared", place: "Security" },
  "g-torre": { label: "Control tower", place: "Tower" },
  "g-instruccions": { label: "Instructions", place: "Briefing room" },
  "g-taller": { label: "Piloting workshop", place: "Hangar" },
  aterratge: { label: "Landing", place: "Runway 26" },
};

export const ACTIVITY_TITLE_EN: Record<"g-seguretat" | "g-torre" | "g-instruccions" | "g-taller", string> = {
  "g-seguretat": "Security check",
  "g-torre": "Control tower",
  "g-instruccions": "Flight instructions",
  "g-taller": "Piloting workshop",
};
