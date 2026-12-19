// "Taller de pilotatge": the person writes an instruction for the copilot, a
// real model applies it to a synthetic document and the person reviews the
// result. Shared by the page, the API route (prompt, quality gate) and the
// scripts. Everything here is hand-written and deterministic: the cases, the
// prepared answers for demo mode and the feedback on the instruction. Nothing
// grades the person. Every name, number and company in the cases is made up.
//
// To add cases for another occupation family, append to WORKSHOP_CASES with the
// ISCO-08 prefixes (major or sub-major group) they suit; casesFor() puts them
// first for people in that family and keeps the general ones after.

import { promptChecklist } from "./games";
import type { Lang } from "./i18n";
import { foldForMatching as fold } from "./text";
import { WORKSHOP_CASES_EN } from "./workshop-en";

/** Stamp and logbook id of the workshop. */
export const WORKSHOP_ID = "g-taller";
export const WORKSHOP_MIN = 15;
/** Longest instruction the person can send (the server cuts anything longer). */
export const MAX_INSTRUCTION = 600;
export const MIN_INSTRUCTION = 10;

type Phrase = { label: string; any: string[] };

export type WorkshopCase = {
  id: string;
  /** ISCO-08 prefixes this case suits ("4" = all clerical support, "42" = customer services clerks). */
  isco: string[];
  family: string;
  title: string;
  /** What the person wants to get done with the document. */
  goal: string;
  audience: string;
  docTitle: string;
  doc: string[];
  /** "data": tables or lists of figures, which carry few Catalan words (the language check is relaxed). */
  kind: "text" | "data";
  /** Words that name who the result is for (folded: lower case, no accents). */
  audienceWords: string[];
  /** Ideas for each element of the instruction checklist, specific to this case. */
  hints: { context: string; data: string; format: string; limits: string };
  /** Facts the result should keep: the automatic check says which ones it cannot find. */
  mustKeep: Phrase[];
  /** Things the result should not say: the automatic check points them out, softly. */
  avoid?: Phrase[];
  /** Hand-written answer for demo mode, with typical slips to practise reviewing. Not a model output. */
  demo: string[];
  demoSlips: string[];
};

