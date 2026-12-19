// Family: building, metal, electrical and other trades, and industrial operators
// (ISCO 71–75, 31, 81, 82 and 931–932). Every address, part and price is made up.

import type { Family } from "./types";

export const OFICIS: Family = {
  id: "oficis",
  name: "Oficis de la construcció i la indústria",
  examples: "lampisteria, electricitat, mecànica, paleteria, producció industrial",
  isco: ["71", "72", "73", "74", "75", "31", "81", "82", "931", "932"],
  flights: [
    {
      id: "f-oficis-full",
      title: "Full de treball",
      task: "Fer el full de treball d'una reparació",
      brief: "Has reparat una fuita en una comunitat. El copilot ha passat a net el full de treball a partir de les teves notes. El signaries?",
      notesTitle: "Les teves notes a peu d'obra",
      notes: [
        "Dimarts 1/12/2026 · comunitat de propietaris (escala B)",
        "Fuita a la canonada d'aigua freda del comptador general",
        "Material: 1 tram de tub de coure de 50 cm i 2 colzes",
        "2,5 h de feina · preu hora 38 € · desplaçament 20 €",
        "Pendent: la clau de pas general no tanca bé; cal canviar-la (pressupost a part)",
        "Garantia de la reparació: 6 mesos",
      ],
      draftTitle: "FULL DE TREBALL · REPARACIÓ DE FUITA",
      slots: [
        {
          text: "Dimarts 1/12/2026: reparació d'una fuita a la canonada d'aigua freda del comptador general.",
          keep: ["fuita", "aigua freda"],
          matters: "El full de treball el llegeix qui hi torna a intervenir i qui paga.",
          yours: "Descriure l'avaria tal com l'has vista.",
          wrong: [
            {
              text: "Dimarts 1/12/2026: reparació d'una fuita a la canonada d'aigua calenta del comptador general.",
              error: "És l'aigua freda. Amb el circuit equivocat, qui vingui després buscarà l'avaria on no és.",
              kind: "matis",
              keep: ["fuita", "aigua calenta"],
            },
          ],
        },
        {
          text: "Material: 1 tram de tub de coure de 50 cm i 2 colzes.",
          keep: ["coure", "colzes"],
          matters: "El material facturat ha de ser el que s'ha posat de debò.",
          yours: "Apuntar el material al moment, a peu d'obra.",
          wrong: [
            { text: "Material: 1 tram de tub de coure de 50 cm, 2 colzes i 1 clau de pas nova.", error: "La clau de pas no s'ha canviat: està pendent. Si consta al material, es cobrarà una peça que no s'ha posat.", kind: "invencio", keep: ["clau de pas"] },
            { text: "Material: 1 tram de tub de PVC de 50 cm i 2 colzes.", error: "El tub és de coure. Amb el material equivocat, el preu i la garantia ja no corresponen al que s'ha fet.", kind: "matis", keep: ["PVC", "colzes"] },
          ],
        },
        {
          text: "Mà d'obra: 2,5 h × 38 € = 95,00 €.",
          keep: ["obra"],
          matters: "Les hores cobrades són el que la comunitat compararà amb el que va veure.",
          yours: "Fer els càlculs amb la calculadora i comprovar les hores reals.",
          wrong: [
            { text: "Mà d'obra: 2,5 h × 38 € = 76,00 €.", error: "2,5 × 38 = 95,00 €. 76 € serien 2 hores: el copilot no calcula, escriu una xifra que sembla bona.", kind: "xifra", keep: ["obra"] },
            { text: "Mà d'obra: 3,5 h × 38 € = 133,00 €.", error: "Van ser 2,5 hores. Cobrar una hora de més a una comunitat és una reclamació assegurada.", kind: "xifra", keep: ["obra"] },
          ],
        },
        {
          text: "Desplaçament: 20,00 €.",
          keep: ["Desplaçament"],
          matters: "Els conceptes fixos que es deixen de cobrar es mengen el marge de la feina.",
          yours: "Decidir quan es fa un descompte, i a qui.",
          wrong: [{ text: "Desplaçament: gratuït.", error: "El desplaçament es cobra: 20,00 €. Regalar-lo és una decisió de qui porta l'empresa, no del copilot.", kind: "decisio", keep: ["gratuït"] }],
        },
        {
          text: "Pendent: la clau de pas general no tanca bé i cal canviar-la (pressupost a part).",
          keep: ["Pendent", "pressupost"],
          matters: "Un risc que no queda escrit no existeix per a qui ha de decidir.",
          yours: "Avisar dels riscos que veus, encara que no te'ls hagin demanat.",
          wrong: [
            { text: "La clau de pas general funciona correctament.", error: "La clau de pas no tanca bé. Si el full diu que funciona, ningú no la canviarà, i en la propera avaria no es podrà tallar l'aigua.", kind: "matis", keep: ["correctament"] },
            { text: "Pendent: la clau de pas general no tanca bé.", error: "Falta dir que cal canviar-la i que es farà un pressupost a part. Sense això, la comunitat no sap que ha de prendre una decisió.", kind: "omissio", keep: ["Pendent"] },
          ],
        },
        {
          text: "Garantia de la reparació: 6 mesos.",
          keep: ["Garantia"],
          matters: "La garantia escrita és un compromís de l'empresa.",
          yours: "Saber quina garantia dona l'empresa per a cada feina.",
          wrong: [{ text: "Garantia de la reparació: 2 anys.", error: "La garantia és de 6 mesos. Escriure 2 anys compromet l'empresa a tornar-hi gratis durant molt més temps.", kind: "xifra", keep: ["Garantia"] }],
        },
      ],
      tip: "Fes servir la IA per passar a net les teves notes, però demana-li: «No canviïs cap material ni cap xifra, i no calculis res». Els imports, amb la calculadora; i abans de signar, rellegeix-lo sencer.",
      practised: ["revisarIA", "precisio", "incidencies"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Escriure un missatge per confirmar l'hora de la visita", lane: "ia", why: "Un missatge de tràmit. Tu hi poses el dia i la franja." },
    { task: "Fer la llista de material d'una obra a partir de les teves notes", lane: "ia", why: "Posar ordre en una llista és fàcil per a la IA. Repassa les quantitats." },
    { task: "Passar a net el pressupost a partir de les teves notes", lane: "junts", why: "La IA dona format; els conceptes i els imports els poses i els comproves tu." },
    { task: "Buscar què vol dir un codi d'error d'una caldera", lane: "junts", why: "La IA et dona pistes; la resposta bona és al manual del fabricant d'aquell model." },
    { task: "Resumir una norma tècnica llarga per saber què has de mirar", lane: "junts", why: "Ajuda a orientar-se, però el que compta és el text de la norma vigent." },
    { task: "Decidir si una instal·lació és segura per tornar-la a posar en marxa", lane: "jo", why: "És una decisió de seguretat amb responsabilitat professional." },
    { task: "Calcular la secció d'un cable o la càrrega d'una biga", lane: "jo", why: "Els càlculs de seguretat es fan amb la normativa i les eines de càlcul, i els signa qui en té la competència." },
    { task: "Explicar al client per què la reparació costa més del previst", lane: "jo", why: "Confiança i transparència: això es fa en persona." },
  ],
  prompts: [
    {
      task: "Vols un pressupost en net per a un client.",
      options: [
        {
          text: "Passa a net aquest pressupost amb aquests conceptes i imports [llista]. No canviïs cap import ni en calculis cap; deixa el total en blanc, que el poso jo.",
          best: true,
          why: "La IA fa el format; els números són teus.",
        },
        { text: "Fes-me un pressupost per canviar una caldera.", why: "No coneix els teus preus ni la instal·lació: s'inventarà conceptes i imports." },
        { text: "Fes el pressupost i posa-hi un preu competitiu.", why: "Fixar preus és una decisió teva o de l'empresa." },
      ],
    },
    {
      task: "La caldera d'un client mostra un codi d'error que no coneixes.",
      options: [
        { text: "Com arreglo l'error E-27?", why: "Et donarà una solució amb molta seguretat, potser d'un altre model o d'un altre fabricant." },
        {
          text: "Què sol voler dir un codi E-27 en calderes de gas? Dona'm les causes possibles i recorda'm que ho he de comprovar al manual del fabricant del model concret.",
          best: true,
          why: "Fas servir la IA per orientar-te, i la font de veritat és el manual.",
        },
        { text: "Digues-me si la caldera és segura.", why: "La IA no pot veure la instal·lació: la seguretat la valora qui hi és i en té la competència." },
      ],
    },
    {
      task: "Vols escriure al client per confirmar la visita.",
      options: [
        { text: "Escriu un missatge per quedar la setmana que ve.", why: "Sense dia ni hora, la IA n'inventarà." },
        {
          text: "Escriu un missatge breu: la visita és el dijous 3/12 entre les 9 i les 11 h; cal que hi hagi algú a casa i accés al comptador. Res més.",
          best: true,
          why: "Dia, franja i què cal preparar, sense afegits.",
        },
        { text: "Escriu un missatge formal i llarg explicant tota la reparació.", why: "Per confirmar una visita, com més curt i clar, millor." },
      ],
    },
  ],
};
