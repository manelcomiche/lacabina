// Family: health professionals and associate professionals (ISCO 22 and 32).
// On purpose there is no diagnosis, dose or clinical instruction here: the flight is an
// organisational notice, and the only health data in it is an example of what must never
// be passed to an AI tool. Every centre, date and number is made up.

import type { Family } from "./types";

export const SALUT: Family = {
  id: "salut",
  name: "Salut",
  examples: "infermeria, medicina, farmàcia, tècnics sanitaris, fisioteràpia",
  isco: ["22", "32"],
  flights: [
    {
      id: "f-salut-avis",
      title: "Avís a les persones usuàries",
      task: "Avisar d'un canvi d'organització al centre",
      brief: "Hi haurà obres al centre i has de penjar un avís. El copilot l'ha redactat. El penjaries així?",
      notesTitle: "El que ha decidit la direcció del centre",
      notes: [
        "Obres a la planta baixa: del dilluns 11/1/2027 al divendres 29/1/2027",
        "Les visites d'infermeria passen a la 1a planta, sala 4",
        "L'horari no canvia: de 8 a 15 h",
        "Les cites ja donades es mantenen",
        "Per canviar una cita: telèfon del centre o web de cita prèvia",
        "Llistat de pacients amb visita aquells dies: NO l'enganxis a la IA (són dades de salut)",
      ],
      draftTitle: "AVÍS A LES PERSONES USUÀRIES DEL CENTRE",
      slots: [
        {
          text: "Del dilluns 11 al divendres 29 de gener de 2027 hi haurà obres a la planta baixa.",
          keep: ["obres"],
          matters: "Un avís equivocat en un centre de salut fa que hi hagi persones que no vinguin a una visita necessària.",
          yours: "Comprovar dates i abast amb la direcció del centre.",
          wrong: [
            { text: "Del dilluns 18 al divendres 29 de gener de 2027 hi haurà obres a la planta baixa.", error: "Les obres comencen el dilluns 11/1. Qui tingui visita la primera setmana anirà a la planta baixa i se la trobarà tancada.", kind: "data", keep: ["obres"] },
            { text: "Del dilluns 11 al divendres 29 de gener de 2027 el centre estarà tancat per obres.", error: "El centre no tanca: només canvia de planta. Un avís així farà que moltes persones no vinguin a una visita que sí que tenien.", kind: "matis", keep: ["tancat"] },
          ],
        },
        {
          text: "Les visites d'infermeria es faran a la 1a planta, sala 4.",
          keep: ["infermeria"],
          matters: "Les persones que venen al centre sovint tenen dolor, pressa o poca mobilitat: cada indicació ha de ser exacta.",
          yours: "Saber com s'organitza el centre i on és cada servei.",
          wrong: [
            { text: "Les visites d'infermeria es faran a la 2a planta, sala 4.", error: "És a la 1a planta. Amb la planta equivocada, persones amb mobilitat reduïda faran un recorregut de més per res.", kind: "xifra", keep: ["infermeria"] },
            { text: "Les visites d'infermeria i de medicina de família es faran a la 1a planta, sala 4.", error: "Només es traslladen les visites d'infermeria. El copilot ha ampliat el canvi a un servei que no es mou.", kind: "invencio", keep: ["medicina"] },
          ],
        },
        {
          text: "L'horari no canvia: de 8 a 15 h.",
          keep: ["horari"],
          matters: "L'horari d'un servei de salut condiciona com s'organitzen les persones per venir-hi.",
          yours: "Confirmar els horaris amb qui organitza el servei.",
          wrong: [{ text: "L'horari canvia: de 9 a 14 h.", error: "L'horari es manté de 8 a 15 h. Un horari reduït inventat farà que hi hagi gent que no demani cita.", kind: "matis", keep: ["canvia"] }],
        },
        {
          text: "Les cites ja donades es mantenen: no cal fer res.",
          keep: ["mantenen"],
          matters: "Les persones s'organitzen la feina, el transport i qui les acompanya a partir d'aquest avís.",
          yours: "Decidir quines alternatives ofereix el centre.",
          wrong: [
            { text: "Les cites ja donades s'anul·len: cal demanar-ne una de nova.", error: "Les cites es mantenen. Dir que s'anul·len provocaria centenars de trucades i visites perdudes.", kind: "matis", keep: ["anul·len"] },
            { text: "Les cites ja donades es mantenen; si no pot venir, la visita es farà a domicili.", error: "Ningú no ha decidit fer visites a domicili. El copilot ha afegit un servei que el centre no pot oferir a tothom.", kind: "decisio", keep: ["domicili"] },
          ],
        },
        {
          text: "Per canviar una cita, truqui al centre o faci-ho per la web de cita prèvia.",
          keep: ["cita prèvia"],
          matters: "Les vies per canviar una cita són el que evita cues i visites perdudes.",
          yours: "Saber quins canals funcionen de debò.",
          wrong: [
            { text: "Per canviar una cita, presenti's al taulell del centre.", error: "Falten el telèfon i la web. Fer venir la gent al taulell, en plenes obres, només per canviar una cita és el contrari del que cal.", kind: "omissio", keep: ["taulell"] },
          ],
        },
        {
          text: "Gràcies per la comprensió. L'equip del centre.",
          keep: ["comprensió"],
          matters: "Les dades de salut són de les més protegides (RGPD, article 9): no poden aparèixer en un avís ni sortir del sistema clínic.",
          yours: "Decidir quines dades surten del sistema: per redactar un avís, cap.",
          wrong: [
            {
              text: "Benvolguda persona amb diabetis: gràcies per la comprensió. L'equip del centre.",
              error: "Un avís general no pot esmentar cap malaltia: revela dades de salut de qui el llegeix. I el llistat de pacients de les notes no s'ha d'enganxar mai en una eina d'IA.",
              kind: "invencio",
              keep: ["diabetis"],
            },
          ],
        },
      ],
      tip: "Per redactar avisos amb IA no cal cap dada de pacients: dona-li només els canvis organitzatius (dates, lloc, horari, com canviar cita) i demana-li: «Llenguatge planer i res que no sigui aquí».",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Posar en net un cartell amb l'horari d'atenció del centre", lane: "ia", why: "Un text curt i previsible. Tu comproves que els horaris siguin els bons." },
    { task: "Ordenar en una taula la comanda de material de la planta", lane: "ia", why: "Feina mecànica. Repassa les quantitats amb la comanda original." },
    { task: "Fer l'esborrany del correu per convocar una sessió de formació de l'equip", lane: "ia", why: "Un correu de tràmit: tu hi poses data, lloc i qui hi ha d'anar." },
    { task: "Traduir un avís administratiu (horaris i documents a portar) a altres llengües", lane: "junts", why: "La IA tradueix bé textos senzills, però val la pena que una persona que parli la llengua el revisi abans de penjar-lo." },
    { task: "Resumir un article científic per preparar una sessió", lane: "junts", why: "La IA ajuda a llegir; tu contrastes el resum amb l'article, perquè pot confondre resultats." },
    { task: "Preparar un full informatiu sobre hàbits saludables per a la sala d'espera", lane: "junts", why: "La IA redacta; el contingut l'han de validar professionals amb fonts oficials." },
    { task: "Decidir la prioritat d'atenció de les persones que arriben a urgències", lane: "jo", why: "És criteri clínic amb responsabilitat professional: no es delega." },
    { task: "Decidir la dosi d'un medicament", lane: "jo", why: "Les decisions clíniques són de professionals amb la formació i la responsabilitat per prendre-les. Una IA pot equivocar-se amb molta seguretat." },
    { task: "Enganxar l'historial d'un pacient a una IA per fer-ne un resum", lane: "jo", why: "Són dades de salut identificables: no surten del sistema clínic cap a una eina no autoritzada pel centre." },
    { task: "Explicar una mala notícia a una família", lane: "jo", why: "Presència, temps i cura: això és humà." },
  ],
  prompts: [
    {
      task: "Vols un full per a la sala d'espera que expliqui com demanar cita.",
      options: [
        {
          text: "Escriu un full breu, en llenguatge planer: es pot demanar cita per telèfon, per la web de cita prèvia o al taulell, i cal portar la targeta sanitària. No hi posis horaris ni telèfons: els afegiré jo.",
          best: true,
          why: "Contingut exacte i buits per a les dades que has de posar tu: no inventarà telèfons.",
        },
        { text: "Escriu un full complet amb tots els serveis i telèfons del centre.", why: "La IA no coneix el vostre centre: s'inventarà serveis i telèfons versemblants." },
        { text: "Fes un full informatiu atractiu.", why: "Atractiu, però sense dir-li què ha d'explicar." },
      ],
    },
    {
      task: "Vols resumir per a l'equip les novetats d'un protocol.",
      options: [
        { text: "Explica'm el protocol nou i què hem de fer.", why: "Sense el document, la IA pot barrejar versions o protocols d'altres llocs." },
        {
          text: "Resumeix en 5 punts què canvia respecte a la versió anterior d'aquest protocol [enganxes el document públic]. Indica a quin apartat surt cada canvi i no hi afegeixis recomanacions pròpies.",
          best: true,
          why: "Treballa sobre el document oficial, amb referències per comprovar-ho.",
        },
        { text: "Resumeix el protocol i adapta'l als nostres pacients [enganxes casos reals].", why: "Els casos reals són dades de salut: no s'enganxen en una eina d'IA." },
      ],
    },
    {
      task: "Una persona demana per correu com canviar de professional de referència.",
      options: [
        { text: "Respon-li [enganxes el correu, amb el seu historial i els motius].", why: "La IA no necessita cap dada de salut per explicar un tràmit." },
        {
          text: "Escriu una resposta breu: el canvi es demana al taulell o per la web amb la targeta sanitària, i l'avisarem quan estigui fet. No esmentis cap dada de la persona ni del seu estat de salut.",
          best: true,
          why: "Contingut exacte del tràmit i cap dada sensible.",
        },
        { text: "Respon-li que ho tramitarem de seguida.", why: "Promet un termini que ningú no ha confirmat." },
      ],
    },
  ],
};