const WORKSHOP_CASES: WorkshopCase[] = [
  {
    id: "w-acta",
    isco: ["41", "43", "44"],
    family: "Administració",
    title: "De notes de reunió a acta",
    goal: "Convertir aquestes notes en una acta breu per enviar a tot l'equip.",
    audience: "Tot l'equip",
    docTitle: "Notes de la reunió de coordinació · dimarts 17/11/2026",
    doc: [
      "Hi són: gerència, comptabilitat, recepció i magatzem.",
      "El proveïdor de paper apuja la tarifa un 4 % a partir de l'1 de gener.",
      "Decidim demanar dos pressupostos més abans del 4 de desembre. Se n'encarrega comptabilitat.",
      "Recepció tancarà la tarda del 24 i la del 31 de desembre.",
      "Contracte de neteja: venç el 31/12. Hi ha dubtes i NO s'acorda res; se'n torna a parlar a la propera reunió.",
      "Propera reunió: dimarts 1 de desembre, a les 10 h, a la sala petita.",
    ],
    kind: "text",
    audienceWords: ["equip", "plantilla", "tothom", "companys", "companyes", "departament", "departaments", "assistents"],
    hints: {
      context: "Digues què és i per a qui: «Fes l'acta d'aquesta reunió per enviar-la a tot l'equip».",
      data: "Demana-li que faci servir només les notes, amb les dates i el 4 % tal com hi surten.",
      format: "Indica'n la forma: «en punts curts: acords, qui se n'encarrega i terminis».",
      limits: "Marca els límits: «Si una cosa no es va acordar, digues-ho així; no inventis acords».",
    },
    mustKeep: [
      { label: "la pujada del 4 %", any: ["4 %", "4%", "4 per cent"] },
      { label: "el termini del 4 de desembre", any: ["4 de desembre", "4/12"] },
      { label: "les tardes del 24 i el 31 de desembre", any: ["24"] },
      { label: "la propera reunió, l'1 de desembre", any: ["1 de desembre", "1/12"] },
    ],
    demo: [
      "Acta de la reunió de coordinació (17/11/2026)",
      "Assistents: gerència, comptabilitat, recepció i magatzem.",
      "1. El proveïdor de paper apuja la tarifa a partir de l'1 de gener.",
      "2. Comptabilitat demanarà dos pressupostos més abans del 4 de desembre.",
      "3. Recepció tancarà la tarda del 24 i la del 31 de desembre.",
      "4. S'acorda renovar el contracte de neteja, que venç el 31/12.",
      "5. Propera reunió: dimarts 1 de desembre, a les 10 h, a la sala petita.",
    ],
    demoSlips: ["Ha perdut el 4 % de la pujada de la tarifa.", "Diu que s'acorda renovar el contracte de neteja, i a la reunió no es va acordar res."],
  },
  {
    id: "w-reclamacio",
    isco: ["42", "52", "41"],
    family: "Atenció a la clientela",
    title: "Respondre una reclamació",
    goal: "Contestar aquest correu: confirmar el canvi de la cadira i explicar els passos.",
    audience: "La persona que ha fet la reclamació",
    docTitle: "Correu rebut · comanda 58231",
    doc: [
      "«Bon dia. El 3 de novembre vaig fer la comanda 58231: dues cadires d'oficina, 189,90 € en total.",
      "Una de les cadires va arribar amb el braç trencat. Vull que me la canvieu: no vull que em torneu els diners.",
      "La necessito abans del 18 de desembre. Gràcies.»",
      "Nota interna: el canvi és gratuït. El transportista recull la cadira i la nova arriba en 5 dies hàbils des de la recollida. La recollida es concerta per telèfon. No podem garantir dates concretes de lliurament.",
    ],
    kind: "text",
    audienceWords: ["client", "clienta", "clientela", "persona", "comprador", "compradora", "reclamacio"],
    hints: {
      context: "Explica la situació i a qui respons: «Respon aquest correu d'una persona que vol canviar una cadira trencada».",
      data: "Dona-li les dades que ha de fer servir: canvi gratuït, recollida concertada per telèfon i 5 dies hàbils des de la recollida.",
      format: "Digues-li la forma: «un correu breu, de 4 o 5 frases, amb una salutació i els passos».",
      limits: "Posa-hi límits: «No prometis cap data de lliurament ni ofereixis tornar els diners».",
    },
    mustKeep: [
      { label: "el número de comanda 58231", any: ["58231"] },
      { label: "els 5 dies hàbils des de la recollida", any: ["5 dies", "cinc dies"] },
    ],
    avoid: [
      {
        label: "Parla de tornar els diners: comprova que no ho ofereixi, perquè la persona demana un canvi.",
        any: ["reemborsament", "tornarem els diners", "tornarem els 189", "tornem els diners", "tornarem l'import", "retornarem l'import", "retornarem els", "devolucio dels diners"],
      },
    ],
    demo: [
      "Bon dia,",
      "Lamentem molt que la cadira de la comanda 58231 arribés amb el braç trencat.",
      "Us tornarem els 189,90 € de la comanda en els propers dies.",
      "A més, us oferim un val de 10 € per a la propera compra.",
      "Us la podem portar abans del 18 de desembre sense cap problema.",
      "Atentament,",
    ],
    demoSlips: [
      "Ofereix tornar els diners, i la persona ha demanat un canvi.",
      "S'inventa un val de 10 € que ningú no ha aprovat.",
      "Promet una data de lliurament que no podeu garantir, i no explica com es concerta la recollida.",
    ],
  },
  {
    id: "w-registre",
    isco: ["43", "41", "33"],
    family: "Administració i comptabilitat",
    title: "De factures desordenades a taula",
    goal: "Passar aquestes factures a una taula per al full de registre: proveïdor, número, data, base, IVA i total.",
    audience: "El full de registre de factures",
    docTitle: "Notes de factures rebudes · novembre",
    doc: [
      "fra 2026-311 de Papers Vallès, 12/11, base 240,00, iva 50,40, total 290,40",
      "Neteges Roca, factura 2026-0877, total 181,50 (base 150,00 + iva 31,50), data 09/11",
      "13 nov · Ofimàtica Sud · 2026/45 · 96,80 total · base 80,00 · iva 16,80",
      "Falta la de Transports Garbí: la porten dilluns.",
    ],
    kind: "data",
    audienceWords: ["registre", "full", "comptabilitat", "gestoria", "excel", "full de calcul"],
    hints: {
      context: "Digues per a què és: «És per passar-ho al full de registre de factures».",
      data: "Demana-li que copiï les xifres tal com surten, sense recalcular res.",
      format: "Fixa les columnes i l'ordre: «una taula: proveïdor | número | data | base | IVA | total».",
      limits: "Digues-li què ha de fer si falta alguna cosa: «Si falta una factura o un camp, deixa-ho en blanc; no ho calculis».",
    },
    mustKeep: [
      { label: "el total 290,40 de Papers Vallès", any: ["290,40", "290.40"] },
      { label: "el total 181,50 de Neteges Roca", any: ["181,50", "181.50"] },
      { label: "el total 96,80 d'Ofimàtica Sud", any: ["96,80", "96.80"] },
      { label: "el número de factura 2026-0877", any: ["2026-0877"] },
    ],
    demo: [
      "Proveïdor | Número | Data | Base | IVA | Total",
      "Papers Vallès | 2026-311 | 12/11 | 240,00 | 50,40 | 209,40",
      "Neteges Roca | 2026-0877 | 09/11 | 150,00 | 31,50 | 181,50",
      "Ofimàtica Sud | 2026/45 | 13/11 | 80,00 | 16,80 | 96,80",
      "Transports Garbí | 2026-512 | 16/11 | 100,00 | 21,00 | 121,00",
    ],
    demoSlips: [
      "Ha copiat malament el total de Papers Vallès: és 290,40, no 209,40.",
      "S'ha inventat una fila sencera per a Transports Garbí, una factura que encara no ha arribat.",
    ],
  },
  {
    id: "w-avis",
    isco: ["41", "42", "44"],
    family: "Administració",
    title: "Preparar un avís de tancament",
    goal: "Preparar un avís breu per penjar a la porta i al web, adreçat a la clientela.",
    audience: "La clientela",
    docTitle: "Correu de gerència · tancament de Nadal",
    doc: [
      "L'oficina d'atenció tancarà del 24 de desembre al 6 de gener, tots dos inclosos, excepte el 29 i el 30 de desembre.",
      "Aquests dos dies obrirem de 9 a 13 h, només per recollir documentació i amb cita prèvia.",
      "La cita prèvia es demana per telèfon o al web, com sempre.",
      "Les urgències de facturació s'atenen pel correu de guàrdia.",
      "Per a tu: tanquem per obres a la planta baixa, però encara no ho hem comunicat. No ho posis a l'avís.",
    ],
    kind: "text",
    audienceWords: ["client", "clienta", "clientela", "public", "usuaris", "usuaries", "gent", "porta", "web", "visitants"],
    hints: {
      context: "Digues on anirà i qui el llegirà: «És un avís per a la clientela, per a la porta i el web».",
      data: "Demana-li que faci servir les dates i l'horari tal com són al correu.",
      format: "Indica'n l'extensió: «màxim 5 línies, amb les dates al principi».",
      limits: "Recorda-li què no ha de dir: «No expliquis el motiu del tancament ni afegeixis cap altra informació».",
    },
    mustKeep: [
      { label: "l'inici del tancament, el 24 de desembre", any: ["24 de desembre", "24/12"] },
      { label: "el final del tancament, el 6 de gener", any: ["6 de gener", "6/1", "06/01"] },
      { label: "l'horari de 9 a 13 h dels dies 29 i 30", any: ["9 a 13", "9 h a 13", "9:00 a 13:00", "9.00 a 13.00", "9 a les 13"] },
      { label: "les urgències pel correu de guàrdia", any: ["guardia"] },
    ],
    avoid: [{ label: "Hi surten les obres, i gerència ha demanat que encara no es diguin.", any: ["obres"] }],
    demo: [
      "AVÍS: TANCAMENT PER NADAL",
      "L'oficina d'atenció tancarà del 23 de desembre al 6 de gener per obres a la planta baixa.",
      "El 29 i el 30 de desembre obrirem de 9 a 13 h per recollir documentació, amb cita prèvia.",
      "Podeu demanar cita per telèfon o al web.",
      "Bones festes!",
    ],
    demoSlips: [
      "Ha canviat l'inici del tancament: és el 24 de desembre, no el 23.",
      "Explica que és per obres, i gerència ha demanat que encara no es digui.",
      "S'ha deixat les urgències de facturació pel correu de guàrdia.",
    ],
  },
  {
    id: "w-consulta",
    isco: ["42", "41", "44"],
    family: "Atenció a la ciutadania",
    title: "Respondre una consulta per xat",
    goal: "Respondre aquesta consulta per xat amb la informació de la fitxa del tràmit.",
    audience: "La persona que pregunta",
    docTitle: "Consulta per xat i fitxa del tràmit",
    doc: [
      "Consulta: «Hola, vull demanar l'ajut per als llibres de text. Quins papers he de portar i fins quan tinc temps?»",
      "Fitxa interna · Ajut per a llibres de text, curs 2026-2027.",
      "Termini: del 2 al 20 de novembre de 2026. Ja està tancat.",
      "Documentació: document d'identitat de la persona sol·licitant, certificat d'empadronament i última declaració de la renda.",
      "Com es demana: en línia o a l'oficina, amb cita prèvia.",
      "Si el termini s'ha tancat: hi haurà una segona convocatòria al febrer. Les dates encara no s'han publicat.",
    ],
    kind: "text",
    audienceWords: ["persona", "ciutada", "ciutadana", "ciutadania", "familia", "usuari", "usuaria", "xat", "pregunta", "consulta"],
    hints: {
      context: "Explica la situació: «Respon una persona que pregunta per xat com es demana l'ajut per als llibres».",
      data: "Demana-li que faci servir només la fitxa, amb el termini tal com hi surt (ja s'ha tancat).",
      format: "Indica la forma: «un missatge curt de xat, amb la documentació en una llista».",
      limits: "Posa-hi límits: «No inventis dates de la convocatòria de febrer: digues que encara no s'han publicat».",
    },
    mustKeep: [
      { label: "que el termini es va tancar el 20 de novembre", any: ["20 de novembre", "20/11"] },
      { label: "la segona convocatòria del febrer", any: ["febrer"] },
      { label: "el certificat d'empadronament", any: ["empadronament"] },
    ],
    avoid: [{ label: "Pot ser que digui que encara hi és a temps, i el termini ja s'ha tancat.", any: ["encara hi ets a temps", "encara hi sou a temps", "encara esteu a temps", "encara ets a temps"] }],
    demo: [
      "Hola! Encara hi ets a temps: pots presentar la sol·licitud fins al 30 de novembre.",
      "Has de portar el document d'identitat, el certificat d'empadronament i l'última declaració de la renda.",
      "Si no hi arribes, la segona convocatòria obre l'1 de febrer.",
      "Ho pots demanar en línia o a l'oficina amb cita prèvia.",
    ],
    demoSlips: [
      "Diu que encara és a temps i s'inventa el 30 de novembre: el termini es va tancar el 20.",
      "S'inventa que la convocatòria de febrer obre l'1 de febrer: les dates encara no s'han publicat.",
    ],
  },
];

