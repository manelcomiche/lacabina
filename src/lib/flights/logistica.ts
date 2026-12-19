// Family: drivers, transport and storage (ISCO 83, 933, and stock and transport clerks 4321 and 4323).
// Every company, delivery note and number is made up.

import type { Family } from "./types";

export const LOGISTICA: Family = {
  id: "logistica",
  name: "Conducció, transport i logística",
  examples: "conducció de camions i furgonetes, repartiment, magatzem, mossos de càrrega",
  isco: ["83", "933", "4321", "4323"],
  flights: [
    {
      id: "f-logistica-albara",
      title: "Full de lliurament",
      task: "Preparar el full d'un lliurament",
      brief: "Demà tens un lliurament. El copilot ha preparat el full de ruta a partir de la comanda. Sortiries amb aquest full?",
      notesTitle: "La comanda i les instruccions de l'oficina",
      notes: [
        "Albarà 7781 · client: Ferreteria del Pont",
        "12 caixes en 2 palets",
        "Lliurament: dimarts 15/12/2026, entre les 8 i les 10 h",
        "Descàrrega pel moll 3 (no per l'entrada de la botiga)",
        "Cal la signatura i el segell del client a l'albarà",
        "Recollir 2 palets buits",
        "Si no hi ha ningú, no es deixa la mercaderia: torna al magatzem i truca a l'oficina",
      ],
      draftTitle: "FULL DE LLIURAMENT · ALBARÀ 7781",
      slots: [
        {
          text: "Albarà 7781 · Ferreteria del Pont: 12 caixes en 2 palets.",
          keep: ["Ferreteria del Pont"],
          matters: "El que signa el client és la prova de què s'ha lliurat.",
          yours: "Comptar la càrrega abans de sortir.",
          wrong: [
            { text: "Albarà 7871 · Ferreteria del Pont: 12 caixes en 2 palets.", error: "L'albarà és el 7781. Amb el número canviat, el lliurament no es podrà enllaçar amb la comanda.", kind: "xifra", keep: ["Ferreteria del Pont"] },
            { text: "Albarà 7781 · Ferreteria del Pont: 21 caixes en 2 palets.", error: "Són 12 caixes. Amb 21 al full, el client signarà un lliurament que no quadra i hi haurà una reclamació.", kind: "xifra", keep: ["Ferreteria del Pont"] },
          ],
        },
        {
          text: "Lliurament: dimarts 15/12, entre les 8 i les 10 h.",
          keep: ["dimarts"],
          matters: "La franja horària és el que permet encaixar la ruta i la descàrrega.",
          yours: "Planificar la ruta i avisar si no arribes a temps.",
          wrong: [
            { text: "Lliurament: dimarts 15/12, entre les 10 i les 12 h.", error: "La franja és de 8 a 10 h. Fora de franja, el moll pot estar ocupat i no t'acceptaran el lliurament.", kind: "data", keep: ["dimarts"] },
            { text: "Lliurament: dijous 15/12, entre les 8 i les 10 h.", error: "El 15/12/2026 és dimarts. Amb el dia equivocat, la ruta es planificarà malament.", kind: "data", keep: ["dijous"] },
          ],
        },
        {
          text: "Descàrrega pel moll 3, no per l'entrada de la botiga.",
          keep: ["moll"],
          matters: "On es descarrega és una qüestió de seguretat, no només de comoditat.",
          yours: "Conèixer cada client i les seves instal·lacions.",
          wrong: [
            { text: "Descàrrega per l'entrada principal, davant del taulell.", error: "S'ha de descarregar pel moll 3. Descarregar palets per l'entrada de la botiga talla el pas a la clientela i és perillós.", kind: "invencio", keep: ["taulell"] },
            { text: "Descàrrega pel moll 1, no per l'entrada de la botiga.", error: "És el moll 3. Al moll equivocat potser ningú no t'espera.", kind: "xifra", keep: ["moll"] },
          ],
        },
        {
          text: "Cal la signatura i el segell del client a l'albarà.",
          keep: ["signatura", "segell"],
          matters: "Sense prova de lliurament, la mercaderia perduda la paga l'empresa de transport.",
          yours: "No marxar sense la prova de lliurament.",
          wrong: [
            { text: "Cal la signatura del client a l'albarà.", error: "També cal el segell. Sense segell, el client podria dir que l'empresa no va rebre el lliurament.", kind: "omissio", keep: ["signatura"] },
            { text: "No cal signatura: n'hi ha prou amb una foto de la mercaderia.", error: "Cal signatura i segell. Una foto no demostra qui ha rebut la mercaderia.", kind: "invencio", keep: ["foto"] },
          ],
        },
        {
          text: "Recollir 2 palets buits.",
          keep: ["buits"],
          matters: "Tot el que es carrega ha d'anar documentat.",
          yours: "Comprovar què et donen abans de carregar-ho.",
          wrong: [
            { text: "Recollir 2 palets buits i les devolucions pendents del client.", error: "Ningú no ha demanat recollir devolucions. Si les carregues sense albarà, la mercaderia viatjarà sense cap document.", kind: "invencio", keep: ["devolucions"] },
          ],
        },
        {
          text: "Si no hi ha ningú, no es deixa la mercaderia: torna al magatzem i truca a l'oficina.",
          keep: ["magatzem"],
          matters: "Qui deixa una mercaderia sense prova de lliurament en respon si es perd.",
          yours: "Decidir sobre el terreny i avisar l'oficina quan alguna cosa no va com estava previst.",
          wrong: [
            { text: "Si no hi ha ningú, deixa la mercaderia a la porta i fes-ne una foto.", error: "La mercaderia no es deixa mai sense ningú que la rebi. Deixar-la a la porta posa en risc la càrrega i qui la deixa.", kind: "decisio", keep: ["porta"] },
            { text: "Si no hi ha ningú, deixa la mercaderia a la botiga del costat.", error: "La mercaderia només es lliura al client de l'albarà. Deixar-la a un veí és un error de destinatari: ningú no en respon.", kind: "destinatari", keep: ["del costat"] },
          ],
        },
      ],
      tip: "Si demanes a una IA un full de ruta, dona-li la comanda i les instruccions de l'oficina, i demana-li: «No canviïs números d'albarà, quantitats ni franges, i no afegeixis instruccions». Abans de sortir, compara'l amb l'albarà.",
      practised: ["revisarIA", "precisio", "coordinacio"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Escriure el missatge d'avís de retard a un client", lane: "ia", why: "Un missatge curt de tràmit: tu hi poses l'hora nova i el motiu real." },
    { task: "Fer un resum de les incidències de la setmana", lane: "ia", why: "Ordenar notes és fàcil per a la IA. Comprova que no hagi inventat causes ni culpables." },
    { task: "Ordenar les parades d'una ruta per proximitat", lane: "junts", why: "La IA pot proposar un ordre; tu el comproves amb el navegador, el trànsit i les franges." },
    { task: "Traduir les instruccions de càrrega per a una persona que parla una altra llengua", lane: "junts", why: "La IA tradueix bé, però en temes de seguretat compara-ho amb l'original." },
    { task: "Preparar l'horari de rutes de la setmana", lane: "junts", why: "La IA ajuda a encaixar-ho; els descansos obligatoris i els acords amb l'equip els vetlles tu." },
    { task: "Decidir si es condueix amb neu o es para", lane: "jo", why: "La seguretat a la carretera la decideix qui condueix i veu les condicions." },
    { task: "Revisar l'estat del vehicle abans de sortir", lane: "jo", why: "Pneumàtics, llums, frens: es miren, no es pregunten." },
    { task: "Calcular el pes total de la càrrega per no passar del màxim autoritzat", lane: "jo", why: "La IA no calcula de manera fiable: es fa amb la bàscula o el full de càrrega." },
  ],
  prompts: [
    {
      task: "Vols avisar un client que arribaràs tard.",
      options: [
        {
          text: "Escriu un missatge breu: el lliurament de l'albarà 7781 arribarà a les 11 h en lloc de les 10 h per un accident a la carretera. Pregunta si els va bé. Res més.",
          best: true,
          why: "Fets exactes i una pregunta: el client pot organitzar-se.",
        },
        { text: "Escriu un missatge que expliqui el retard i doni la culpa al trànsit.", why: "Si no saps la causa, no la inventis." },
        { text: "Escriu que arribarem de seguida.", why: "Una promesa vaga que el client no pot fer servir per organitzar-se." },
      ],
    },
    {
      task: "Vols ordenar les parades d'una ruta.",
      options: [
        { text: "Fes-me la millor ruta del dia.", why: "No sap on ets, quines franges hi ha ni com està el trànsit." },
        {
          text: "Ordena aquestes 8 adreces (sense noms de clients) per proximitat començant pel magatzem, i marca les que tenen franja horària. Després ho comprovaré amb el navegador.",
          best: true,
          why: "Una proposta comprovable, sense dades de clients.",
        },
        { text: "Fes la ruta i digues-me a quina hora arribaré a cada lloc.", why: "Les hores que doni seran inventades: no coneix el trànsit ni les descàrregues." },
      ],
    },
    {
      task: "Has de fer un informe d'un palet que ha arribat trencat.",
      options: [
        { text: "Escriu un informe que deixi clar que no ha estat culpa nostra.", why: "Un informe ha de dir el que va passar, no defensar una versió." },
        {
          text: "Ordena aquestes notes en un informe d'incidència: albarà, què ha passat, a quina hora, qui ho ha vist i les fotos adjuntes. No afegeixis causes ni culpables.",
          best: true,
          why: "Fets ordenats i comprovables; les responsabilitats les decideix qui toca.",
        },
        { text: "Escriu un informe complet.", why: "«Complet» convida la IA a omplir buits amb el que no va passar." },
      ],
    },
  ],
};
