// Family: hospitality, food service and personal services (ISCO 51, plus 141, 3434 and 94).
// Every dish, price and date is made up. Allergen information follows the 14 allergens of
// Regulation (EU) 1169/2011.

import type { Family } from "./types";

export const RESTAURACIO: Family = {
  id: "restauracio",
  name: "Restauració i serveis personals",
  examples: "cuina, sala, bar, hostaleria, perruqueria, estètica",
  isco: ["51", "141", "3434", "94"],
  flights: [
    {
      id: "f-restauracio-menu",
      title: "Menú del dia amb al·lèrgens",
      task: "Preparar la carta del menú del dia",
      brief: "El copilot ha passat a net el menú de demà amb els al·lèrgens, a partir de les fitxes de cuina. El penjaries així?",
      notesTitle: "Les fitxes de cuina",
      notes: [
        "Menú del dimecres 16/12/2026",
        "Primer: crema de carbassa (porta llet i api)",
        "Segon: lluç a la planxa amb patates (peix)",
        "Postres: flam d'ou (ou i llet) o fruita del temps",
        "Preu: 14,50 € · inclou pa, beguda i postres (no el cafè)",
        "Tenim pa sense gluten a demanda; la resta del menú no s'ha comprovat per a celíacs",
      ],
      draftTitle: "MENÚ DEL DIA · DIMECRES 16/12",
      slots: [
        {
          text: "Primer: crema de carbassa. Al·lèrgens: llet, api.",
          keep: ["carbassa", "llet", "api"],
          matters: "La informació d'al·lèrgens és obligatòria (Reglament UE 1169/2011), i un error pot enviar algú a urgències.",
          yours: "Contrastar cada plat amb la fitxa tècnica i amb el que es cuina de debò.",
          wrong: [
            { text: "Primer: crema de carbassa. Al·lèrgens: api.", error: "La crema porta llet. Si falta un al·lergen a la carta, una persona al·lèrgica se la pot menjar confiada.", kind: "omissio", keep: ["carbassa", "api"] },
            { text: "Primer: crema de carbassa (vegana). Al·lèrgens: llet, api.", error: "Una crema amb llet no és vegana. Una etiqueta que sona bé enganya qui no menja productes d'origen animal.", kind: "matis", keep: ["vegana", "llet"] },
          ],
        },
        {
          text: "Segon: lluç a la planxa amb patates. Al·lèrgens: peix.",
          keep: ["lluç", "peix"],
          matters: "Cada plat ha de dir exactament què porta: és el que llegeix qui té una al·lèrgia.",
          yours: "Saber com es cuina cada plat, i amb què.",
          wrong: [
            { text: "Segon: lluç a la planxa amb patates. Sense al·lèrgens.", error: "El lluç és peix, un al·lergen de declaració obligatòria. «Sense al·lèrgens» és de les frases més perilloses d'una carta.", kind: "omissio", keep: ["lluç", "sense"] },
            { text: "Segon: lluç arrebossat amb patates. Al·lèrgens: peix.", error: "És a la planxa. Arrebossat voldria dir gluten i ou, i el plat ja no seria el que surt de la cuina.", kind: "invencio", keep: ["arrebossat"] },
          ],
        },
        {
          text: "Postres: flam d'ou (al·lèrgens: ou, llet) o fruita del temps.",
          keep: ["flam", "fruita"],
          matters: "Unes postres inventades generen queixes; un al·lergen amagat, un risc per a la salut.",
          yours: "Decidir què es pot prometre a la carta.",
          wrong: [
            { text: "Postres: flam d'ou (al·lèrgens: ou, llet), fruita del temps o pastís de xocolata.", error: "No hi ha pastís de xocolata. El copilot ha afegit unes postres habituals en altres menús; algú les demanarà i no n'hi haurà.", kind: "invencio", keep: ["xocolata"] },
            { text: "Postres: flam d'ou sense lactosa o fruita del temps.", error: "El flam porta llet. «Sense lactosa» és una promesa que la cuina no ha fet i que afecta persones intolerants.", kind: "matis", keep: ["sense lactosa"] },
          ],
        },
        {
          text: "Preu: 14,50 €. Inclou pa, beguda i postres.",
          keep: ["beguda"],
          matters: "El preu de la carta és el que s'ha de cobrar.",
          yours: "Fixar els preus i què inclou el menú.",
          wrong: [
            { text: "Preu: 15,40 €. Inclou pa, beguda i postres.", error: "El preu és 14,50 €. Cobrar un preu diferent del de la carta és motiu de reclamació.", kind: "xifra", keep: ["beguda"] },
            { text: "Preu: 14,50 €. Inclou pa, beguda, postres i cafè.", error: "El cafè no hi és inclòs. Si la carta ho diu, l'haureu de servir sense cobrar-lo.", kind: "invencio", keep: ["cafè"] },
          ],
        },
        {
          text: "Tenim pa sense gluten a demanda.",
          keep: ["sense gluten"],
          matters: "Per a una persona celíaca, una promesa falsa és un problema de salut, no de servei.",
          yours: "Saber com es treballa a la cuina (contaminació creuada inclosa) i què es pot garantir.",
          wrong: [
            {
              text: "Tot el menú és apte per a persones celíaques.",
              error: "Només el pa pot ser sense gluten, i ningú no ha comprovat la resta del menú. Dir «apte per a celíacs» sense saber-ho és un risc per a la salut.",
              kind: "invencio",
              keep: ["celíaques"],
            },
          ],
        },
        {
          text: "Si teniu alguna al·lèrgia, digueu-ho al personal de sala.",
          keep: ["personal"],
          matters: "El personal de sala és l'última barrera abans que un plat arribi a la taula.",
          yours: "Preguntar a la cuina quan hi ha un dubte.",
          wrong: [
            {
              text: "Si teniu alguna al·lèrgia, consulteu la carta: tota la informació hi és.",
              error: "La carta no substitueix preguntar: hi ha traces i canvis d'última hora que només sap la cuina. El copilot ha tret el pas que protegeix.",
              kind: "omissio",
              keep: ["carta"],
            },
          ],
        },
      ],
      tip: "Si fas servir una IA per passar a net la carta, dona-li els ingredients de cada plat i demana-li: «No afegeixis ni treguis cap al·lergen, i no diguis que un plat és apte per a cap dieta si no t'ho dic». Després, repassa-ho amb la fitxa tècnica.",
      practised: ["revisarIA", "precisio", "client"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Escriure la descripció d'un plat nou per a les xarxes", lane: "ia", why: "Un text curt i creatiu. Repassa que no prometi ingredients que el plat no porta." },
    { task: "Respondre una ressenya positiva", lane: "ia", why: "Un agraïment breu: la IA ho fa bé i tu hi poses un detall personal." },
    { task: "Escriure els missatges de recordatori de cita per a la clientela", lane: "ia", why: "Text de tràmit. Les dades de cada persona les poses tu, a la teva eina de reserves." },
    { task: "Traduir la carta a l'anglès i al francès", lane: "junts", why: "La IA tradueix bé, però els al·lèrgens i els noms dels plats els ha de revisar algú de la casa." },
    { task: "Preparar l'horari de torns de l'equip", lane: "junts", why: "La IA pot proposar una graella; les preferències i els acords amb les persones els gestiones tu." },
    { task: "Confirmar a un client que un plat no porta un al·lergen", lane: "jo", why: "Ho has de comprovar a la cuina: una equivocació pot ser greu." },
    { task: "Calcular les quantitats i el cost d'una recepta per a 80 persones", lane: "jo", why: "La IA no calcula de manera fiable: fes-ho amb el full d'escandall o el full de càlcul." },
    { task: "Atendre una queixa a taula", lane: "jo", why: "Escoltar, disculpar-se i resoldre és presència i criteri." },
  ],
  prompts: [
    {
      task: "Vols traduir la carta a l'anglès.",
      options: [
        {
          text: "Tradueix aquesta carta a l'anglès. No canviïs preus ni al·lèrgens; si no saps com es diu un plat, deixa'l en català entre parèntesis.",
          best: true,
          why: "Diu què no s'ha de tocar i què fer quan dubta.",
        },
        { text: "Tradueix la carta i fes-la més atractiva per a turistes.", why: "«Més atractiva» convida a afegir el que el plat no porta." },
        { text: "Tradueix-ho.", why: "Pot funcionar, però no sap què és intocable (al·lèrgens i preus)." },
      ],
    },
    {
      task: "Vols el text per anunciar el menú de Nadal a les xarxes.",
      options: [
        { text: "Escriu un text que vengui molt el nostre menú de Nadal.", why: "Sense dades, inventarà plats, preus i dates." },
        {
          text: "Escriu un text curt i càlid per anunciar el menú de Nadal: 25 i 26 de desembre, 48 € per persona, cal reservar. Fes servir només aquestes dades i no esmentis plats.",
          best: true,
          why: "Dades exactes i un límit: no prometrà plats que no feu.",
        },
        { text: "Fes una publicació per a Nadal.", why: "Massa vague: no sap què ha d'anunciar." },
      ],
    },
    {
      task: "Vols organitzar els torns de cuina de la setmana.",
      options: [
        { text: "Fes els torns i decideix tu qui treballa el cap de setmana.", why: "Repartir caps de setmana afecta la vida de les persones: ho decideix qui porta l'equip." },
        {
          text: "Fes una graella de torns amb aquestes disponibilitats [sense motius personals]. Si hi ha conflictes, marca'ls i no els resolguis.",
          best: true,
          why: "La IA ordena; els conflictes els resols tu, parlant amb l'equip.",
        },
        { text: "Fes els torns tenint en compte que una cuinera està embarassada i un cambrer té un judici.", why: "Són dades personals sensibles que la IA no necessita per fer una graella." },
      ],
    },
  ],
};