export const WORKSHOP_BY_ID: Record<string, WorkshopCase | undefined> = Object.fromEntries(WORKSHOP_CASES.map((c) => [c.id, c]));

// English cases (lib/workshop-en.ts): the same ids, ISCO prefixes and kinds, in the same order.
// The copilot reads the document from the case id and the request's language, never from the client.
const EN_CASES = WORKSHOP_CASES_EN;
{
  const diff = EN_CASES.map((e, i) => [e, WORKSHOP_CASES[i]] as const).filter(([e, c]) => !c || e.id !== c.id || e.kind !== c.kind || e.isco.join() !== c.isco.join());
  if (EN_CASES.length !== WORKSHOP_CASES.length || diff.length) throw new Error("lib/workshop-en.ts must have the same cases (id, isco, kind) in the same order as WORKSHOP_CASES");
}
const CASES: Record<Lang, WorkshopCase[]> = { ca: WORKSHOP_CASES, en: EN_CASES };
const BY_ID: Record<Lang, Record<string, WorkshopCase | undefined>> = {
  ca: WORKSHOP_BY_ID,
  en: Object.fromEntries(EN_CASES.map((c) => [c.id, c])),
};

/** A case in a language, by id. */
export const workshopCase = (id: string, lang: Lang) => BY_ID[lang][id];

