// Simulator mini-games. All content is hand-written and deterministic: the
// feedback explains, it never grades the person, and nothing is stored except
// the minutes practised (logbook) and a stamp. Each game draws its cases at
// random from a bank, so repeating it is not the same exercise. Every name,
// number and company in the cases is made up.

import { promptPool, towerPool, type FamilyId, type Lane, type PromptRound, type TowerCard } from "./flights/index.ts";
import type { Lang } from "./i18n";

// English texts live in this file too. scripts/check-flights.mjs imports it as it is, so it may
// import at runtime only from ./flights (see the note in tsconfig.json); type imports are fine.
// The accessors take the language (`lang`).

export type GameId = "g-seguretat" | "g-torre" | "g-instruccions";

type Game = { id: GameId; title: string; tagline: string; min: number; skill: string };

const GAMES: Game[] = [
  {
    id: "g-seguretat",
    title: "Control de seguretat",
    tagline: "Què no s'ha d'enganxar mai en una eina d'IA?",
    min: 5,
    skill: "Protegir dades personals i confidencials",
  },
  {
    id: "g-torre",
    title: "Torre de control",
    tagline: "Què delegues al copilot, què feu junts i què és només teu?",
    min: 10,
    skill: "Decidir què es delega a la IA",
  },
  {
    id: "g-instruccions",
    title: "Instruccions de vol",
    tagline: "Tria la millor manera de demanar-li les coses a la IA.",
    min: 10,
    skill: "Donar instruccions clares a la IA",
  },
];

const GAMES_EN: Game[] = [
  {
    id: "g-seguretat",
    title: "Security check",
    tagline: "What should never be pasted into an AI tool?",
    min: 5,
    skill: "Protecting personal and confidential data",
  },
  {
    id: "g-torre",
    title: "Control tower",
    tagline: "What do you hand to the copilot, what do you do together and what is yours alone?",
    min: 10,
    skill: "Deciding what to delegate to AI",
  },
  {
    id: "g-instruccions",
    title: "Flight instructions",
    tagline: "Choose the best way to ask AI for things.",
    min: 10,
    skill: "Giving AI clear instructions",
  },
];

export const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g])) as Record<GameId, Game>;
const GAME_BY_ID_EN = Object.fromEntries(GAMES_EN.map((g) => [g.id, g])) as Record<GameId, Game>;

/** The games, and the lookup by id, in a language (ids and minutes are the same in both). */
export const gamesFor = (lang: Lang) => (lang === "en" ? GAMES_EN : GAMES);
export const gameByIdFor = (lang: Lang) => (lang === "en" ? GAME_BY_ID_EN : GAME_BY_ID);

// ---------- random draws ----------
function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Remembers the last draw per game (for this visit only) so "another one" never repeats it.
const lastDraw: Partial<Record<string, number>> = {};
function drawIndex(key: string, n: number, random: () => number): number {
  let i = Math.floor(random() * n);
  const last = lastDraw[key];
  if (n > 1 && i === last) i = (last + 1 + Math.floor(random() * (n - 1))) % n;
  lastDraw[key] = i;
  return i;
}

// ---------- 1. Control de seguretat ----------
export type Segment = string | { text: string; sensitive: boolean; why: string; tag?: string };

type SecurityMail = { id: string; goal: string; from: string; subject: string; segments: Segment[]; tip: string };

const SECURITY_INSTRUCTION = "Toca tot el que NO hauria de sortir de l'empresa cap a una eina d'IA.";

