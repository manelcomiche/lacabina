// Family: personal care work (ISCO 53, plus social work professionals and associates).
// No diagnosis, medication or dose appears here on purpose: the flight checks a care plan
// note, and medication only shows up as a responsibility the service does NOT take on.
// Every person, date and service detail is made up.

import type { Family } from "./types";

export const CURES: Family = {
  id: "cures",
  name: "Cures i atenció a les persones",
  examples: "atenció domiciliària, gerontologia, cura d'infants, treball social",
  isco: ["53", "2635", "3412"],
  flights: [
    {
      id: "f-cures-pla",
      title: "Nota a la família",
      task: "Explicar a la família el pla d'atenció",
      brief: "Hi ha canvis al servei d'atenció a domicili. El copilot ha redactat la nota per a la família. L'enviaries?",
      notesTitle: "El pla pactat amb la coordinació",
      notes: [
        "Visites: dilluns, dimecres i divendres, de 9 a 11 h",
        "Tasques pactades: higiene personal, fer el llit, acompanyar-la a comprar els dimecres",
        "La medicació la prepara la família: el servei no l'administra",
        "Del dilluns 14/12/2026 al divendres 8/1/2027 vindrà una altra persona de l'equip (vacances)",
        "La còpia de la clau es deixa a la coordinació, mai a la bústia",
        "Incidències: coordinació del servei, de 8 a 15 h",
      ],
      draftTitle: "NOTA PER A LA FAMÍLIA · PLA D'ATENCIÓ",
      slots: [
        {
          text: "Visites: dilluns, dimecres i divendres, de 9 a 11 h.",
          keep: ["dimecres", "divendres"],
          matters: "Per a una persona que depèn d'ajuda, una visita que no arriba quan s'espera és un risc.",
          yours: "Coordinar els horaris amb la família i la persona atesa.",
          wrong: [
            { text: "Visites: de dilluns a divendres, de 9 a 11 h.", error: "Són tres dies: dilluns, dimecres i divendres. La família pot deixar de venir els dies que creu coberts, i la persona estarà sola.", kind: "invencio", keep: ["de dilluns a divendres"] },
            { text: "Visites: dilluns, dimecres i divendres, de 10 a 12 h.", error: "Les visites són de 9 a 11 h. Una hora diferent pot voler dir que ningú no obre la porta o que la persona ja ha esmorzat sola.", kind: "data", keep: ["dimecres"] },
          ],
        },
        {
          text: "Tasques pactades: higiene personal, fer el llit i acompanyar-la a comprar els dimecres.",
          keep: ["higiene", "comprar"],
          matters: "El pla pactat marca què fa el servei i què ha de cobrir la família.",
          yours: "Saber què necessita de debò la persona, encara que no sigui al paper, i dir-ho a la coordinació.",
          wrong: [
            { text: "Tasques pactades: higiene personal, fer el llit, acompanyar-la a comprar els dimecres i netejar els vidres.", error: "Netejar vidres no és al pla. El que no està pactat no es pot prometre: el temps de la visita és el que és.", kind: "invencio", keep: ["vidres"] },
            { text: "Tasques pactades: higiene personal i fer el llit.", error: "Falta l'acompanyament a comprar els dimecres. Si la família no ho sap, potser no hi haurà qui faci la compra.", kind: "omissio", keep: ["higiene"] },
          ],
        },
        {
          text: "La medicació la prepara la família: el servei no l'administra.",
          keep: ["família"],
          matters: "Tot el que té a veure amb medicació és responsabilitat de qui en té la competència: un error pot ser greu.",
          yours: "Avisar la família o la coordinació si veus alguna cosa estranya, sense prendre decisions de salut pel teu compte.",
          wrong: [
            { text: "El servei li donarà la medicació del matí.", error: "El servei no administra medicació: ho fa la família. Donar medicaments sense que sigui una tasca pactada, i sense conèixer la pauta, és un risc per a la persona.", kind: "decisio", keep: ["donarà", "medicació"] },
            { text: "La medicació la prepara la família, i el servei la revisarà cada dia.", error: "Ningú no ha pactat que el servei revisi la medicació. Una responsabilitat sanitària no es pot afegir en una nota.", kind: "decisio", keep: ["revisarà"] },
          ],
        },
        {
          text: "Del dilluns 14/12 al divendres 8/1 vindrà una altra persona de l'equip.",
          keep: ["equip"],
          matters: "Els canvis de persona desorienten molt les persones grans: la família ho ha de saber bé.",
          yours: "Presentar la persona nova i explicar-li els costums de la casa.",
          wrong: [
            { text: "Del dilluns 14/12 al divendres 8/1 no hi haurà servei.", error: "El servei continua: només canvia la persona. Una nota així pot fer que la família deixi la persona sola o busqui ajuda pel seu compte sense necessitat.", kind: "matis", keep: ["no hi haurà"] },
            { text: "Del dilluns 14/12 al divendres 18/12 vindrà una altra persona de l'equip.", error: "La substitució dura fins al 8/1. Amb aquesta data, la família esperarà la persona de sempre massa aviat.", kind: "data", keep: ["equip"] },
          ],
        },
        {
          text: "La còpia de la clau, deixeu-la a la coordinació del servei.",
          keep: ["coordinació"],
          matters: "La clau d'una persona gran que viu sola és una responsabilitat de seguretat.",
          yours: "Custodiar claus i accessos com marca el servei.",
          wrong: [{ text: "La còpia de la clau, deixeu-la a la bústia.", error: "La clau es deixa a la coordinació. Una clau a la bústia és un risc de seguretat per a una persona que viu sola.", kind: "invencio", keep: ["bústia"] }],
        },
        {
          text: "Per a incidències, truqueu a la coordinació, de 8 a 15 h.",
          keep: ["incidències"],
          matters: "Un canal clar per a les incidències evita que una urgència es perdi.",
          yours: "Saber quan una incidència és urgent i a qui cal avisar.",
          wrong: [
            {
              text: "Per a incidències, truqueu directament al mòbil personal de la persona que fa les visites.",
              error: "Les incidències van a la coordinació. Donar el mòbil personal d'una treballadora o un treballador és compartir una dada seva i treure-li el descans.",
              kind: "destinatari",
              keep: ["mòbil personal"],
            },
          ],
        },
      ],
      tip: "Per redactar notes de cures amb IA no cal el nom ni l'estat de salut de la persona: dona-li només el pla pactat i demana-li: «No afegeixis tasques ni responsabilitats que no siguin aquí».",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Fer un calendari de visites per penjar a la nevera", lane: "ia", why: "Un format senzill que la IA fa bé. Comprova dies i hores amb el pla." },
    { task: "Buscar idees d'activitats per estimular la memòria", lane: "ia", why: "Generar idees és fàcil; tu tries les que s'adapten a la persona." },
    { task: "Fer l'esborrany del full d'incidències del dia (sense noms ni diagnòstics)", lane: "ia", why: "Ordenar notes és ràpid. Repassa que no s'hagi afegit res que no va passar." },
    { task: "Traduir una nota informativa per a una família que parla una altra llengua", lane: "junts", why: "La IA tradueix bé textos senzills; si és possible, que algú que parli la llengua ho revisi." },
    { task: "Preparar un full amb els telèfons i recursos del barri", lane: "junts", why: "La IA pot proposar l'estructura; cada telèfon i adreça l'has de comprovar tu." },
    { task: "Notar que una persona està més trista o desorientada que de costum", lane: "jo", why: "Això només ho veu qui la coneix i hi és cada dia." },
    { task: "Decidir si cal avisar la família o el servei d'emergències", lane: "jo", why: "És una decisió urgent i amb responsabilitat: segueix el protocol del servei." },
    { task: "Escriure a la IA l'informe de seguiment amb el nom i les malalties de la persona", lane: "jo", why: "Són dades de salut identificables: no s'enganxen en una eina d'IA." },
  ],
  prompts: [
    {
      task: "Vols activitats per a una persona gran a qui agrada la música.",
      options: [
        {
          text: "Proposa 5 activitats senzilles amb música per fer a casa amb una persona gran, de 20 minuts cadascuna, que no necessitin material especial.",
          best: true,
          why: "Concret i útil, sense cap dada de la persona.",
        },
        { text: "Fes un pla terapèutic per a una persona amb demència.", why: "Un pla terapèutic és cosa de professionals sanitaris; la IA el faria amb molta seguretat i sense conèixer la persona." },
        { text: "Proposa activitats per a la senyora del 3r 2a, que té Alzheimer i viu sola.", why: "Adreça i diagnòstic: dades que identifiquen una persona i que la IA no necessita." },
      ],
    },
    {
      task: "Vols passar a net el full d'incidències del dia.",
      options: [
        {
          text: "Ordena aquestes notes en un full d'incidències amb hora, què ha passat i a qui s'ha avisat. No hi posis noms ni diagnòstics, i no afegeixis res que no sigui a les notes.",
          best: true,
          why: "Format clar, cap dada sensible i cap invenció.",
        },
        { text: "Escriu l'informe d'avui de la persona que atenc, amb el seu nom, la medicació i les malalties.", why: "Són dades de salut identificables: no s'enganxen en una eina d'IA." },
        { text: "Fes un informe complet del dia.", why: "«Complet» convida a omplir buits amb el que no ha passat." },
      ],
    },
    {
      task: "Una família pregunta per escrit si el servei també pot venir els dissabtes.",
      options: [
        { text: "Digues-los que sí, que ho arreglarem.", why: "Promet un servei que ningú no ha aprovat." },
        {
          text: "Escriu una resposta amable: ara el servei és de dilluns a divendres; per ampliar-lo cal parlar amb la coordinació, que valorarà el cas. No prometis res.",
          best: true,
          why: "Explica la situació i qui decideix, sense comprometre el servei.",
        },
        { text: "Respon que no és possible.", why: "Decideix per la coordinació sense conèixer el cas." },
      ],
    },
  ],
};
