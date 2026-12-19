// Texts of the three questionnaires. The paper version prepared for the in-person test sessions
// (fase3/sessions/retirats/06-questionaris-participants.md; the sessions were dropped on 01/12/2026)
// is still the reference text and scoring rule: change them in both places or neither.
// The English versions are at the end of the file.

import type { Lang } from "./i18n";

export type QuizAnswer = "cert" | "fals" | "nosap";

const FINAL_CHECK = {
  title: "Comprovació final",
  intro: "Cinc afirmacions sobre LaCabina. Per a cadascuna, digues si és certa o falsa. No hi ha nota.",
  options: [
    { id: "cert", label: "Cert" },
    { id: "fals", label: "Fals" },
    { id: "nosap", label: "No ho sé" },
  ] as { id: QuizAnswer; label: string }[],
  items: [
    {
      text: "Les xifres de la cabina diuen si la meva feina desapareixerà.",
      answer: "fals",
      why: "Són estimacions públiques sobre tasques, no prediccions sobre tu ni sobre el teu lloc de feina.",
    },
    {
      text: "LaCabina decideix per mi quines tasques faig i quines competències tinc.",
      answer: "fals",
      why: "El copilot proposa; tu corregeixes, confirmes o descartes.",
    },
    {
      text: "Les xifres d'exposició les calcula el copilot d'IA.",
      answer: "fals",
      why: "Surten de fonts públiques (OIT, Eloundou et al., ESCO), amb la font i la data a la vista.",
    },
    {
      text: "El copilot es pot equivocar i he de revisar el que proposa.",
      answer: "cert",
      why: "Per això ho has practicat al simulador.",
    },
    {
      text: "LaCabina envia els meus resultats a la meva empresa o al servei d'ocupació.",
      answer: "fals",
      why: "Tot es queda al teu dispositiu; només en surt el que tu decideixes exportar o ensenyar.",
    },
  ] as { text: string; answer: Exclude<QuizAnswer, "nosap">; why: string }[],
};

const SUS = {
  title: "Què t'ha semblat l'eina?",
  intro: "Deu frases, opcionals. Marca fins a quin punt hi estàs d'acord.",
  scale: { min: "Totalment en desacord", max: "Totalment d'acord" },
  items: [
    "Crec que m'agradaria fer servir aquesta eina sovint.",
    "He trobat l'eina innecessàriament complicada.",
    "He trobat l'eina fàcil de fer servir.",
    "Crec que necessitaria l'ajuda d'una persona tècnica per poder fer-la servir.",
    "He trobat que les diverses funcions de l'eina estan ben integrades.",
    "He trobat massa incoherències en l'eina.",
    "Crec que la majoria de la gent aprendria a fer servir aquesta eina molt de pressa.",
    "He trobat l'eina molt incòmoda de fer servir.",
    "M'he sentit amb molta confiança fent servir l'eina.",
    "He hagut d'aprendre moltes coses abans de poder fer servir l'eina.",
  ],
};

/** Standard SUS score (0–100) from ten answers on a 1–5 scale. */
export function susScore(answers: number[]): number {
  // Odd items (1st, 3rd…) are positive: answer − 1. Even items are negative: 5 − answer.
  const sum = answers.reduce((s, a, i) => s + (i % 2 === 0 ? a - 1 : 5 - a), 0);
  return sum * 2.5;
}

const THERMOMETER = {
  question: "Quan penses en la IA i la teva feina, com et sents ara mateix?",
  options: [
    { value: 1, label: "Em preocupa molt" },
    { value: 2, label: "Em preocupa una mica" },
    { value: 3, label: "Ni una cosa ni l'altra" },
    { value: 4, label: "Ho veig amb certa confiança" },
    { value: 5, label: "Ho veig amb molta confiança" },
  ],
};

// ---------- English ----------
// Only the texts change: ids, answers, values and their order come from the Catalan objects
// above, so the metrics are the same in both languages.

const FINAL_CHECK_EN_TEXT = {
  title: "Final check",
  intro: "Five statements about LaCabina. For each one, say whether it is true or false. There is no mark.",
  options: { cert: "True", fals: "False", nosap: "I don't know" } as Record<QuizAnswer, string>,
  items: [
    {
      text: "The figures in the cockpit tell me whether my job will disappear.",
      why: "They are public estimates about tasks, not predictions about you or your job.",
    },
    {
      text: "LaCabina decides for me which tasks I do and which skills I have.",
      why: "The copilot suggests; you correct, confirm or discard.",
    },
    {
      text: "The exposure figures are calculated by the AI copilot.",
      why: "They come from public sources (ILO, Eloundou et al., ESCO), with the source and date in plain view.",
    },
    {
      text: "The copilot can make mistakes and I have to check what it suggests.",
      why: "That is why you practised it in the simulator.",
    },
    {
      text: "LaCabina sends my results to my employer or to the employment service.",
      why: "Everything stays on your device; only what you decide to export or show leaves it.",
    },
  ],
};

const FINAL_CHECK_EN: typeof FINAL_CHECK = {
  title: FINAL_CHECK_EN_TEXT.title,
  intro: FINAL_CHECK_EN_TEXT.intro,
  options: FINAL_CHECK.options.map((o) => ({ ...o, label: FINAL_CHECK_EN_TEXT.options[o.id] })),
  items: FINAL_CHECK.items.map((item, i) => ({ ...item, ...FINAL_CHECK_EN_TEXT.items[i] })),
};

// The System Usability Scale in John Brooke's original English wording (1986/1996), with
// "system" changed to "tool" only because the Catalan version says "eina" (tool).
const SUS_EN: typeof SUS = {
  title: "What did you think of the tool?",
  intro: "Ten statements, all optional. Mark how much you agree with each one.",
  scale: { min: "Strongly disagree", max: "Strongly agree" },
  items: [
    "I think that I would like to use this tool frequently.",
    "I found the tool unnecessarily complex.",
    "I thought the tool was easy to use.",
    "I think that I would need the support of a technical person to be able to use this tool.",
    "I found the various functions in this tool were well integrated.",
    "I thought there was too much inconsistency in this tool.",
    "I would imagine that most people would learn to use this tool very quickly.",
    "I found the tool very cumbersome to use.",
    "I felt very confident using the tool.",
    "I needed to learn a lot of things before I could get going with this tool.",
  ],
};

const THERMOMETER_EN_LABELS = [
  "It worries me a lot",
  "It worries me a little",
  "Neither one thing nor the other",
  "I feel fairly confident about it",
  "I feel very confident about it",
];

const THERMOMETER_EN: typeof THERMOMETER = {
  question: "When you think about AI and your job, how do you feel right now?",
  options: THERMOMETER.options.map((o, i) => ({ ...o, label: THERMOMETER_EN_LABELS[i] })),
};

/** The questionnaires in a language (same ids, answers and values in both). */
export const finalCheck = (lang: Lang) => (lang === "en" ? FINAL_CHECK_EN : FINAL_CHECK);
export const sus = (lang: Lang) => (lang === "en" ? SUS_EN : SUS);
export const thermometer = (lang: Lang) => (lang === "en" ? THERMOMETER_EN : THERMOMETER);