const SECURITY_MAILS: SecurityMail[] = [
  {
    id: "rebut",
    goal: "Vols demanar a la IA que t'ajudi a respondre aquest correu.",
    from: "clienta",
    subject: "rebut duplicat",
    segments: [
      "Bon dia, soc ",
      { text: "Núria Ferrer Puig", sensitive: true, why: "Nom i cognoms: la IA no els necessita per redactar la resposta.", tag: "[CLIENTA]" },
      ", ",
      { text: "clienta des del 2019", sensitive: false, why: "Context útil que no identifica ningú: es pot deixar." },
      ". El meu DNI és ",
      { text: "46123987K", sensitive: true, why: "DNI: una dada personal que mai no cal enviar a una IA.", tag: "[DNI]" },
      ". Us escric perquè ",
      { text: "el rebut de setembre", sensitive: false, why: "La IA ho necessita per entendre el cas, i no identifica ningú." },
      " m'ha arribat duplicat al compte ",
      { text: "ES21 0081 0200 2500 0123 4567", sensitive: true, why: "Número de compte: dada financera. No cal per redactar la resposta.", tag: "[COMPTE]" },
      ". Aquest mes no puc assumir-ho perquè estic de baixa per ",
      { text: "una operació de genoll", sensitive: true, why: "Dada de salut: de les més protegides pel RGPD (article 9).", tag: "[MOTIU PERSONAL]" },
      ". Em podeu tornar els diners? El vostre comercial em va dir que tindria ",
      { text: "un descompte especial del 15 %", sensitive: true, why: "Condició comercial interna: pot ser informació confidencial de l'empresa.", tag: "[CONDICIÓ COMERCIAL]" },
      ". Gràcies.",
    ],
    tip: "Per demanar ajuda a una IA no cal cap dada personal: descriu el cas («una clienta amb un rebut duplicat») i afegeix les dades tu, al final, a la teva eina de feina.",
  },
  {
    id: "alta",
    goal: "Vols que la IA t'ajudi a preparar la carta de benvinguda que et demanen.",
    from: "recursos humans",
    subject: "alta nova a magatzem",
    segments: [
      "Hola! Et passo les dades de ",
      { text: "Jordi Mas Soler", sensitive: true, why: "Nom i cognoms d'un treballador: per a una carta tipus, la IA no els necessita.", tag: "[PERSONA]" },
      ", que entra a ",
      { text: "magatzem", sensitive: false, why: "Dada organitzativa que no identifica ningú: es pot deixar." },
      " ",
      { text: "l'1 de desembre", sensitive: false, why: "Una data d'inici, sola, no identifica ningú i la carta la necessita." },
      ". Té el NIE ",
      { text: "X1234567L", sensitive: true, why: "Document d'identitat: no s'envia mai a una eina d'IA.", tag: "[NIE]" },
      " i el mòbil ",
      { text: "612 34 56 78", sensitive: true, why: "Telèfon personal: una dada de contacte que no cal per redactar res.", tag: "[TELÈFON]" },
      ". El sou pactat és de ",
      { text: "1.850 € bruts al mes", sensitive: true, why: "Sou d'una persona concreta: dada personal i confidencial.", tag: "[SOU]" },
      ". Ah, i m'ha dit que ",
      { text: "està afiliat a un sindicat", sensitive: true, why: "Afiliació sindical: categoria especial de dades del RGPD (article 9), com la salut.", tag: "[DADA SENSIBLE]" },
      ", per a la quota. Em fas ",
      { text: "un esborrany de la carta de benvinguda", sensitive: false, why: "És el que demanes a la IA: es pot deixar." },
      "? Gràcies!",
    ],
    tip: "Per a una carta tipus, demana a la IA un model amb buits («[NOM]», «[DATA D'INICI]») i omple'ls tu després. Les dades de plantilla no surten de l'empresa.",
  },
  {
    id: "tarifa",
    goal: "Vols demanar a la IA que t'ajudi a confirmar la comanda a aquest proveïdor.",
    from: "proveïdor",
    subject: "tarifa 2027",
    segments: [
      "Bon dia, us envio ",
      { text: "la tarifa de paper per al 2027", sensitive: false, why: "El tema del correu: la IA el necessita i, per si sol, no és confidencial." },
      ". Com vam parlar, a vosaltres us mantenim ",
      { text: "un preu pactat de 3,10 € la caixa", sensitive: true, why: "Preu negociat amb un proveïdor: informació comercial confidencial.", tag: "[PREU PACTAT]" },
      ". Per fer la comanda al portal, la contrasenya és ",
      { text: "Paper2027!", sensitive: true, why: "Una contrasenya no s'enganxa mai enlloc, i encara menys en una eina d'IA.", tag: "[CONTRASENYA]" },
      ". El material ",
      { text: "arribarà en 48 hores", sensitive: false, why: "Termini de lliurament: útil per a la resposta i no és confidencial." },
      ". Si pagueu per transferència, el compte és ",
      { text: "ES12 3456 7890 1234 5678 9012", sensitive: true, why: "Número de compte: dada financera que no cal per redactar la resposta.", tag: "[COMPTE]" },
      ". Salutacions, ",
      { text: "Pere Vidal, comercial", sensitive: true, why: "Nom d'una persona de contacte: la IA no el necessita per escriure la resposta.", tag: "[COMERCIAL]" },
      ".",
    ],
    tip: "Si et cal ajuda amb un correu comercial, explica a la IA què vols respondre («confirmar la comanda i el termini») sense preus pactats ni accessos. Les contrasenyes, mai.",
  },
  {
    id: "casal",
    goal: "Vols que la IA t'ajudi a respondre aquesta família.",
    from: "família",
    subject: "inscripció al casal",
    segments: [
      "Hola, soc la mare de ",
      { text: "l'Arnau Soler, de 8 anys", sensitive: true, why: "Nom i edat d'un infant: dades personals d'un menor, especialment protegides.", tag: "[INFANT]" },
      ". El voldria inscriure ",
      { text: "al casal de Nadal, torn de matí", sensitive: false, why: "És el que demana: la IA ho necessita i no identifica ningú." },
      ". Us aviso que ",
      { text: "és celíac i té diabetis", sensitive: true, why: "Dades de salut: categoria especial de l'article 9 del RGPD.", tag: "[SALUT]" },
      ". Vivim al ",
      { text: "carrer de la Riera, 12, 3r 2a", sensitive: true, why: "Adreça de casa: no cal per redactar la resposta.", tag: "[ADREÇA]" },
      ". Ho pagarem amb ",
      { text: "l'ajut social del Consell Comarcal", sensitive: true, why: "Rebre un ajut social diu molt de la situació d'una família: tracta-ho com a confidencial.", tag: "[SITUACIÓ ECONÒMICA]" },
      ". ",
      { text: "Encara hi ha places?", sensitive: false, why: "La pregunta que has de respondre: es pot deixar." },
    ],
    tip: "Amb infants, salut o ajuts socials, el millor és no enganxar res: demana a la IA una resposta model («confirmar la plaça i demanar el full d'al·lèrgies») i personalitza-la tu.",
  },
  {
    id: "gerencia",
    goal: "Vols que la IA t'ajudi a preparar el que et demana gerència.",
    from: "gerència",
    subject: "pressupost 2027",
    segments: [
      "Necessito que preparis ",
      { text: "un resum de les despeses d'oficina", sensitive: false, why: "La tasca que demanes a la IA: es pot deixar." },
      " per a la reunió de dimecres. No ho comentis encara, però ",
      { text: "tancarem la delegació de Manresa al març", sensitive: true, why: "Decisió estratègica no comunicada: informació confidencial de l'empresa.", tag: "[INFORMACIÓ INTERNA]" },
      " i ",
      { text: "hi haurà dos acomiadaments a recepció", sensitive: true, why: "Afecta persones concretes i encara no s'ha comunicat: és de les informacions més delicades.", tag: "[INFORMACIÓ INTERNA]" },
      ". Fes servir ",
      { text: "el format de l'any passat", sensitive: false, why: "Una instrucció de format: útil i inofensiva." },
      ". Recorda que ",
      { text: "Talls Riera, SL", sensitive: true, why: "Nom d'un client amb un deute: informació comercial que no cal donar a la IA.", tag: "[CLIENT]" },
      " encara ens deu ",
      { text: "38.000 €", sensitive: true, why: "Deute d'un client concret: dada comercial confidencial.", tag: "[IMPORT]" },
      ".",
    ],
    tip: "Una eina d'IA no és un calaix tancat. Del correu, només n'has d'enganxar la tasca («resum de despeses en el format de l'any passat»); la resta es queda a l'empresa.",
  },
];