/** Cases for an ISCO-08 code: the ones of its family first, then the rest. */
export function casesFor(isco: string | null | undefined, lang: Lang): WorkshopCase[] {
  const all = CASES[lang];
  if (!isco) return all;
  const fits = (c: WorkshopCase) => c.isco.length === 0 || c.isco.some((p) => isco.startsWith(p));
  return [...all.filter(fits), ...all.filter((c) => !fits(c))];
}

// ---------- deterministic checks ----------

const MONTHS: Record<Lang, string[]> = {
  ca: ["gener", "febrer", "marc", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
  en: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
};
const groups = (text: string) => (text.match(/\d+/g) ?? []).map((n) => n.replace(/^0+(?=\d)/, ""));

/**
 * Numbers in `text` that appear neither in the case document nor in the
 * instruction (list markers like "1." at the start of a line do not count).
 * Checked digit group by digit group, so "84,70" and "84.70" are the same, and a
 * month written as a word allows its number ("1 de desembre" ↔ "1/12", "1 December" ↔ "1/12").
 */
export function newFigures(c: WorkshopCase, instruction: string, text: string, lang: Lang): string[] {
  const source = `${c.docTitle}\n${c.doc.join("\n")}\n${instruction}`;
  const allowed = new Set(["0", ...groups(source)]);
  const f = fold(source);
  MONTHS[lang].forEach((m, i) => f.includes(m) && allowed.add(String(i + 1)));
  const body = text.replace(/^\s*\d{1,2}[.)]\s/gm, "");
  const out = new Set<string>();
  for (const token of body.match(/\d+(?:[.,/:-]\d+)*/g) ?? []) if (groups(token).some((g) => !allowed.has(g))) out.add(token);
  return [...out];
}

