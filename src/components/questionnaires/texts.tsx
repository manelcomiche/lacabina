import { messages } from "@/lib/i18n";
import type { Settled } from "@/hooks/useLanding";

// The UI around the questionnaires. Their own texts (statements, questions, scales) are in
// lib/questionnaires.ts, word for word the paper version.
export const T = messages({
  ca: {
    notNow: "Ara no",
    // Comprovació final
    done: (title: string) => `${title}: feta.`,
    haveStamp: "Ja tens el segell d'Aterratge.",
    redo: "Torna-la a fer",
    quizThanks: "Ja ho tens. Recorda-ho quan facis servir qualsevol eina d'IA.",
    // Termòmetre
    optional: "Opcional i anònim.",
    thanks: "Gràcies.",
    askAgain: " T'ho tornarem a preguntar en aterrar.",
    // SUS
    susThanks: "Gràcies per la teva opinió.",
    send: (n: number) => `Envia (${n}/10)`,
    missing: (ns: number[]) => `Et falta respondre ${ns.length === 1 ? `la ${ns[0]}` : `les ${ns.slice(0, -1).join(", ")} i ${ns[ns.length - 1]}`}.`,
    // Aterratge
    number: ["", "Un", "Dos", "Tres"],
    minutes: (m: number) => (m <= 1 ? "un minut" : `uns ${m} minuts`),
    state: { pending: "pendent", answered: "fet", skipped: "omès" } as Record<"pending" | Settled, string>,
    inviteProgress: (done: number, total: number) => `Aterratge: ${done} de ${total} fets`,
    inviteTitle: "Abans de marxar, fes l'aterratge",
    fiveStatements: "Cinc afirmacions",
    shortQuestionnaires: (word: string) => `${word} qüestionaris curts`,
    optionalTime: (time: string) => `, opcionals: ${time}.`,
    inviteCounting: "Ens ajuden a saber si LaCabina s'entén i és fàcil de fer servir.",
    inviteNotCounting: "Per comprovar que t'emportes les idees clau.",
    continue: "Continua",
    doLanding: "Fes l'aterratge",
    stepOf: (n: number, total: number) => `Pas ${n} de ${total}`,
    kicker: "Aterratge · opcional",
    landingDone: "Aterratge fet. Gràcies!",
    oneCheck: "Una comprovació final abans de baixar",
    questionnairesBefore: (word: string) => `${word} qüestionaris curts abans de baixar`,
    whyDoneCounting: "Les teves respostes ens ajuden a saber si LaCabina s'entén i a millorar-la per a qui vingui després.",
    whyCounting: (link: React.ReactNode) => (
      <>
        LaCabina és un prototip públic. Les teves respostes ens diuen si s&apos;entén i si és fàcil de fer servir, i ajuden a millorar-la per a qui vingui després. Només
        comptem xifres anònimes, mai el teu text ni el teu nom ({link}).
      </>
    ),
    whatWeCount: "què comptem",
    whyNotCounting: "Cinc afirmacions per comprovar que t'emportes les idees clau. Ara no comptem el teu ús: les respostes es queden en aquesta pantalla.",
    anonymous: "Anònim",
    stopAnyTime: "Ho pots deixar quan vulguis",
    progress: "Progrés de l'aterratge",
  },
  en: {
    notNow: "Not now",
    done: (title: string) => `${title}: done.`,
    haveStamp: "You already have the Landing stamp.",
    redo: "Do it again",
    quizThanks: "That's it. Remember this whenever you use any AI tool.",
    optional: "Optional and anonymous.",
    thanks: "Thank you.",
    askAgain: " We will ask you again when you land.",
    susThanks: "Thank you for your feedback.",
    send: (n: number) => `Send (${n}/10)`,
    missing: (ns: number[]) =>
      `You still need to answer ${ns.length === 1 ? `number ${ns[0]}` : `numbers ${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`}.`,
    number: ["", "One", "Two", "Three"],
    minutes: (m: number) => (m <= 1 ? "one minute" : `about ${m} minutes`),
    state: { pending: "to do", answered: "done", skipped: "skipped" },
    inviteProgress: (done: number, total: number) => `Landing: ${done} of ${total} done`,
    inviteTitle: "Before you go, do the landing",
    fiveStatements: "Five statements",
    shortQuestionnaires: (word: string) => `${word} short questionnaires`,
    optionalTime: (time: string) => `, optional: ${time}.`,
    inviteCounting: "They help us find out whether LaCabina is clear and easy to use.",
    inviteNotCounting: "To check that you are taking away the key ideas.",
    continue: "Continue",
    doLanding: "Do the landing",
    stepOf: (n: number, total: number) => `Step ${n} of ${total}`,
    kicker: "Landing · optional",
    landingDone: "Landing done. Thank you!",
    oneCheck: "A final check before you get off",
    questionnairesBefore: (word: string) => `${word} short questionnaires before you get off`,
    whyDoneCounting: "Your answers help us find out whether LaCabina is clear, and improve it for the people who come after you.",
    whyCounting: (link: React.ReactNode) => (
      <>
        LaCabina is a public prototype. Your answers tell us whether it is clear and easy to use, and help improve it for the people who come after you. We only count
        anonymous figures, never your text or your name ({link}).
      </>
    ),
    whatWeCount: "what we count",
    whyNotCounting: "Five statements to check that you are taking away the key ideas. We are not counting your use right now: the answers stay on this screen.",
    anonymous: "Anonymous",
    stopAnyTime: "You can stop whenever you like",
    progress: "Landing progress",
  },
});