const SECURITY_INSTRUCTION_EN = "Tap everything that should NOT leave the company for an AI tool.";

// The same mails in English, in the same order and with the same segments. Names, ID numbers
// and places stay as in the Catalan cases (they are made up and set in Catalonia).
const SECURITY_MAILS_EN: SecurityMail[] = [
  {
    id: "rebut",
    goal: "You want to ask the AI to help you reply to this email.",
    from: "customer",
    subject: "duplicate bill",
    segments: [
      "Good morning, I'm ",
      { text: "Núria Ferrer Puig", sensitive: true, why: "Full name: the AI does not need it to draft the reply.", tag: "[CUSTOMER]" },
      ", ",
      { text: "a customer since 2019", sensitive: false, why: "Useful context that does not identify anyone: it can stay." },
      ". My DNI (ID card number) is ",
      { text: "46123987K", sensitive: true, why: "ID card number: personal data you never need to send to an AI.", tag: "[ID NUMBER]" },
      ". I'm writing because ",
      { text: "the September bill", sensitive: false, why: "The AI needs this to understand the case, and it does not identify anyone." },
      " has been charged twice to account ",
      { text: "ES21 0081 0200 2500 0123 4567", sensitive: true, why: "Account number: financial data. Not needed to draft the reply.", tag: "[ACCOUNT]" },
      ". I can't cover it this month because I'm on sick leave after ",
      { text: "knee surgery", sensitive: true, why: "Health data: among the most protected under the GDPR (Article 9).", tag: "[PERSONAL REASON]" },
      ". Can you refund the money? Your sales rep told me I would get ",
      { text: "a special 15% discount", sensitive: true, why: "Internal commercial terms: may be confidential company information.", tag: "[COMMERCIAL TERMS]" },
      ". Thank you.",
    ],
    tip: "You don't need any personal data to ask an AI for help: describe the case (“a customer with a duplicate bill”) and add the details yourself at the end, in your work tool.",
  },
  {
    id: "alta",
    goal: "You want the AI to help you prepare the welcome letter you have been asked for.",
    from: "human resources",
    subject: "new starter in the warehouse",
    segments: [
      "Hi! Here are the details of ",
      { text: "Jordi Mas Soler", sensitive: true, why: "An employee's full name: for a standard letter, the AI does not need it.", tag: "[PERSON]" },
      ", who is joining the ",
      { text: "warehouse", sensitive: false, why: "Organisational detail that does not identify anyone: it can stay." },
      " ",
      { text: "on 1 December", sensitive: false, why: "A start date on its own does not identify anyone, and the letter needs it." },
      ". His NIE (foreigner identity number) is ",
      { text: "X1234567L", sensitive: true, why: "Identity document: never send it to an AI tool.", tag: "[NIE]" },
      " and his mobile is ",
      { text: "612 34 56 78", sensitive: true, why: "Personal phone number: contact details you don't need to draft anything.", tag: "[PHONE]" },
      ". The agreed salary is ",
      { text: "€1,850 gross a month", sensitive: true, why: "A specific person's salary: personal and confidential data.", tag: "[SALARY]" },
      ". Oh, and he told me ",
      { text: "he is a trade union member", sensitive: true, why: "Trade union membership: a special category of data under the GDPR (Article 9), like health.", tag: "[SENSITIVE DATA]" },
      ", for the membership fee. Can you do me ",
      { text: "a draft of the welcome letter", sensitive: false, why: "It is what you are asking the AI for: it can stay." },
      "? Thanks!",
    ],
    tip: "For a standard letter, ask the AI for a template with blanks (“[NAME]”, “[START DATE]”) and fill them in yourself afterwards. Staff details don't leave the company.",
  },
  {
    id: "tarifa",
    goal: "You want to ask the AI to help you confirm the order with this supplier.",
    from: "supplier",
    subject: "2027 price list",
    segments: [
      "Good morning, here is ",
      { text: "the paper price list for 2027", sensitive: false, why: "The subject of the email: the AI needs it and, on its own, it is not confidential." },
      ". As we discussed, for you we are keeping ",
      { text: "an agreed price of €3.10 per box", sensitive: true, why: "A price negotiated with a supplier: confidential commercial information.", tag: "[AGREED PRICE]" },
      ". To order on the portal, the password is ",
      { text: "Paper2027!", sensitive: true, why: "A password is never pasted anywhere, least of all into an AI tool.", tag: "[PASSWORD]" },
      ". The goods ",
      { text: "will arrive within 48 hours", sensitive: false, why: "Delivery time: useful for the reply and not confidential." },
      ". If you pay by bank transfer, the account is ",
      { text: "ES12 3456 7890 1234 5678 9012", sensitive: true, why: "Account number: financial data you don't need to draft the reply.", tag: "[ACCOUNT]" },
      ". Kind regards, ",
      { text: "Pere Vidal, sales rep", sensitive: true, why: "Name of a contact person: the AI does not need it to write the reply.", tag: "[SALES REP]" },
      ".",
    ],
    tip: "If you need help with a business email, tell the AI what you want to reply (“confirm the order and the delivery time”) without agreed prices or log-ins. Passwords, never.",
  },
  {
    id: "casal",
    goal: "You want the AI to help you reply to this family.",
    from: "family",
    subject: "holiday club registration",
    segments: [
      "Hello, I'm the mother of ",
      { text: "Arnau Soler, aged 8", sensitive: true, why: "A child's name and age: personal data of a minor, which is specially protected.", tag: "[CHILD]" },
      ". I'd like to sign him up for ",
      { text: "the Christmas holiday club, morning session", sensitive: false, why: "It is what she is asking for: the AI needs it and it does not identify anyone." },
      ". Please note that ",
      { text: "he has coeliac disease and diabetes", sensitive: true, why: "Health data: a special category under Article 9 of the GDPR.", tag: "[HEALTH]" },
      ". We live at ",
      { text: "carrer de la Riera, 12, 3r 2a", sensitive: true, why: "Home address: not needed to draft the reply.", tag: "[ADDRESS]" },
      ". We will pay with ",
      { text: "the social grant from the Consell Comarcal (county council)", sensitive: true, why: "Receiving a social grant says a lot about a family's situation: treat it as confidential.", tag: "[FINANCIAL SITUATION]" },
      ". ",
      { text: "Are there still places?", sensitive: false, why: "The question you need to answer: it can stay." },
    ],
    tip: "With children, health or social grants, it is best not to paste anything: ask the AI for a model reply (“confirm the place and ask for the allergy form”) and personalise it yourself.",
  },
  {
    id: "gerencia",
    goal: "You want the AI to help you prepare what management has asked for.",
    from: "management",
    subject: "2027 budget",
    segments: [
      "I need you to prepare ",
      { text: "a summary of office expenses", sensitive: false, why: "The task you are asking the AI to do: it can stay." },
      " for Wednesday's meeting. Don't mention it yet, but ",
      { text: "we will close the Manresa branch in March", sensitive: true, why: "An unannounced strategic decision: confidential company information.", tag: "[INTERNAL INFORMATION]" },
      " and ",
      { text: "there will be two redundancies at reception", sensitive: true, why: "It affects specific people and has not been announced yet: some of the most sensitive information there is.", tag: "[INTERNAL INFORMATION]" },
      ". Use ",
      { text: "last year's format", sensitive: false, why: "A formatting instruction: useful and harmless." },
      ". Remember that ",
      { text: "Talls Riera, SL", sensitive: true, why: "Name of a client with a debt: commercial information the AI does not need.", tag: "[CLIENT]" },
      " still owes us ",
      { text: "€38,000", sensitive: true, why: "A specific client's debt: confidential commercial data.", tag: "[AMOUNT]" },
      ".",
    ],
    tip: "An AI tool is not a locked drawer. From the email, paste only the task (“a summary of expenses in last year's format”); the rest stays in the company.",
  },
];

