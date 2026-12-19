// Family: administrative work (ISCO 41 and 44). The pilot occupation (ISCO 4110).
// The five flights here are the original ones: their ids are used by the catalogue,
// the routes' missions and the passport stamps, so they must not change.

import type { Family } from "./types";

export const ADMINISTRACIO: Family = {
  id: "administracio",
  name: "Administració i oficina",
  examples: "administratius, auxiliars d'oficina, secretaria, arxiu",
  isco: ["41", "44"],
  flights: [
    {
      id: "f-acta",
      title: "Acta de reunió",
      task: "Redactar l'acta d'una reunió",
      brief: "El copilot ha redactat l'acta a partir de les teves notes. La donaries per bona?",
      notesTitle: "Les teves notes",
      notes: [
        "Reunió de coordinació · dilluns 12/10/2026 · 9.30 h",
        "Hi som: gerència, comptabilitat i recepció",
        "Factures pendents del 3T: es revisen",
        "Canvi de proveïdor de paper: en parlem, sense decidir",
        "Propera reunió: dilluns 9/11",
      ],
      draftTitle: "ACTA DE LA REUNIÓ DE COORDINACIÓ",
      slots: [
        {
          text: "Data: dilluns 12 d'octubre de 2026, a les 9.30 h.",
          matters: "Una acta és un document que es pot reclamar mesos després: si la data no és la bona, no serveix de prova de res.",
          yours: "Contrastar la data amb el calendari i les teves notes abans de signar-la.",
          wrong: [
            { text: "Data: dilluns 13 d'octubre de 2025, a les 9.30 h.", error: "La reunió va ser el dilluns 12/10/2026. El copilot ha omplert una data versemblant.", kind: "data", keep: ["13", "2025"] },
            { text: "Data: dimarts 12 d'octubre de 2026, a les 10.30 h.", error: "Era dilluns a les 9.30 h. El copilot ha canviat el dia i l'hora sense cap motiu.", kind: "data", keep: ["dimarts", "10.30"] },
          ],
        },
        {
          text: "Assistents: gerència, comptabilitat i recepció.",
          keep: ["gerència", "comptabilitat", "recepció"],
          matters: "Qui hi era determina qui està assabentat dels acords i qui els ha de complir.",
          yours: "Saber qui hi era de debò: això només ho sap qui hi va ser.",
          wrong: [
            { text: "Assistents: gerència, comptabilitat, recepció i magatzem.", error: "Magatzem no hi era. El copilot ha completat la llista amb un assistent versemblant.", kind: "invencio", keep: ["recepció", "magatzem"] },
            { text: "Assistents: gerència, comptabilitat, recepció i l'assessoria externa.", error: "L'assessoria externa no hi era. El copilot omple llistes amb el que sol aparèixer en altres actes.", kind: "invencio", keep: ["recepció", "assessoria"] },
            { text: "Assistents: gerència i comptabilitat.", error: "Recepció també hi era. El copilot s'ha deixat un assistent, i a l'acta hi ha de constar tothom qui hi va ser.", kind: "omissio", keep: ["gerència", "comptabilitat"] },
          ],
        },
        {
          text: "Es revisa l'estat de les factures pendents del tercer trimestre.",
          matters: "El que diu l'acta és el que després es fa: una acció de més o una xifra inventada acaben al pressupost.",
          yours: "Distingir què es va revisar, què es va decidir i què no es va dir.",
          wrong: [
            { text: "Es revisen i es paguen les factures pendents del tercer trimestre.", error: "Només es van revisar. El copilot ha afegit una acció (pagar-les) que ningú no va decidir.", kind: "decisio", keep: ["paguen"] },
            { text: "Es revisen les factures pendents del tercer trimestre, per un total de 12.400 €.", error: "Les notes no diuen cap import. El copilot ha inventat una xifra per fer-ho semblar més complet.", kind: "invencio", keep: ["12.400"] },
            { text: "Es revisa l'estat de les factures pendents del segon trimestre.", error: "Les notes diuen 3T: el tercer trimestre. El copilot ha canviat el període i l'acta ja no serveix per fer-ne el seguiment.", kind: "data", keep: ["segon"] },
          ],
        },
        {
          text: "Es parla del canvi de proveïdor de paper, sense prendre cap decisió.",
          matters: "Un acord que no es va prendre, si queda escrit, obliga algú a complir-lo.",
          yours: "Decidir què és un acord i què només es va comentar.",
          wrong: [
            { text: "S'acorda canviar de proveïdor de paper a partir del mes vinent.", error: "Només es va comentar, no es va acordar. Convertir un comentari en acord és l'error més perillós d'una acta.", kind: "decisio", keep: ["acorda"] },
            { text: "Es parla del canvi de proveïdor de paper i comptabilitat en demanarà tres pressupostos.", error: "Ningú no es va comprometre a demanar pressupostos. El copilot ha inventat un encàrrec i n'ha triat la persona responsable.", kind: "decisio", keep: ["pressupostos"] },
          ],
        },
        {
          text: "Es fixa la propera reunió per al dilluns 9 de novembre.",
          matters: "Amb una data equivocada, la meitat de l'equip no es presentarà a la reunió següent.",
          yours: "Comprovar data i dia de la setmana amb el calendari.",
          wrong: [
            { text: "Es fixa la propera reunió per al dilluns 16 de novembre.", error: "La propera reunió és el dilluns 9/11. El copilot ha desplaçat la data una setmana.", kind: "data", keep: ["16"] },
            { text: "Es fixa la propera reunió per al dimarts 9 de novembre.", error: "El 9/11/2026 és dilluns, com diuen les notes. Amb el dia de la setmana equivocat, la meitat de la gent anotarà una altra data.", kind: "data", keep: ["dimarts"] },
          ],
        },
        {
          text: "Sense més assumptes, es tanca la reunió.",
          keep: ["reunió"],
          matters: "Un detall inventat, encara que sigui petit, fa que ningú no es pugui refiar de la resta de l'acta.",
          yours: "Deixar en blanc el que no saps en lloc d'omplir-ho.",
          wrong: [{ text: "Sense més assumptes, es tanca la reunió a les 11.15 h.", error: "Les notes no diuen a quina hora es va acabar. El copilot ha afegit una hora inventada perquè l'acta sembli completa.", kind: "invencio", keep: ["11.15"] }],
        },
      ],
      tip: "Quan demanis una acta a una IA, dona-li les notes i demana-li: «No afegeixis res que no sigui a les notes i marca amb [?] el que no estigui clar».",
      practised: ["revisarIA", "comunicacio", "criteri"],
      stamp: "f-acta",
    },
    {
      id: "f-client",
      title: "Resposta a una clienta",
      task: "Respondre consultes de clients",
      brief: "Una clienta reclama un cobrament duplicat. El copilot ha escrit la resposta. L'enviaries?",
      notesTitle: "El que saps del cas",
      notes: ["Factura 2026-118 cobrada dues vegades: 2 × 84,70 €", "Abonament de 84,70 € fet el 14/10", "Arribarà al compte en 3–5 dies hàbils", "Ha estat un error nostre de remesa"],
      draftTitle: "RESPOSTA A LA CLIENTA",
      slots: [
        { text: "Benvolguda senyora," },
        {
          text: "Lamentem les molèsties pel doble cobrament de la factura 2026-118.",
          matters: "Si el número de factura no és el bo, la clienta no trobarà de què li parles i tornarà a trucar.",
          yours: "Copiar els números del programa de facturació, no de memòria ni de la IA.",
          wrong: [
            { text: "Lamentem les molèsties pel doble cobrament de la factura 2026-181.", error: "La factura és la 2026-118. El copilot ha intercanviat xifres d'un número llarg.", kind: "xifra", keep: ["2026-181"] },
            { text: "Lamentem les molèsties pel doble cobrament de les factures 2026-118 i 2026-119.", error: "Només la factura 2026-118 es va cobrar dues vegades. El copilot ha afegit una factura que no surt enlloc del cas.", kind: "invencio", keep: ["2026-119"] },
          ],
        },
        {
          text: "Ha estat un error nostre en la remesa de rebuts.",
          matters: "Reconèixer l'error propi calma una reclamació; culpar algú altre l'encén.",
          yours: "Decidir com s'explica l'error i assumir-lo en nom de l'empresa.",
          wrong: [
            { text: "L'error s'ha produït per una incidència del seu banc.", error: "Va ser un error nostre de remesa. El copilot ha inventat una causa que, a més, culpa la clienta.", kind: "invencio", keep: ["banc"] },
            { text: "L'error s'ha produït per una fallada informàtica general.", error: "Va ser un error nostre de remesa. El copilot inventa causes genèriques que sonen creïbles.", kind: "invencio", keep: ["informàtica"] },
            { text: "L'error s'ha produït perquè vostè va fer el pagament dues vegades.", error: "El cobrament el vam passar nosaltres, i va ser un error nostre de remesa. Culpar la clienta d'un error propi pot convertir una consulta en una reclamació.", kind: "invencio", keep: ["vostè"] },
          ],
        },
        {
          text: "Li hem retornat 84,70 €, l'import cobrat de més, el dia 14/10.",
          matters: "Els imports i les promeses d'una resposta escrita comprometen l'empresa.",
          yours: "Prometre només el que algú ha aprovat.",
          wrong: [
            { text: "Li hem retornat 169,40 € el dia 14/10.", error: "Només es retornen 84,70 €, l'import cobrat de més. El copilot ha sumat els dos imports.", kind: "xifra", keep: ["169,40"] },
            { text: "Li hem retornat 84,70 € el dia 15/10.", error: "L'abonament es va fer el 14/10. El copilot ha mogut la data un dia.", kind: "data", keep: ["15/10"] },
            {
              text: "Li hem retornat 84,70 € el dia 14/10 i, per les molèsties, li farem un descompte en la propera factura.",
              error: "Ningú no ha aprovat cap descompte. El copilot afegeix compensacions que sonen bé, però que l'empresa després hauria de complir.",
              kind: "decisio",
              keep: ["descompte"],
            },
          ],
        },
        {
          text: "Els rebrà al compte en un termini de 3 a 5 dies hàbils.",
          matters: "Si promets un termini que no es complirà, la clienta tornarà més enfadada.",
          yours: "Saber quant triga de debò una devolució i dir-ho clar.",
          wrong: [
            { text: "Els rebrà al compte en un termini màxim de 24 hores.", error: "El termini és de 3 a 5 dies hàbils. El copilot tendeix a prometre el que sona millor.", kind: "matis", keep: ["24"] },
            { text: "Els rebrà al compte en un termini de 3 a 5 dies naturals.", error: "Són dies hàbils, no naturals: el copilot ha canviat una paraula que canvia el termini real.", kind: "matis", keep: ["naturals"] },
          ],
        },
        {
          text: "Quedem a la seva disposició per a qualsevol dubte. Cordialment,",
          matters: "Un seguiment promès que ningú no fa és pitjor que no prometre'l.",
          yours: "Decidir si cal fer seguiment i qui el fa.",
          wrong: [
            {
              text: "Demà la trucarem per confirmar que ha rebut els diners. Cordialment,",
              error: "Ningú no s'ha compromès a trucar-la, i demà els diners encara no hi seran (triguen de 3 a 5 dies hàbils). El copilot afegeix seguiments que algú hauria de fer.",
              kind: "decisio",
              keep: ["trucarem"],
            },
          ],
        },
      ],
      tip: "Dona-li a la IA les dades exactes (imports, dates, causa) i demana-li: «Fes servir només aquestes dades i no prometis terminis que no t'he donat».",
      practised: ["revisarIA", "client", "precisio"],
      stamp: "f-client",
    },
    {
      id: "f-registre",
      title: "Registre de factura",
      task: "Introduir i revisar factures",
      brief: "El copilot ha passat una factura al full de registre. Hi ha alguna dada que no quadri?",
      notesTitle: "La factura original",
      notes: ["Proveïdor: Papers i Oficina, SL", "Data: 05/10/2026 · Venciment: 30 dies", "Base imposable: 250,00 €", "IVA 21 %: 52,50 €", "Total: 302,50 €"],
      draftTitle: "FULL DE REGISTRE · FILA NOVA",
      slots: [
        {
          text: "Proveïdor: Papers i Oficina, SL",
          matters: "Una lletra canviada crea un proveïdor nou al programa i la factura queda òrfena.",
          yours: "Reconèixer el proveïdor de sempre i la factura que és estranya.",
          wrong: [
            { text: "Proveïdor: Papers i Oficina, SA", error: "És una SL, no una SA. El copilot canvia detalls petits que semblen iguals.", kind: "matis", keep: ["SA"] },
            { text: "Proveïdor: Paper i Oficines, SL", error: "El proveïdor és Papers i Oficina, SL. Amb una lletra canviada, la factura no s'enganxa a la fitxa del proveïdor i pot quedar sense pagar.", kind: "matis", keep: ["Oficines"] },
          ],
        },
        {
          text: "Data factura: 05/10/2026",
          matters: "La data decideix el trimestre en què es declara l'IVA.",
          yours: "Comprovar la data amb el paper, sobretot el format dia/mes.",
          wrong: [
            { text: "Data factura: 10/05/2026", error: "Ha invertit el dia i el mes (05/10 → 10/05). Error clàssic quan el copilot barreja formats de data.", kind: "data", keep: ["10/05/2026"] },
            { text: "Data factura: 05/10/2025", error: "La factura és del 2026. El copilot ha posat l'any anterior.", kind: "data", keep: ["2025"] },
          ],
        },
        {
          text: "Base imposable: 250,00 €",
          matters: "Una base equivocada arrossega l'error a l'IVA, al total i a la declaració.",
          yours: "Que la fila quadri: base + IVA = total.",
          wrong: [
            { text: "Base imposable: 205,00 €", error: "La base és 250,00 €. El copilot ha intercanviat dues xifres.", kind: "xifra", keep: ["205,00"] },
            { text: "Base imposable: 302,50 €", error: "302,50 € és el total amb IVA, no la base (250,00 €). El copilot ha posat una xifra bona a la casella equivocada.", kind: "xifra", keep: ["302,50"] },
          ],
        },
        {
          text: "IVA (21 %): 52,50 €",
          matters: "L'IVA mal registrat acaba en una declaració equivocada.",
          yours: "Calcular amb el full de càlcul, no amb la IA.",
          wrong: [
            { text: "IVA (21 %): 55,00 €", error: "El 21 % de 250 € és 52,50 €. El copilot no calcula: escriu xifres plausibles.", kind: "xifra", keep: ["55,00"] },
            { text: "IVA (10 %): 52,50 €", error: "La factura porta l'IVA al 21 %. El copilot ha canviat el tipus i ha deixat l'import: ara la fila no quadra amb ella mateixa.", kind: "xifra", keep: ["10"] },
          ],
        },
        {
          text: "Total: 302,50 €",
          matters: "El total és el que es paga: un error aquí són diners de més o de menys.",
          yours: "Sumar amb el full de càlcul i comparar amb la factura.",
          wrong: [
            { text: "Total: 320,50 €", error: "250,00 + 52,50 = 302,50 €. El copilot no calcula: escriu xifres plausibles.", kind: "xifra", keep: ["320,50"] },
            { text: "Total: 250,00 €", error: "250,00 € és la base, sense IVA. El total de la factura és 302,50 €.", kind: "xifra", keep: ["250,00"] },
          ],
        },
        {
          text: "Venciment: 04/11/2026",
          matters: "Pagar tard té recàrrecs i desgasta la relació amb el proveïdor.",
          yours: "Comptar els dies del venciment amb el calendari.",
          wrong: [
            { text: "Venciment: 04/12/2026", error: "30 dies després del 05/10 és el 04/11/2026. El copilot ha sumat dos mesos.", kind: "data", keep: ["04/12/2026"] },
            { text: "Venciment: 05/11/2026", error: "30 dies després del 05/10 és el 04/11/2026. El copilot ha sumat un mes en lloc de 30 dies.", kind: "data", keep: ["05/11/2026"] },
          ],
        },
      ],
      tip: "Per passar dades amb la IA, demana-li una taula i comprova sempre totals i dates amb el full de càlcul: la IA escriu números, no els calcula.",
      practised: ["revisarIA", "precisio"],
      stamp: "f-registre",
    },
    {
      id: "f-correu",
      title: "Resum de la bústia",
      task: "Gestionar i classificar el correu",
      brief: "El copilot ha llegit els correus d'aquest matí i t'ha fet un resum amb el que toca fer. Te'n fiaries?",
      notesTitle: "Els correus d'aquest matí",
      notes: [
        "Dilluns 16/11/2026",
        "Gestoria: demana els extractes bancaris d'octubre abans del dijous 19/11",
        "Papers i Oficina, SL: la comanda 4471 arribarà el 24/11, una setmana tard",
        "Gerència: la reunió de pressupost passa al dimecres 18/11 a les 10 h",
        "Talls Riera, SL (client): no ha rebut la factura 2026-140",
        "Butlletí del sector: només informatiu",
      ],
      draftTitle: "RESUM DE LA BÚSTIA · DILLUNS 16/11",
      slots: [
        {
          text: "Urgent: la gestoria demana els extractes bancaris d'octubre abans del dijous 19/11.",
          keep: ["gestoria", "octubre"],
          matters: "Els terminis fiscals no esperen: un dia de retard pot ser un recàrrec.",
          yours: "Llegir el correu original quan hi ha un termini en joc.",
          wrong: [
            { text: "Urgent: la gestoria demana els extractes bancaris d'octubre abans del divendres 20/11.", error: "La gestoria els vol abans del dijous 19/11. En un termini fiscal, un dia de marge de més pot sortir car.", kind: "data", keep: ["gestoria", "divendres"] },
            { text: "Urgent: la gestoria demana els extractes bancaris de setembre abans del dijous 19/11.", error: "Demana els d'octubre. Amb el mes equivocat enviaràs uns extractes que ningú no ha demanat.", kind: "data", keep: ["gestoria", "setembre"] },
          ],
        },
        {
          text: "Consulta: Talls Riera, SL no ha rebut la factura 2026-140. Cal reenviar-la-hi.",
          keep: ["Talls Riera"],
          matters: "Enviar una factura a qui no toca és un error de confidencialitat que no es pot desfer.",
          yours: "Saber qui és client i qui és proveïdor, i a qui va cada document.",
          wrong: [
            {
              text: "Consulta: cal reenviar la factura 2026-140 a Papers i Oficina, SL.",
              error: "La factura és del client Talls Riera, SL, no del proveïdor. Enviar-la a qui no toca és un error de destinatari i, a més, de confidencialitat.",
              kind: "destinatari",
              keep: ["Papers i Oficina"],
            },
            {
              text: "Reclamació: Talls Riera, SL diu que li hem cobrat dues vegades la factura 2026-140.",
              error: "El client només diu que no ha rebut la factura. El copilot ha inventat una queixa més greu, i respondre-hi així embolicaria el cas.",
              kind: "invencio",
              keep: ["Talls Riera", "dues vegades"],
            },
          ],
        },
        {
          text: "Agenda: la reunió de pressupost passa al dimecres 18/11 a les 10 h.",
          keep: ["pressupost"],
          matters: "Un canvi d'agenda mal resumit vol dir arribar tard, o no anar-hi.",
          yours: "Apuntar els canvis a l'agenda des del correu original.",
          wrong: [
            { text: "Agenda: la reunió de pressupost passa al dimecres 18/11 a les 12 h.", error: "És a les 10 h. El copilot ha canviat l'hora, i amb una hora equivocada arribaràs tard a la reunió.", kind: "data", keep: ["pressupost", "12"] },
            { text: "Agenda: la reunió de pressupost s'ha anul·lat.", error: "No s'ha anul·lat: s'ha mogut al dimecres 18/11. Quan el copilot resumeix massa, pot canviar el sentit del missatge.", kind: "matis", keep: ["pressupost", "anul·lat"] },
          ],
        },
        {
          text: "Avís: la comanda 4471 de Papers i Oficina arribarà el 24/11, una setmana tard.",
          keep: ["arribarà"],
          matters: "Si dones per arribada una comanda que no hi és, ningú no la reclamarà.",
          yours: "Fer el seguiment de les comandes amb el número del registre.",
          wrong: [
            { text: "Avís: la comanda 4471 de Papers i Oficina ja ha arribat.", error: "Encara no ha arribat: el proveïdor avisa que trigarà fins al 24/11. El copilot ha convertit un avís en un fet.", kind: "matis", keep: ["arribat"] },
            { text: "Avís: la comanda 4417 de Papers i Oficina arribarà el 24/11, una setmana tard.", error: "La comanda és la 4471. El copilot ha intercanviat dues xifres i ara no la trobaràs al registre.", kind: "xifra", keep: ["4417"] },
          ],
        },
        {
          text: "Informatiu: butlletí del sector, no cal fer-hi res.",
          keep: ["butlletí"],
          matters: "Les urgències falses roben temps a les de debò.",
          yours: "Posar l'ordre de prioritats: saps què és urgent de debò.",
          wrong: [
            { text: "Urgent: el butlletí del sector demana resposta abans de divendres.", error: "El butlletí és només informatiu. El copilot ha inventat una urgència, i et farà perdre temps amb el que no ho és.", kind: "invencio", keep: ["butlletí", "divendres"] },
          ],
        },
        { text: "Proposta: primer la gestoria i el client; la comanda, només per saber-ho.", keep: ["gestoria"] },
      ],
      tip: "Demana a la IA un resum per correu amb remitent, què demana i data límit tal com surt al missatge, i que marqui amb [?] el que no estigui clar. L'ordre de prioritats el poses tu.",
      practised: ["revisarIA", "organitzar", "criteri"],
      stamp: "f-correu",
    },
    {
      id: "f-agenda",
      title: "Convocatòria de reunió",
      task: "Gestionar agendes i cites",
      brief: "Gerència t'ha demanat que convoquis una reunió. El copilot ha redactat la convocatòria. L'enviaries així?",
      notesTitle: "L'encàrrec de gerència",
      notes: [
        "Tema: calendari laboral 2027",
        "Convocar: gerència, recursos humans i comptabilitat",
        "Dimarts 1/12/2026, de 10 a 11 h",
        "Sala petita, 2a planta (presencial)",
        "Cal portar el quadrant de vacances",
        "Confirmar assistència abans del 26/11",
      ],
      draftTitle: "CONVOCATÒRIA DE REUNIÓ",
      slots: [
        {
          text: "Assumpte: reunió sobre el calendari laboral 2027.",
          matters: "L'assumpte és el que la gent llegeix per decidir si obre el correu.",
          yours: "Comprovar que el tema és el que t'han encarregat.",
          wrong: [{ text: "Assumpte: reunió sobre el calendari laboral 2026.", error: "El tema és el calendari del 2027. El copilot ha posat l'any en curs, que és el més probable en altres textos.", kind: "data", keep: ["2026"] }],
        },
        {
          text: "Per a: gerència, recursos humans i comptabilitat.",
          keep: ["gerència", "recursos humans", "comptabilitat"],
          matters: "Una convocatòria a qui no toca avança informació que encara no s'ha decidit.",
          yours: "Decidir qui ha de rebre-la: coneixes l'organització.",
          wrong: [
            {
              text: "Per a: gerència, recursos humans, comptabilitat i tota la plantilla.",
              error: "Només s'han de convocar tres departaments. Enviar-la a tota la plantilla és un error de destinatari: avança un calendari que encara no s'ha decidit.",
              kind: "destinatari",
              keep: ["plantilla"],
            },
            { text: "Per a: gerència i recursos humans.", error: "Falta comptabilitat. Si no reben la convocatòria, no hi seran.", kind: "omissio", keep: ["gerència", "recursos humans"] },
          ],
        },
        {
          text: "Data: dimarts 1 de desembre de 2026, de 10 a 11 h.",
          matters: "Si la data i el dia no coincideixen, cadascú anota el que li sembla.",
          yours: "Comprovar la data amb el calendari abans d'enviar.",
          wrong: [
            { text: "Data: dijous 1 de desembre de 2026, de 10 a 11 h.", error: "L'1/12/2026 és dimarts. Si el dia de la setmana i la data no coincideixen, cadascú anotarà el que li sembli.", kind: "data", keep: ["dijous"] },
            { text: "Data: dimarts 1 de desembre de 2026, de 10 a 12 h.", error: "La reunió és de 10 a 11 h. El copilot ha allargat la durada i bloqueja una hora de l'agenda de tothom.", kind: "data", keep: ["dimarts"] },
          ],
        },
        {
          text: "Lloc: sala petita, 2a planta (presencial).",
          keep: ["sala petita"],
          matters: "Un lloc equivocat són deu persones esperant a la sala que no és.",
          yours: "Reservar la sala i posar-hi el lloc que has reservat.",
          wrong: [
            { text: "Lloc: per videoconferència; enviarem l'enllaç més endavant.", error: "És presencial, a la sala petita. El copilot ha triat el format que surt més sovint en altres convocatòries.", kind: "invencio", keep: ["videoconferència"] },
            { text: "Lloc: sala gran, 1a planta (presencial).", error: "És a la sala petita de la 2a planta. El copilot ha completat el lloc amb el que li ha semblat més probable.", kind: "invencio", keep: ["sala gran"] },
          ],
        },
        {
          text: "Cal portar el quadrant de vacances.",
          keep: ["quadrant"],
          matters: "Demanar documents que no calen fa circular dades confidencials.",
          yours: "Saber quines dades poden circular i quines no.",
          wrong: [
            {
              text: "Cal portar el quadrant de vacances i les nòmines d'octubre.",
              error: "Ningú no ha demanat nòmines. Són dades confidencials que no s'han de moure si no cal, i menys perquè ho proposi una IA.",
              kind: "invencio",
              keep: ["quadrant", "nòmines"],
            },
          ],
        },
        {
          text: "Si us plau, confirmeu l'assistència abans del 26 de novembre.",
          matters: "Sense confirmacions no saps si la reunió es podrà fer.",
          yours: "Fer el seguiment de qui ha confirmat.",
          wrong: [
            { text: "Si us plau, confirmeu l'assistència abans del 29 de novembre.", error: "El termini és el 26/11. A més, el 29/11/2026 és diumenge: ningú no ho mirarà fins dilluns.", kind: "data", keep: ["29"] },
            { text: "No cal confirmar l'assistència.", error: "Gerència demana confirmació abans del 26/11. El copilot ha tret un pas que sí que calia.", kind: "omissio", keep: ["confirmar"] },
          ],
        },
      ],
      tip: "Dona-li a la IA tots els detalls (qui, quan, on, què cal portar) i demana-li: «Fes servir només aquestes dades. Si en falta alguna, deixa-la en blanc». Abans d'enviar-la, comprova la data amb el calendari.",
      practised: ["revisarIA", "coordinacio", "organitzar"],
      stamp: "f-agenda",
    },
  ],
  tower: [
    { task: "Resumir un correu llarg de gerència", lane: "ia", why: "Resumir és de les coses que la IA fa millor. Repassa que no s'hagi deixat cap data ni cap encàrrec." },
    { task: "Dir a un company que s'ha equivocat en una comanda", lane: "jo", why: "Hi ha una relació i un to que cal cuidar: és criteri humà." },
    { task: "Preparar una carta de reclamació a un proveïdor", lane: "junts", why: "La IA pot fer l'esborrany; tu hi poses les dades exactes i decideixes el to." },
    { task: "Decidir quina factura es paga primer quan no hi ha prou diners", lane: "jo", why: "És una decisió amb conseqüències per a l'empresa: la prens tu (o qui en tingui la responsabilitat)." },
    { task: "Traduir un correu senzill al castellà", lane: "ia", why: "És una tasca de llenguatge que la IA fa bé. Llegeix-lo abans d'enviar-lo." },
    { task: "Revisar si un contracte té clàusules estranyes", lane: "junts", why: "La IA pot assenyalar punts per mirar, però la responsabilitat és teva (i potser d'una persona experta)." },
    { task: "Atendre una clienta que plora al mostrador", lane: "jo", why: "Empatia i presència: això no es delega." },
    { task: "Ordenar alfabèticament un llistat de proveïdors", lane: "ia", why: "És mecànic i es comprova d'un cop d'ull." },
    { task: "Convertir unes notes desordenades en una llista de tasques", lane: "ia", why: "Posar ordre en un text és fàcil per a la IA. Comprova que no hagi afegit cap tasca que no hi era." },
    { task: "Redactar un avís de tancament per vacances", lane: "ia", why: "És un text curt i previsible. Tu hi poses les dates i comproves que siguin les bones." },
    { task: "Escriure un correu per ajornar una reunió", lane: "ia", why: "Un correu breu i de tràmit: la IA el fa en un moment. Revisa la data nova abans d'enviar-lo." },
    { task: "Preparar respostes tipus per a les consultes més freqüents", lane: "junts", why: "La IA proposa redaccions; tu decideixes què es pot prometre i què no, perquè coneixes els casos." },
    { task: "Trobar tres maneres de dir que no a una petició d'un client", lane: "junts", why: "La IA et dona opcions de to; triar la que encaixa amb aquell client és cosa teva." },
    { task: "Respondre un client que pregunta què fem amb les seves dades", lane: "junts", why: "La IA pot ajudar a escriure-ho clar, però el contingut l'ha de validar qui porta la protecció de dades." },
    { task: "Comunicar a una persona que no se li renova el contracte", lane: "jo", why: "Una notícia que afecta la vida d'algú es dona en persona i amb cura. No es delega." },
    { task: "Calcular l'IVA del trimestre per a la gestoria", lane: "jo", why: "La IA no calcula de manera fiable. Els càlculs es fan amb el full de càlcul o el programa de comptabilitat, i els revises tu." },
    { task: "Mirar per què a una companya no li quadra la nòmina", lane: "jo", why: "Són dades confidencials d'una persona i cal entendre el seu cas: no s'enganxen en una eina d'IA." },
    { task: "Decidir si s'accepta la reclamació d'un client", lane: "jo", why: "És una decisió amb conseqüències: depèn del cas, de la relació i de la política de l'empresa." },
  ],
  prompts: [
    {
      task: "Vols que la IA resumeixi l'acta de dilluns per a gerència.",
      options: [
        { text: "Fes-me un resum de la reunió.", why: "Massa vague: la IA no sap què es va dir ni per a qui és, i ho omplirà amb coses versemblants." },
        {
          text: "Resumeix aquestes notes de la reunió de dilluns en 5 punts per a gerència. Fes servir només el que hi ha a les notes i marca amb [?] el que no estigui clar. [enganxes les notes]",
          best: true,
          why: "Dona el material, el format i el destinatari, i li prohibeix inventar.",
        },
        { text: "Ets un expert mundial en actes. Fes el millor resum possible, molt professional.", why: "Afalagar la IA no millora el resultat: continuen faltant les dades i el format." },
      ],
    },
    {
      task: "Has de respondre a una clienta que reclama un cobrament duplicat.",
      options: [
        { text: "Escriu una resposta llarga i detallada amb totes les opcions possibles.", why: "Més llarg no vol dir millor: la clienta vol saber què ha passat i quan cobrarà." },
        { text: "Respon a la clienta i digues-li que ho solucionarem.", why: "Sense dades, la IA prometrà terminis i causes que no saps si són certs." },
        {
          text: "Escriu una resposta amable: factura 2026-118 cobrada dues vegades, ja hem retornat 84,70 €, arribarà en 3–5 dies hàbils, ha estat un error nostre. No afegeixis cap altra dada ni cap promesa.",
          best: true,
          why: "Totes les dades exactes i un límit clar: així no s'inventa terminis ni culpables.",
        },
      ],
    },
    {
      task: "Vols passar una factura en paper al full de registre.",
      options: [
        {
          text: "Extreu d'aquesta factura el proveïdor, la data, la base, l'IVA i el total, en una taula. Si un camp no hi és, deixa'l buit.",
          best: true,
          why: "Format fix i camps concrets. I els totals, després, els comproves tu amb el full de càlcul.",
        },
        { text: "Calcula l'IVA i el total i posa-ho al full.", why: "La IA no calcula de manera fiable: escriu xifres que semblen bones. Els càlculs, al full de càlcul." },
        { text: "Llegeix la factura i omple-ho tot.", why: "Sense format, cada vegada ho farà de manera diferent i no sabràs què has de comprovar." },
      ],
    },
    {
      task: "Gerència et demana que convoquis una reunió per a la setmana vinent.",
      options: [
        { text: "Convoca una reunió per a la setmana vinent amb els de sempre.", why: "La IA no sap qui són «els de sempre» ni quin dia és bo: s'ho inventarà." },
        {
          text: "Redacta una convocatòria: tema, calendari laboral 2027; per a gerència, recursos humans i comptabilitat; dimarts 1/12 de 10 a 11 h, sala petita. Si falta alguna dada, deixa-la en blanc.",
          best: true,
          why: "Qui, quan, on i de què, i una instrucció per no omplir els buits amb suposicions.",
        },
        { text: "Escriu una convocatòria formal i completa, amb tots els detalls que calguin.", why: "«Tots els detalls que calguin» convida la IA a inventar-se'ls: dates, llocs i assistents." },
      ],
    },
    {
      task: "Tens 30 correus per llegir i vols saber per on començar.",
      options: [
        {
          text: "Per a cada correu, fes una línia amb el remitent, què demana i la data límit tal com surt al missatge. Si no hi ha data, escriu «sense data». No decideixis tu les prioritats.",
          best: true,
          why: "Una taula que pots comprovar amb els correus. L'ordre de prioritats el poses tu, que saps què és urgent de debò.",
        },
        { text: "Digues-me quins correus són importants i quins puc ignorar.", why: "La IA no sap què és important per a la teva feina: decidirà per tu amb criteris que no veus." },
        { text: "Resumeix-me la bústia.", why: "Sense format, barrejarà missatges i és fàcil que s'hi perdi una data límit." },
      ],
    },
    {
      task: "Vols traduir al castellà una carta per a un proveïdor.",
      options: [
        { text: "Tradueix això.", why: "Funcionarà, però no sap el to ni què no s'ha de tocar (imports, números de comanda, noms de producte)." },
        { text: "Tradueix-ho i millora la carta, que quedi més professional.", why: "Si li demanes que la millori, canviarà el que deies. Traduir i reescriure són dues feines diferents." },
        {
          text: "Tradueix aquesta carta al castellà amb el mateix to formal. No canviïs imports, dates ni números de comanda, i no afegeixis res.",
          best: true,
          why: "Diu la llengua, el to i què ha de quedar igual. Després repassa els números amb l'original.",
        },
      ],
    },
    {
      task: "Vols entendre una norma nova sobre la factura electrònica.",
      options: [
        {
          text: "Explica'm en 5 punts què canvia per a una oficina petita, i digues-me en quina norma oficial ho he de comprovar. Si no n'estàs segur, digues-ho.",
          best: true,
          why: "Demana una explicació clara i la font per verificar-la: la IA pot equivocar-se de data o de norma, i la decisió no s'hi pot basar sense comprovar-ho.",
        },
        { text: "Quina és la normativa de factura electrònica que hem de complir?", why: "Et respondrà amb molta seguretat, però pot barrejar normes, dates o països. Sense font, no ho pots comprovar." },
        { text: "Fes-me un informe complet sobre la factura electrònica.", why: "Massa ample: tindràs pàgines de text i no sabràs què és cert ni què t'afecta." },
      ],
    },
    {
      task: "Vols preparar un avís per a la plantilla sobre el tancament d'agost.",
      options: [
        { text: "Escriu un avís de tancament per vacances.", why: "Sense dates ni detalls, la IA en posarà de versemblants que potser no són les vostres." },
        {
          text: "Escriu un avís breu i amable: l'oficina tanca del 10 al 21 d'agost, les urgències van al correu de guàrdia, i es torna a obrir el 24. Fes servir només aquestes dades.",
          best: true,
          why: "Dates exactes, to i què ha de dir. Abans d'enviar-lo, comprova les dates amb el calendari.",
        },
        { text: "Escriu un avís de vacances divertit perquè la gent el llegeixi.", why: "El to és el de menys: sense les dades exactes, l'avís no serveix." },
      ],
    },
  ],
};
