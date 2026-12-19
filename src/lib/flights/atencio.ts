// Family: customer service and reception (ISCO 42). Every name, number and place is made up.

import type { Family } from "./types";

export const ATENCIO: Family = {
  id: "atencio",
  name: "Atenció al públic i recepció",
  examples: "recepció d'hotel, atenció telefònica, agències de viatges, informació",
  isco: ["42"],
  flights: [
    {
      id: "f-atencio-reserva",
      title: "Confirmació de reserva",
      task: "Confirmar una reserva a un client",
      brief: "Una persona ha reservat dues nits a l'hotel i ha preguntat per l'aparcament. El copilot ha escrit la confirmació. L'enviaries?",
      notesTitle: "El que diu el programa de reserves",
      notes: [
        "Reserva 58213 · habitació doble · 2 persones",
        "Entrada: divendres 11/12/2026 · sortida: diumenge 13/12/2026 (2 nits)",
        "Preu total: 236 € · esmorzar inclòs",
        "Cancel·lació gratuïta fins a 48 h abans de l'arribada",
        "Entrada a partir de les 15 h · sortida fins a les 12 h",
        "Pregunta per l'aparcament: l'hotel no en té; n'hi ha un de públic a 200 m",
      ],
      draftTitle: "CONFIRMACIÓ DE LA RESERVA 58213",
      slots: [
        { text: "Gràcies per la seva reserva. Li confirmem les dades:" },
        {
          text: "Habitació doble per a 2 persones, del divendres 11 al diumenge 13 de desembre (2 nits).",
          keep: ["doble"],
          matters: "La confirmació és el que la persona ensenyarà al taulell: si no coincideix amb el sistema, la discussió serà a recepció.",
          yours: "Comprovar dates i tipus d'habitació amb el programa de reserves abans d'enviar.",
          wrong: [
            { text: "Habitació doble per a 2 persones, del divendres 11 al dilluns 14 de desembre (3 nits).", error: "La sortida és el diumenge 13/12: són 2 nits. El copilot ha allargat l'estada una nit, i la factura no quadrarà.", kind: "data", keep: ["doble", "dilluns"] },
            { text: "Habitació individual per a 2 persones, del divendres 11 al diumenge 13 de desembre (2 nits).", error: "És una habitació doble. Una paraula canviada i la persona arribarà a una habitació que no és la que va reservar.", kind: "matis", keep: ["individual"] },
          ],
        },
        {
          text: "Preu total: 236 €, amb l'esmorzar inclòs.",
          keep: ["esmorzar"],
          matters: "El preu confirmat per escrit és el que s'haurà de cobrar.",
          yours: "Copiar el preu del sistema i saber què inclou cada tarifa.",
          wrong: [
            { text: "Preu total: 263 €, amb l'esmorzar inclòs.", error: "El preu és 236 €. El copilot ha intercanviat dues xifres, i la persona reclamarà la diferència en marxar.", kind: "xifra", keep: ["esmorzar"] },
            { text: "Preu: 236 € per nit, amb l'esmorzar inclòs.", error: "236 € és el preu de tota l'estada, no per nit. Amb «per nit», la persona creurà que pagarà el doble, o reclamarà quan vegi la factura.", kind: "matis", keep: ["per nit"] },
          ],
        },
        {
          text: "Cancel·lació gratuïta fins a 48 hores abans de l'arribada.",
          matters: "Les condicions de cancel·lació escrites són un compromís: si hi ha conflicte, mana el que diu el correu.",
          yours: "Conèixer la política de l'establiment i quan s'hi pot fer una excepció.",
          wrong: [
            { text: "Cancel·lació gratuïta fins al mateix dia de l'arribada.", error: "La cancel·lació gratuïta és fins a 48 h abans. Si promets més marge, l'hotel l'haurà d'assumir o discutir-lo amb la persona.", kind: "matis", keep: ["mateix dia"] },
            { text: "Cancel·lació gratuïta fins a 24 hores abans de l'arribada.", error: "Són 48 hores. El copilot ha posat el termini més habitual en altres hotels.", kind: "xifra", keep: ["24"] },
          ],
        },
        {
          text: "Entrada a partir de les 15 h i sortida fins a les 12 h.",
          keep: ["sortida"],
          matters: "Els horaris d'entrada i sortida organitzen la feina de tot l'equip de pisos.",
          yours: "Decidir si es pot fer una excepció d'horari, i quan.",
          wrong: [
            { text: "Entrada a partir de les 11 h i sortida fins a les 12 h.", error: "L'entrada és a partir de les 15 h. Si la persona arriba a les 11 h, l'habitació no estarà preparada.", kind: "data", keep: ["sortida"] },
            { text: "Entrada a partir de les 15 h i sortida fins a les 14 h, sense cap cost.", error: "La sortida és fins a les 12 h. Una sortida tardana gratuïta la decideix l'hotel, no el copilot.", kind: "decisio", keep: ["sense cap cost"] },
          ],
        },
        {
          text: "Aparcament: l'hotel no en té, però n'hi ha un de públic a 200 m.",
          keep: ["públic"],
          matters: "Respondre el que la persona vol sentir en lloc del que és cert genera la pitjor queixa: la de l'arribada.",
          yours: "Dir que no amb amabilitat i oferir una alternativa que existeixi.",
          wrong: [
            { text: "Aparcament: l'hotel té aparcament propi per a la clientela.", error: "L'hotel no té aparcament. El copilot ha respost el que la persona volia sentir, i arribarà amb el cotxe sense lloc on deixar-lo.", kind: "invencio", keep: ["propi"] },
            { text: "Aparcament: n'hi ha un de públic a 200 m i li reservarem una plaça.", error: "Ningú no pot reservar plaça en un aparcament públic. El copilot ha promès un servei que no existeix.", kind: "decisio", keep: ["reservarem"] },
          ],
        },
        { text: "L'esperem. Cordialment, l'equip de recepció." },
      ],
      tip: "Enganxa a la IA només les dades de la reserva que calen (sense nom, telèfon ni targeta) i demana-li: «Fes servir només aquestes dades; si et pregunten per un servei que no surt aquí, digues que ho consultarem».",
      practised: ["revisarIA", "client", "precisio"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Traduir a l'anglès les indicacions per arribar a l'oficina", lane: "ia", why: "És un text curt i neutre que la IA tradueix bé. Comprova els noms dels carrers i els números." },
    { task: "Corregir l'ortografia d'un avís per a la sala d'espera", lane: "ia", why: "Corregir és fàcil per a la IA i es comprova d'una ullada." },
    { task: "Resumir les notes del torn (sense dades personals) per al torn de tarda", lane: "ia", why: "Ordenar notes és ràpid amb la IA. Repassa que no s'hagi perdut cap encàrrec pendent." },
    { task: "Respondre una ressenya negativa a internet", lane: "junts", why: "La IA et dona un esborrany tranquil; tu decideixes què es reconeix i què s'ofereix." },
    { task: "Preparar un guió per a les trucades de recordatori de cites", lane: "junts", why: "La IA ordena el guió; tu hi poses el que es pot dir i el que no, i el to de la casa." },
    { task: "Atendre una persona que s'enfada perquè la reserva no apareix", lane: "jo", why: "Calmar algú enfadat i buscar una solució és presència i criteri: no es delega." },
    { task: "Decidir si es fa una excepció a la política de cancel·lació", lane: "jo", why: "És una decisió amb cost per a l'empresa: depèn del cas i de qui en té la responsabilitat." },
    { task: "Explicar a una persona gran com funciona la cita prèvia per telèfon", lane: "jo", why: "Paciència, escolta i adaptar-se a la persona: això és feina humana." },
  ],
  prompts: [
    {
      task: "Una persona pregunta per correu si pot venir a l'hotel amb el seu gos.",
      options: [
        { text: "Respon-li que sí, que som un hotel que accepta animals.", why: "La IA no coneix la vostra política: pot prometre condicions que no existeixen." },
        {
          text: "Escriu una resposta breu: s'admeten gossos de fins a 10 kg, amb un suplement de 15 € per nit, i cal avisar abans d'arribar. Fes servir només aquestes dades.",
          best: true,
          why: "Dona les condicions exactes i un límit clar: la IA només posa les paraules.",
        },
        { text: "Escriu la resposta perfecta per fidelitzar aquest client.", why: "«Perfecta» no diu res de les condicions: la IA omplirà el buit amb promeses." },
      ],
    },
    {
      task: "Vols un guió per atendre trucades sobre un retard en els enviaments.",
      options: [
        {
          text: "Fes un guió curt per al telèfon: el retard és de 3 dies per una vaga de transport, les comandes noves no hi estan afectades, i qui vulgui cancel·lar pot fer-ho sense cost. No prometis cap data que no surti aquí.",
          best: true,
          why: "Fets, opcions i un límit: el guió no prometrà el que no podeu complir.",
        },
        { text: "Fes un guió que calmi la gent.", why: "Sense els fets, la IA calmarà amb promeses inventades." },
        { text: "Escriu totes les respostes possibles a qualsevol queixa.", why: "Massa ample: tindràs pàgines genèriques que no serveixen per a aquest cas." },
      ],
    },
    {
      task: "Una persona t'escriu en anglès i vols contestar-li en la mateixa llengua.",
      options: [
        { text: "Contesta-li tu en anglès el que creguis convenient.", why: "Li deixes decidir el contingut de la resposta: és el que no s'ha de delegar." },
        {
          text: "Tradueix al català aquest missatge. Després, tradueix a l'anglès la meva resposta sense afegir-hi res ni canviar dates ni imports.",
          best: true,
          why: "La IA fa de traductora en els dos sentits i el contingut el decideixes tu.",
        },
        { text: "Tradueix la meva resposta i millora-la perquè soni més comercial.", why: "Si li demanes que la millori, canviarà el que dius: traduir i reescriure són feines diferents." },
      ],
    },
  ],
};