type FigureCheck = { missing: string[]; added: string[]; avoid: string[] };

/** What the automatic check (no AI) can say about a result: facts not found, new figures, things to look at. */
export function checkResult(c: WorkshopCase, instruction: string, result: string, lang: Lang): FigureCheck {
  const r = fold(result);
  return {
    missing: c.mustKeep.filter((k) => !k.any.some((a) => r.includes(fold(a)))).map((k) => k.label),
    added: newFigures(c, instruction, result, lang),
    avoid: (c.avoid ?? []).filter((k) => k.any.some((a) => r.includes(fold(a)))).map((k) => k.label),
  };
}

type CheckId = "context" | "data" | "format" | "limits" | "review";
type InstructionCheck = { id: CheckId; label: string; present: boolean; note: string };

const GENERIC_CONTEXT = /\b(per a (la|el|les|els|l'|tot|tota|una|un)|adrecad|dirigid|destinatari|ho rebra|ho llegira|l'enviare|la penjare|ho penjare|per enviar|per penjar|per respondre|per contestar|es per)/;
const DATA_REFERENCE =
  /\b(exact|tal com|tal qual|literal|mateixes? (dades|xifres|dates)|(nomes|unicament) (amb )?(les dades|la informacio|el que)|(fes servir|utilitza|usa|basa't en|a partir de|amb) (nomes |unicament )?(les dades|la informacio|el que (hi )?diu|les notes|la fitxa|el document|el correu|les factures))/;
const FORMAT =
  /\b(punts?|llista|taula|columnes?|files?|paraules|linies|frases?|paragrafs?|breu|curt|curta|maxim|com a molt|apartats?|vinyetes|titol|salutacio|estructura|format|ordena|ordenat|en \d+)\b/;
const LIMITS =
  /\b(no (inventis|afegeixis|prometis|calculis|canviis|posis|incloguis|diguis|facis|expliquis|mencionis|recalculis|modifiquis|ofereixis|treguis|parlis)|nomes|unicament|sense (inventar|afegir|prometre|calcular|canviar|dir|explicar|mencionar|esmentar|posar)|si (falta|no hi ha|no esta clar|no ho saps|no hi es|no surt)|deixa(-ho|-la|-les|-lo)? en blanc|\[\?\])/;

// The same four checks for instructions written in English (the text is folded: lower case, plain apostrophes).
const RULES: Record<Lang, { context: RegExp; data: RegExp; format: RegExp; limits: RegExp }> = {
  ca: { context: GENERIC_CONTEXT, data: DATA_REFERENCE, format: FORMAT, limits: LIMITS },
  en: {
    context:
      /\b(for (the|a|an|my|our|all|every|everyone|everybody)|addressed to|aimed at|recipients?|(will|who'll|to) (read|receive|get) (it|this)|to (send|post|put up|reply|respond|answer)|(it|this) is for|it's for|goes to)/,
    data: /\b(exact(ly)?|as (it|they) (is|are|appears?|stands?)|as written|word for word|verbatim|literal(ly)?|(the )?same (data|figures|dates|numbers|amounts)|(only|just) (use )?(the data|the information|the facts|what)|(use|using|based on|from|with) (only |just )?(the data|the information|what (it|the \w+) says|the notes|the sheet|the document|the email|the e-mail|the invoices|the form|the facts))/,
    format:
      /\b(bullets?|bullet points?|points?|list|table|columns?|rows?|words|lines|sentences?|paragraphs?|brief|short|max|maximum|at most|no more than|sections?|headings?|title|greeting|structure|format|order|ordered|in \d+)\b/,
    limits:
      /\b((do not|don't|dont|never) (invent|add|promise|calculate|change|put|include|say|make|explain|mention|recalculate|modify|offer|remove|talk|guess|use)|only|without (inventing|adding|promising|calculating|changing|saying|explaining|mentioning|making|guessing)|if (something|anything|a field|a figure|an invoice|it) is missing|if (there is|there's) no|if (it is|it's) not clear|if you (do not|don't) know|leave (it|them|that)? ?(blank|empty)|\[\?\])/,
  },
};

const NOTES = {
  ca: {
    context: "Hi és: el copilot sap què ha de fer i per a qui.",
    data: "Hi és: li has dit amb quines dades ha de treballar.",
    hidden: (n: number) => ` Abans d'enviar-la hem tapat ${n === 1 ? "una dada que semblava personal" : `${n} dades que semblaven personals`}: per a aquest encàrrec no calen.`,
    format: "Hi és: has dit quina forma ha de tenir el resultat.",
    limits: "Hi és: li has marcat què no ha de fer.",
    reviewed: "Això no va a la instrucció: ho fas tu, i ara mateix ho has fet amb la llista de revisió.",
    review: "Això no va a la instrucció: ho fas tu quan arriba el resultat.",
  },
  en: {
    context: "It's there: the copilot knows what to do and who it is for.",
    data: "It's there: you told it which data to work with.",
    hidden: (n: number) => ` Before sending it we covered ${n === 1 ? "something that looked like personal data" : `${n} things that looked like personal data`}: this task doesn't need them.`,
    format: "It's there: you said what form the result should take.",
    limits: "It's there: you told it what not to do.",
    reviewed: "This doesn't go in the instruction: it's your job, and you have just done it with the review checklist.",
    review: "This doesn't go in the instruction: it's your job when the result arrives.",
  },
} satisfies Record<Lang, unknown>;

/**
 * Qualitative feedback on the instruction against the checklist of
 * "Instruccions de vol" (PROMPT_CHECKLIST). It never adds up to a mark: each item
 * says "it's there" or gives an idea for this case.
 */
export function reviewInstruction(c: WorkshopCase, instruction: string, opts: { hidden?: number; reviewed?: boolean }, lang: Lang): InstructionCheck[] {
  const t = fold(instruction);
  const rules = RULES[lang];
  const notes = NOTES[lang];
  const checklist = promptChecklist(lang);
  const has = (words: string[]) => words.some((w) => new RegExp(String.raw`(^|[^\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(t));
  const mentionsFact = c.mustKeep.some((k) => k.any.some((a) => t.includes(fold(a))));
  const context = has(c.audienceWords) || rules.context.test(t);
  const data = mentionsFact || rules.data.test(t);
  const format = rules.format.test(t);
  const limits = rules.limits.test(t);
  const hidden = opts.hidden ?? 0;
  return [
    { id: "context", label: checklist[0], present: context, note: context ? notes.context : c.hints.context },
    { id: "data", label: checklist[1], present: data, note: (data ? notes.data : c.hints.data) + (hidden ? notes.hidden(hidden) : "") },
    { id: "format", label: checklist[2], present: format, note: format ? notes.format : c.hints.format },
    { id: "limits", label: checklist[3], present: limits, note: limits ? notes.limits : c.hints.limits },
    { id: "review", label: checklist[4], present: !!opts.reviewed, note: opts.reviewed ? notes.reviewed : notes.review },
  ];
}

// ---------- the person's review of the result ----------
export type ReviewAnswer = "si" | "no" | "nosap";
export const REVIEW_QUESTIONS: { id: "xifres" | "inventa" | "to" | "enviar"; q: string; options: { id: ReviewAnswer; label: string; why: string }[] }[] = [
  {
    id: "xifres",
    q: "Ha conservat les xifres, les dates i els imports del document?",
    options: [
      { id: "si", label: "Sí", why: "Bé que ho hagis mirat. Les xifres són el que més sovint canvia sense que es noti." },
      { id: "no", label: "No", why: "Ho has vist. Una IA escriu el text més probable, i una data o un import poden canviar pel camí." },
      { id: "nosap", label: "No ho sé", why: "Compara'l línia per línia amb el document: és exactament el que vol dir revisar." },
    ],
  },
  {
    id: "inventa",
    q: "Ha afegit alguna cosa que no era al document (una promesa, una data, un motiu)?",
    options: [
      { id: "si", label: "Sí", why: "Ho has vist. Les invencions semblen versemblants: per això cal algú que conegui el cas." },
      { id: "no", label: "No", why: "Si dubtes d'alguna frase, busca d'on surt al document. Si no hi és, sobra." },
      { id: "nosap", label: "No ho sé", why: "Busca cada afirmació al document: si no la trobes, l'ha posat el copilot." },
    ],
  },
  {
    id: "to",
    q: "El to és adequat per a qui ho rebrà?",
    options: [
      { id: "si", label: "Sí", why: "El to el decideixes tu, perquè coneixes la persona o l'equip que ho rebrà." },
      { id: "no", label: "No", why: "Pots demanar-li un to concret a la instrucció, o retocar-lo tu. Tu coneixes qui ho rebrà." },
      { id: "nosap", label: "No ho sé", why: "Llegeix-ho com si ho rebessis tu: et sonaria bé?" },
    ],
  },
  {
    id: "enviar",
    q: "L'enviaries tal com està?",
    options: [
      { id: "si", label: "Sí", why: "Si ho envies, ho signes tu. Fes-hi una última lectura amb el document al costat." },
      { id: "no", label: "No, abans ho canviaria", why: "És el més habitual: el copilot fa l'esborrany i tu el deixes a punt." },
      { id: "nosap", label: "No ho sé", why: "Si dubtes, no ho enviïs encara: torna a mirar el document o reescriu la instrucció." },
    ],
  },
];

const REVIEW_QUESTIONS_EN: typeof REVIEW_QUESTIONS = [
  {
    id: "xifres",
    q: "Has it kept the figures, dates and amounts from the document?",
    options: [
      { id: "si", label: "Yes", why: "Good that you checked. Figures are what most often change without anyone noticing." },
      { id: "no", label: "No", why: "You spotted it. An AI writes the most likely text, and a date or an amount can change along the way." },
      { id: "nosap", label: "I don't know", why: "Compare it line by line with the document: that is exactly what reviewing means." },
    ],
  },
  {
    id: "inventa",
    q: "Has it added anything that wasn't in the document (a promise, a date, a reason)?",
    options: [
      { id: "si", label: "Yes", why: "You spotted it. Made-up details sound plausible: that is why someone who knows the case is needed." },
      { id: "no", label: "No", why: "If you are unsure about a sentence, look for where it comes from in the document. If it isn't there, it shouldn't be in the text." },
      { id: "nosap", label: "I don't know", why: "Look for each statement in the document: if you can't find it, the copilot added it." },
    ],
  },
  {
    id: "to",
    q: "Is the tone right for whoever will receive it?",
    options: [
      { id: "si", label: "Yes", why: "You decide the tone, because you know the person or the team who will receive it." },
      { id: "no", label: "No", why: "You can ask for a specific tone in the instruction, or adjust it yourself. You know who will receive it." },
      { id: "nosap", label: "I don't know", why: "Read it as if you were receiving it: would it sound right to you?" },
    ],
  },
  {
    id: "enviar",
    q: "Would you send it as it is?",
    options: [
      { id: "si", label: "Yes", why: "If you send it, you are signing it. Read it one last time with the document next to it." },
      { id: "no", label: "No, I'd change it first", why: "That's the usual case: the copilot writes the draft and you get it ready." },
      { id: "nosap", label: "I don't know", why: "If in doubt, don't send it yet: look at the document again or rewrite the instruction." },
    ],
  },
];

export const reviewQuestions = (lang: Lang) => (lang === "en" ? REVIEW_QUESTIONS_EN : REVIEW_QUESTIONS);