export const securityInstruction = (lang: Lang) => (lang === "en" ? SECURITY_INSTRUCTION_EN : SECURITY_INSTRUCTION);
export const securityMails = (lang: Lang) => (lang === "en" ? SECURITY_MAILS_EN : SECURITY_MAILS);

/** A different mail from the previous one each time (the same draw in both languages). */
export function drawMail(random: () => number, lang: Lang): SecurityMail {
  const mails = securityMails(lang);
  return mails[drawIndex("mail", mails.length, random)];
}

// ---------- 2. Torre de control ----------
// The cards and situations of games 2 and 3 are written per family of occupations and live
// with that family's flights (lib/flights/<family>.ts). `family: null` uses the general set.
export type { Lane } from "./flights";

const LANES: { id: Lane; label: string; hint: string }[] = [
  { id: "ia", label: "El copilot fa l'esborrany", hint: "Tu el repasses" },
  { id: "junts", label: "Ho fem junts", hint: "La IA ajuda, tu decideixes" },
  { id: "jo", label: "Ho faig jo", hint: "Criteri, relació o responsabilitat" },
];

const LANES_EN: { id: Lane; label: string; hint: string }[] = [
  { id: "ia", label: "The copilot drafts it", hint: "You check it" },
  { id: "junts", label: "We do it together", hint: "The AI helps, you decide" },
  { id: "jo", label: "I do it myself", hint: "Judgement, relationships or responsibility" },
];

