// Family: shop and sales work (ISCO 52, plus 142 retail managers and 95 street vendors).
// Every shop, date and discount is made up.

import type { Family } from "./types";

export const COMERC: Family = {
  id: "comerc",
  name: "Comerç i vendes",
  examples: "dependència, caixa, botiga, venda al detall, reposició",
  isco: ["52", "142", "95"],
  flights: [
    {
      id: "f-comerc-rebaixes",
      title: "Cartell de rebaixes",
      task: "Preparar el cartell de les rebaixes",
      brief: "El copilot ha fet el cartell de rebaixes a partir de les indicacions de la botiga. El penjaries a l'aparador?",
      notesTitle: "Les indicacions de la botiga",
      notes: [
        "Rebaixes d'hivern: del dijous 7/1/2027 al dissabte 30/1/2027",
        "-30 % en abrics i jaquetes · -20 % en la resta de roba",
        "No s'aplica a la col·lecció nova (etiqueta verda)",
        "Canvis i devolucions: 30 dies amb el tiquet",
        "Articles rebaixats: es poden canviar, però no se'n retornen els diners",
        "Pagament amb targeta o en efectiu (no fem pagament a terminis)",
      ],
      draftTitle: "CARTELL · REBAIXES D'HIVERN",
      slots: [
        {
          text: "Rebaixes d'hivern: del dijous 7 al dissabte 30 de gener.",
          keep: ["hivern"],
          matters: "Les dates d'una promoció anunciada obliguen la botiga a respectar-la.",
          yours: "Comprovar les dates amb el calendari de la campanya.",
          wrong: [
            { text: "Rebaixes d'hivern: del dijous 7 al diumenge 31 de gener.", error: "Acaben el dissabte 30/1. Si el cartell diu el 31, hi haurà clientela que reclamarà el preu rebaixat un dia que ja no toca.", kind: "data", keep: ["diumenge"] },
            { text: "Rebaixes d'hivern: del dilluns 7 al dissabte 30 de gener.", error: "El 7/1/2027 és dijous. Amb el dia i la data que no lliguen, la gent no sap quan comencen de debò.", kind: "data", keep: ["dilluns"] },
          ],
        },
        {
          text: "-30 % en abrics i jaquetes; -20 % en la resta de roba.",
          keep: ["abrics"],
          matters: "Un preu o un descompte anunciat s'ha de respectar a caixa.",
          yours: "Decidir els descomptes amb qui porta la botiga i comprovar els preus a caixa.",
          wrong: [
            { text: "-30 % en tota la botiga.", error: "El -30 % només és per a abrics i jaquetes. Amb aquest cartell, la botiga hauria de fer el 30 % a tot.", kind: "invencio", keep: ["tota la botiga"] },
            { text: "-50 % en abrics i jaquetes; -20 % en la resta de roba.", error: "El descompte és del 30 %. Amb un 50 % anunciat, cada abric es vendria per sota del que s'havia decidit.", kind: "xifra", keep: ["abrics"] },
          ],
        },
        {
          text: "No s'aplica a la col·lecció nova (etiqueta verda).",
          keep: ["col·lecció nova"],
          matters: "Les excepcions són el que més conflictes genera a caixa.",
          yours: "Explicar les excepcions amb paciència a qui no les ha vistes.",
          wrong: [{ text: "Descompte també a la col·lecció nova (etiqueta verda).", error: "La col·lecció nova no té descompte. Treure l'excepció del cartell vol dir discussions a caixa amb cada peça d'etiqueta verda.", kind: "matis", keep: ["també"] }],
        },
        {
          text: "Canvis i devolucions: 30 dies amb el tiquet.",
          keep: ["tiquet"],
          matters: "La política de devolucions anunciada és un dret de la clientela.",
          yours: "Conèixer la política i aplicar-la amb criteri.",
          wrong: [
            { text: "Canvis i devolucions: 30 dies, amb tiquet o sense.", error: "Cal el tiquet. Sense, no es pot comprovar on ni quan es va comprar la peça.", kind: "matis", keep: ["sense"] },
            { text: "Canvis i devolucions: 15 dies amb el tiquet.", error: "Són 30 dies. Amb un termini més curt al cartell, hi haurà gent que no tornarà una peça quan sí que podia.", kind: "xifra", keep: ["tiquet"] },
          ],
        },
        {
          text: "Articles rebaixats: es poden canviar, però no se'n retornen els diners.",
          keep: ["canviar"],
          matters: "El que diu el cartell és el que la clientela podrà exigir.",
          yours: "Decidir com s'aplica la política en cada cas dubtós.",
          wrong: [
            { text: "Articles rebaixats: no s'accepten canvis ni devolucions.", error: "Els articles rebaixats sí que es poden canviar. El cartell restringeix un dret que la botiga sí que ofereix.", kind: "matis", keep: ["no s'accepten"] },
            { text: "Articles rebaixats: es poden canviar o retornar, amb devolució dels diners.", error: "Ningú no ha decidit retornar diners dels articles rebaixats. El copilot ha generalitzat la política normal.", kind: "decisio", keep: ["o retornar"] },
          ],
        },
        {
          text: "Pagament amb targeta o en efectiu.",
          keep: ["efectiu"],
          matters: "Tot el que diu un cartell és publicitat: ha de ser cert.",
          yours: "Revisar el cartell sencer abans de penjar-lo.",
          wrong: [{ text: "Pagament amb targeta o en efectiu, i també a terminis sense interessos.", error: "La botiga no ofereix pagament a terminis. Anunciar un finançament que no existeix pot ser publicitat enganyosa.", kind: "invencio", keep: ["terminis"] }],
        },
      ],
      tip: "Dona-li a la IA les condicions exactes de la promoció i demana-li: «No afegeixis descomptes, excepcions ni formes de pagament que no siguin aquí». Abans de penjar-lo, compara'l línia a línia amb les indicacions.",
      practised: ["revisarIA", "client", "precisio"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Escriure les descripcions de producte per a la botiga en línia", lane: "ia", why: "La IA escriu bé descripcions. Repassa talles, materials i preus amb la fitxa del producte." },
    { task: "Fer un cartell de «tornem de seguida»", lane: "ia", why: "Un text curt i sense risc." },
    { task: "Proposar idees per a l'aparador de Nadal", lane: "ia", why: "Generar idees és fàcil per a la IA; tu tries les que encaixen amb la botiga i el pressupost." },
    { task: "Respondre una reclamació escrita d'un client", lane: "junts", why: "La IA fa l'esborrany; tu decideixes què s'ofereix i en quin to." },
    { task: "Preparar la comanda de reposició a partir de les vendes", lane: "junts", why: "La IA t'ajuda a ordenar les dades; les quantitats les decideixes tu amb el programa de botiga." },
    { task: "Decidir si s'accepta una devolució fora de termini", lane: "jo", why: "És una excepció que depèn del client, del cas i de la política de la botiga." },
    { task: "Aconsellar una persona que dubta entre dues talles", lane: "jo", why: "Mirar, escoltar i aconsellar és feina de botiga: la IA no hi és." },
    { task: "Quadrar la caixa al final del dia", lane: "jo", why: "Són diners i responsabilitat: es fa amb el TPV i comptant." },
  ],
  prompts: [
    {
      task: "Vols descripcions de producte per a la botiga en línia.",
      options: [
        {
          text: "Escriu una descripció de 40 paraules per a aquesta jaqueta: 100 % llana, talles de la S a la XL, color gris, rentat a mà. No afegeixis cap característica que no t'hagi donat.",
          best: true,
          why: "Dades exactes, extensió i un límit: no prometrà el que la peça no té.",
        },
        { text: "Escriu una descripció que vengui molt.", why: "Per vendre, inventarà materials o qualitats." },
        { text: "Escriu descripcions per a tota la col·lecció.", why: "Sense fitxes de producte, s'ho inventarà tot." },
      ],
    },
    {
      task: "Una clienta reclama per correu que un producte s'ha trencat.",
      options: [
        { text: "Respon que no és culpa nostra.", why: "Sense saber què ha passat, culpar la clienta empitjora la reclamació." },
        {
          text: "Escriu una resposta amable: lamentem el problema; pot portar el producte amb el tiquet i el canviarem per un altre d'igual. No prometis reemborsaments ni descomptes.",
          best: true,
          why: "Solució decidida per tu i un límit clar.",
        },
        { text: "Respon el que creguis que la deixarà contenta.", why: "Prometrà el que la botiga potser no pot complir." },
      ],
    },
    {
      task: "Vols preparar la comanda de la setmana.",
      options: [
        {
          text: "Ordena aquesta llista de vendes de la setmana [sense dades de clients] de més a menys venut i marca els productes amb menys de 5 unitats en estoc. Les quantitats a demanar les decideixo jo.",
          best: true,
          why: "Feina mecànica i comprovable; la decisió de compra és teva.",
        },
        { text: "Fes-me la comanda de la setmana que ve.", why: "No coneix la botiga ni l'estoc: s'ho inventarà." },
        { text: "Calcula quantes unitats n'he de demanar de cada producte.", why: "La IA no calcula de manera fiable i no sap què vendràs." },
      ],
    },
  ],
};
