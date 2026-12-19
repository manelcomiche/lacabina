import { messages } from "@/lib/i18n";

// The UI around the games. The cases themselves (emails, tasks, situations) are in lib/games.ts.
export const T = messages({
  ca: {
    done: "Fet: anota-ho al quadern",
    // Control de seguretat
    beforeCopy: "Abans de copiar-lo, passa'l pel control de seguretat.",
    mailFrom: (from: string) => `Correu de: ${from}`,
    from: "De:",
    subject: "Assumpte:",
    check: (n: number) => `Passa el control (${n} marcades)`,
    spotted: "Ben vist. ",
    missed: "Se t'ha escapat. ",
    canStay: "Aquesta sí que es pot deixar. ",
    safeVersion: "Versió segura per enganxar a la IA",
    anotherMail: "Un altre correu",
    // Torre de control
    planReady: "Pla de vol enllestit",
    noSingleAnswer: "No hi ha una única resposta bona: depèn de la teva feina i de la teva empresa.",
    towerDiffers: "Aquí la torre ho veia d'una altra manera:",
    towerSame: "Has repartit les tasques igual que la torre.",
    yoursVsTower: (mine: string, tower: string) => `tu: «${mine}»; la torre: «${tower}».`,
    rule: (b: (s: string) => React.ReactNode) => (
      <>
        Una bona regla: delega el que és {b("mecànic i fàcil de comprovar")}; fes amb la IA el que necessita {b("dades exactes i el teu to")}; queda&apos;t el que implica{" "}
        {b("relació, decisió o responsabilitat")}.
      </>
    ),
    otherTasks: "Altres tasques",
    taskOf: (i: number, n: number) => `Tasca ${i} de ${n}`,
    tower: "Torre",
    agree: "Coincidim.",
    towerOther: "La torre ho veu d'una altra manera.",
    nextTask: "Següent tasca",
    seeSummary: "Mira el resum",
    // Instruccions de vol
    yourCard: "La teva targeta d'instruccions",
    useCard: "Fes-la servir cada vegada que demanis alguna cosa a una IA.",
    copied: "Copiada",
    copiedSr: "Targeta copiada al porta-retalls",
    copyFailed: "No s'ha pogut copiar",
    copyFailedSr: "No s'ha pogut copiar la targeta: selecciona-la i copia-la tu.",
    copyCard: "Copia la targeta",
    otherSituations: "Altres situacions",
    situationOf: (i: number, n: number) => `Situació ${i} de ${n}`,
    whichPrompt: "Quina instrucció li donaries a la IA?",
    quote: "«",
    nextSituation: "Següent situació",
    seeCard: "Mira la teva targeta",
  },
  en: {
    done: "Done: log it in the logbook",
    beforeCopy: "Before copying it, put it through the security check.",
    mailFrom: (from: string) => `Email from: ${from}`,
    from: "From:",
    subject: "Subject:",
    check: (n: number) => `Go through security (${n} marked)`,
    spotted: "Well spotted. ",
    missed: "You missed this one. ",
    canStay: "This one can stay. ",
    safeVersion: "Safe version to paste into the AI",
    anotherMail: "Another email",
    planReady: "Flight plan ready",
    noSingleAnswer: "There is no single right answer: it depends on your job and your company.",
    towerDiffers: "Here the tower saw it differently:",
    towerSame: "You shared out the tasks just like the tower.",
    yoursVsTower: (mine: string, tower: string) => `you: “${mine}”; the tower: “${tower}”.`,
    rule: (b: (s: string) => React.ReactNode) => (
      <>
        A good rule: delegate what is {b("mechanical and easy to check")}; do with the AI what needs {b("exact data and your tone")}; keep what involves{" "}
        {b("relationships, decisions or responsibility")}.
      </>
    ),
    otherTasks: "Other tasks",
    taskOf: (i: number, n: number) => `Task ${i} of ${n}`,
    tower: "Tower",
    agree: "We agree.",
    towerOther: "The tower sees it differently.",
    nextTask: "Next task",
    seeSummary: "See the summary",
    yourCard: "Your instruction card",
    useCard: "Use it every time you ask an AI for something.",
    copied: "Copied",
    copiedSr: "Card copied to the clipboard",
    copyFailed: "Couldn't copy",
    copyFailedSr: "The card couldn't be copied: select it and copy it yourself.",
    copyCard: "Copy the card",
    otherSituations: "Other situations",
    situationOf: (i: number, n: number) => `Situation ${i} of ${n}`,
    whichPrompt: "Which instruction would you give the AI?",
    quote: "“",
    nextSituation: "Next situation",
    seeCard: "See your card",
  },
});
