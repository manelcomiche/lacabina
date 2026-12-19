// Family: business, administration and sales professionals and associates (ISCO 24 and 33),
// and the fallback for managers and other professionals. Every company and figure is made up.

import type { Family } from "./types";

export const EMPRESA: Family = {
  id: "empresa",
  name: "Gestió, comercial i professionals d'empresa",
  examples: "comercials, tècnics de gestió, recursos humans, màrqueting, direcció",
  isco: ["24", "33"],
  flights: [
    {
      id: "f-empresa-pressupost",
      title: "Proposta a un client",
      task: "Preparar una proposta econòmica",
      brief: "Un client vol una jornada de formació. El copilot ha redactat la proposta a partir de les teves notes. L'enviaries?",
      notesTitle: "Les teves notes de la reunió",
      notes: [
        "Client: Bodegues Serra, SL",
        "2 sessions de formació de 4 h per a 18 persones",
        "Preu: 1.400,00 € + IVA · descompte del 5 % aprovat per direcció",
        "Pagament: 50 % en signar i 50 % en acabar la formació",
        "Validesa de la proposta: 30 dies",
        "Dates: gener de 2027, a concretar amb el client",
      ],
      draftTitle: "PROPOSTA ECONÒMICA · JORNADA DE FORMACIÓ",
      slots: [
        {
          text: "Proposta per a Bodegues Serra, SL: 2 sessions de formació de 4 hores per a 18 persones.",
          keep: ["Bodegues Serra"],
          matters: "Una proposta acceptada és un contracte: el client pot exigir tot el que hi diu.",
          yours: "Definir l'abast: què entra i què no.",
          wrong: [
            { text: "Proposta per a Bodegues Serra, SL: 3 sessions de formació de 4 hores per a 18 persones.", error: "Són 2 sessions. Amb una sessió de més, el client esperarà una feina que el preu no cobreix.", kind: "xifra", keep: ["Bodegues Serra"] },
            {
              text: "Proposta per a Bodegues Serra, SL: 2 sessions de formació de 4 hores per a 18 persones, amb material i dinar inclosos.",
              error: "Ni el material ni el dinar són a l'encàrrec. El copilot completa les propostes amb el que sol aparèixer en altres, i el client ho reclamarà.",
              kind: "invencio",
              keep: ["Bodegues Serra", "dinar"],
            },
          ],
        },
        {
          text: "Preu: 1.400,00 € + IVA.",
          matters: "El preu escrit és el que el client acceptarà, i després no es pot apujar.",
          yours: "Fixar el preu amb les tarifes i amb qui el pot aprovar.",
          wrong: [
            { text: "Preu: 1.400,00 €, IVA inclòs.", error: "És 1.400,00 € més IVA. Amb «IVA inclòs», l'empresa perd el 21 % de cop: 294 €.", kind: "matis", keep: ["inclòs"] },
            { text: "Preu: 14.000,00 € + IVA.", error: "El preu és 1.400,00 €. Un zero de més i el client ni tan sols acabarà de llegir la proposta.", kind: "xifra", keep: ["IVA"] },
          ],
        },
        {
          text: "Descompte del 5 % aprovat per direcció: total 1.330,00 € + IVA.",
          keep: ["direcció"],
          matters: "Els descomptes tenen un límit que decideix algú amb responsabilitat.",
          yours: "Calcular el total amb el full de càlcul i tenir l'aprovació per escrit.",
          wrong: [
            {
              text: "Descompte del 10 % aprovat per direcció: total 1.260,00 € + IVA.",
              error: "Direcció va aprovar un 5 %. El copilot ha doblat el descompte i ha recalculat el total: ara la proposta compromet un descompte que ningú no ha autoritzat.",
              kind: "decisio",
              keep: ["direcció"],
            },
            { text: "Descompte del 5 % aprovat per direcció: total 1.300,00 € + IVA.", error: "El 5 % de 1.400 € deixa el total en 1.330,00 €, no en 1.300,00 €. El copilot escriu xifres rodones que semblen bones.", kind: "xifra", keep: ["direcció"] },
          ],
        },
        {
          text: "Pagament: 50 % en signar la proposta i 50 % en acabar la formació.",
          keep: ["signar"],
          matters: "Les condicions de pagament afecten la tresoreria de tota l'empresa.",
          yours: "Negociar les condicions i saber fins on es pot cedir.",
          wrong: [
            { text: "Pagament: 100 % en acabar la formació.", error: "El pagament és meitat i meitat. Canviar les condicions de cobrament és una decisió de l'empresa, no del copilot.", kind: "decisio", keep: ["acabar"] },
            { text: "Pagament: 50 % en signar la proposta i 50 % a 90 dies.", error: "El segon 50 % es cobra en acabar la formació, no a 90 dies. Tres mesos més d'espera és un préstec que ningú no ha decidit fer.", kind: "data", keep: ["signar"] },
          ],
        },
        {
          text: "Validesa de la proposta: 30 dies.",
          keep: ["Validesa"],
          matters: "La validesa protegeix l'empresa si els costos canvien.",
          yours: "Decidir quant de temps es mantenen els preus.",
          wrong: [{ text: "Validesa de la proposta: 6 mesos.", error: "La proposta és vàlida 30 dies. Si el client l'accepta d'aquí a mig any, potser els preus ja no s'aguanten.", kind: "matis", keep: ["mesos"] }],
        },
        {
          text: "Dates: gener de 2027, a concretar amb el client.",
          keep: ["concretar"],
          matters: "Una data posada per escrit es converteix en un compromís.",
          yours: "Acordar les dates amb el client i amb l'equip que farà la formació.",
          wrong: [
            { text: "Dates: dimecres 13 i dijous 14 de gener de 2027.", error: "Les dates encara s'han de concretar amb el client. El copilot ha triat uns dies i ara el client hi comptarà.", kind: "invencio", keep: ["dimecres"] },
          ],
        },
      ],
      tip: "Dona a la IA l'abast, els preus i les condicions aprovades, i demana-li: «No afegeixis serveis, descomptes ni dates que no siguin aquí, i no recalculis cap import».",
      practised: ["revisarIA", "negociacio", "criteri"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Resumir un informe de 30 pàgines en una pàgina per a direcció", lane: "ia", why: "Resumir és una força de la IA. Comprova que les xifres del resum siguin les de l'informe." },
    { task: "Passar a net les notes d'una reunió amb un client", lane: "ia", why: "Ordenar notes és ràpid. Repassa que no hagi convertit un comentari en un compromís." },
    { task: "Proposar títols per a una presentació", lane: "ia", why: "Generar opcions és fàcil per a la IA; tu tries la que encaixa." },
    { task: "Analitzar les respostes obertes d'una enquesta de satisfacció", lane: "junts", why: "La IA pot agrupar temes; tu comproves que no s'inventi tendències i que les respostes siguin anònimes." },
    { task: "Redactar una oferta de feina", lane: "junts", why: "La IA fa l'esborrany; tu vigiles que no hi hagi requisits que discriminin (edat, gènere, origen)." },
    { task: "Preparar l'argumentari per a una reunió amb un client difícil", lane: "junts", why: "La IA et pot fer de sparring; l'estratègia i el que es pot cedir els decideixes tu." },
    { task: "Decidir quina persona candidata passa a la fase següent d'una selecció", lane: "jo", why: "Fer servir IA per triar persones en una selecció és d'alt risc segons el Reglament d'IA. La decisió és humana i ha de poder explicar-se." },
    { task: "Fixar el preu final d'una oferta per a un client important", lane: "jo", why: "És una decisió amb conseqüències per a l'empresa i per a la relació amb el client." },
    { task: "Comunicar a un client que no podreu complir un termini", lane: "jo", why: "Les males notícies es donen en persona i amb una proposta: és relació i responsabilitat." },
  ],
  prompts: [
    {
      task: "Vols un resum d'un informe llarg per a direcció.",
      options: [
        {
          text: "Resumeix aquest informe en 5 punts per a direcció. Copia les xifres tal com surten al document, indica la pàgina de cadascuna i no en calculis de noves.",
          best: true,
          why: "Format, destinatari i traçabilitat: pots comprovar cada xifra a la seva pàgina.",
        },
        { text: "Fes-me un resum executiu impactant.", why: "«Impactant» convida a exagerar; sense instruccions sobre les xifres, en pot inventar." },
        { text: "Resumeix-lo i afegeix-hi les teves recomanacions.", why: "Les recomanacions barrejades amb el resum fan que no sàpigues què diu l'informe i què diu la IA." },
      ],
    },
    {
      task: "Has de preparar una oferta de feina per a una vacant.",
      options: [
        { text: "Escriu una oferta per atraure el millor candidat, jove i dinàmic.", why: "«Jove» discrimina per edat i «el millor candidat» deixa fora la meitat de la gent. La IA reprodueix aquests biaixos si els hi demanes." },
        {
          text: "Redacta una oferta amb aquestes funcions i requisits [enganxes la llista]. Fes servir un llenguatge neutre en gènere i no afegeixis requisits que no hi siguin.",
          best: true,
          why: "Contingut decidit per tu, llenguatge inclusiu i cap requisit inventat.",
        },
        { text: "Escriu una oferta de feina per a un lloc d'administració.", why: "Massa vague: inventarà funcions, requisits i condicions." },
      ],
    },
    {
      task: "Vols preparar una negociació de preus amb un proveïdor.",
      options: [
        {
          text: "Fes-me una llista de preguntes i d'objeccions possibles per a una negociació de preus amb un proveïdor de transport. No facis servir dades de cap empresa real; les xifres les posaré jo.",
          best: true,
          why: "La IA t'ajuda a preparar-te sense rebre informació confidencial; l'estratègia és teva.",
        },
        { text: "T'enganxo el contracte sencer amb el preu pactat: com el puc pressionar?", why: "Un contracte amb preus pactats és informació confidencial de dues empreses." },
        { text: "Escriu al proveïdor que ens baixi un 20 % o canviarem de proveïdor.", why: "La IA no ha de negociar per tu ni fer amenaces que l'empresa no ha decidit." },
      ],
    },
  ],
};