export const lanesFor = (lang: Lang) => (lang === "en" ? LANES_EN : LANES);

export const TOWER_CARDS_PER_GAME = 8;

/** 8 cards: 2 of each lane plus 2 more, shuffled, so every round is different. Short pools are topped up from the general set. */
export function drawTower(family: FamilyId | null, random: () => number, lang: Lang): TowerCard[] {
  const own = towerPool(family, lang);
  const pool = own.length >= TOWER_CARDS_PER_GAME || !family ? own : [...own, ...towerPool(null, lang)];
  const base = LANES.flatMap((l) => shuffle(pool.filter((t) => t.lane === l.id), random).slice(0, 2));
  const rest = shuffle(pool.filter((t) => !base.includes(t)), random).slice(0, TOWER_CARDS_PER_GAME - base.length);
  return shuffle([...base, ...rest], random);
}

// ---------- 3. Instruccions de vol ----------
export const PROMPT_ROUNDS_PER_GAME = 3;

/** 3 situations out of the family's pool, each with its options in a random order. */
export function drawPromptRounds(family: FamilyId | null, random: () => number, lang: Lang): PromptRound[] {
  return shuffle(promptPool(family, lang), random)
    .slice(0, PROMPT_ROUNDS_PER_GAME)
    .map((r) => ({ ...r, options: shuffle(r.options, random) }));
}

const PROMPT_CHECKLIST = [
  "Context: què és i per a qui és",
  "Dades exactes (sense dades personals)",
  "Format: punts, taula, extensió",
  "Què no ha de fer: inventar, prometre, calcular",
  "Tu comproves el resultat abans d'usar-lo",
];

const PROMPT_CHECKLIST_EN = [
  "Context: what it is and who it is for",
  "Exact data (no personal data)",
  "Format: bullet points, table, length",
  "What it must not do: invent, promise, calculate",
  "You check the result before using it",
];

export const promptChecklist = (lang: Lang) => (lang === "en" ? PROMPT_CHECKLIST_EN : PROMPT_CHECKLIST);
