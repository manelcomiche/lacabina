// Family: accounting, payroll and finance clerks (ISCO 43). Every company, invoice and amount is made up.

import type { Family } from "./types";

export const COMPTABILITAT: Family = {
  id: "comptabilitat",
  name: "Comptabilitat i finances",
  examples: "auxiliars de comptabilitat, nòmines, facturació, tresoreria",
  isco: ["43"],
  flights: [
    {
      id: "f-comptabilitat-pagaments",
      title: "Previsió de pagaments",
      task: "Preparar la previsió de pagaments de la setmana",
      brief: "El copilot ha preparat la previsió de pagaments a partir del llistat del programa. La passaries a gerència així?",
      notesTitle: "El llistat del programa de comptabilitat",
      notes: [
        "Setmana del dilluns 14/12/2026 al divendres 18/12/2026",
        "Fusteria Vall, SL · factura F-0912 · 1.210,00 € · venç dimarts 15/12 · transferència",
        "Neteges Clar, SCCL · factura 2026/388 · 484,00 € · venç dijous 17/12 · domiciliat (el carrega el banc)",
        "Lloguer del local · 1.850,00 € · divendres 18/12 · domiciliat",
        "Transports Mir, SL · factura 731 · 302,50 € · reclamada per un error d'import: no es paga fins que enviïn l'abonament",
        "La previsió és interna: només per a gerència",
      ],
      draftTitle: "PREVISIÓ DE PAGAMENTS · SETMANA DEL 14/12",
      slots: [
        {
          text: "Dimarts 15/12: Fusteria Vall, SL, factura F-0912, 1.210,00 € per transferència.",
          keep: ["Fusteria Vall", "transferència"],
          matters: "Una transferència feta no es desfà amb un clic: l'import i la data s'han de comprovar abans.",
          yours: "Contrastar cada pagament amb la factura i el venciment al programa.",
          wrong: [
            { text: "Dimarts 15/12: Fusteria Vall, SL, factura F-0912, 1.120,00 € per transferència.", error: "L'import és 1.210,00 €. El copilot ha intercanviat dues xifres, i una transferència de menys deixa la factura mig pagada.", kind: "xifra", keep: ["Fusteria Vall"] },
            { text: "Dijous 17/12: Fusteria Vall, SL, factura F-0912, 1.210,00 € per transferència.", error: "Venç el dimarts 15/12. Pagar-la dos dies tard pot suposar interessos de demora i un proveïdor molest.", kind: "data", keep: ["Fusteria Vall", "Dijous"] },
          ],
        },
        {
          text: "Dijous 17/12: Neteges Clar, SCCL, factura 2026/388, 484,00 €, domiciliat (no cal fer res).",
          keep: ["domiciliat"],
          matters: "Saber què es paga sol i què s'ha de pagar a mà evita pagar dues vegades.",
          yours: "Conèixer com es paga cada proveïdor.",
          wrong: [
            { text: "Dijous 17/12: Neteges Clar, SCCL, factura 2026/388, 484,00 €: cal fer-ne la transferència.", error: "Està domiciliat: el banc el carrega sol. Si a més en fas la transferència, la pagaràs dues vegades.", kind: "matis", keep: ["transferència"] },
            { text: "Dijous 17/12: Neteges Clar, SCCL, factura 2026/388, 448,00 €, domiciliat (no cal fer res).", error: "L'import és 484,00 €. Si apuntes 448,00 €, el saldo previst no quadrarà amb el càrrec real.", kind: "xifra", keep: ["domiciliat"] },
          ],
        },
        {
          text: "Divendres 18/12: lloguer del local, 1.850,00 €, domiciliat.",
          keep: ["lloguer"],
          matters: "La previsió serveix per saber si hi haurà prou diners al compte: cada línia hi compta.",
          yours: "Revisar que el saldo previst té sentit amb el que coneixes de l'empresa.",
          wrong: [
            { text: "Divendres 18/12: lloguer del local, 18.500,00 €, domiciliat.", error: "El lloguer és de 1.850,00 €. Un zero de més canvia la previsió de tresoreria de dalt a baix.", kind: "xifra", keep: ["lloguer"] },
            { text: "Divendres 18/12: lloguer del local, 1.850,00 €, domiciliat, i les nòmines de desembre.", error: "Les nòmines no són al llistat d'aquesta setmana. El copilot ha afegit un pagament habitual de final de mes que aquí no toca i que infla la previsió.", kind: "invencio", keep: ["lloguer", "nòmines"] },
          ],
        },
        {
          text: "Transports Mir, SL, factura 731: retinguda fins que enviïn l'abonament per l'error d'import.",
          keep: ["retinguda", "abonament"],
          matters: "Les excepcions (reclamacions, retencions) són el que més fàcilment es perd quan algú resumeix.",
          yours: "Recordar per què una factura està aturada i qui l'ha de desbloquejar.",
          wrong: [
            { text: "Transports Mir, SL, factura 731, 302,50 €: es paga el dimarts 15/12 per transferència.", error: "Aquesta factura està reclamada i no es paga fins que arribi l'abonament. El copilot ha posat a pagar una factura que algú havia aturat.", kind: "decisio", keep: ["paga"] },
            { text: "Transports Mir, SL, factura 731: anul·lada.", error: "No està anul·lada: està retinguda fins que arribi l'abonament. Si l'anul·les, el deute desapareix dels llibres però no de la realitat.", kind: "matis", keep: ["anul·lada"] },
          ],
        },
        {
          text: "Total a pagar per transferència aquesta setmana: 1.210,00 €.",
          keep: ["transferència"],
          matters: "El total decideix si es pot pagar tot o cal ajornar alguna cosa.",
          yours: "Sumar amb el full de càlcul o el programa, mai amb la IA.",
          wrong: [
            { text: "Total a pagar per transferència aquesta setmana: 3.544,00 €.", error: "Per transferència només hi ha la factura de Fusteria Vall (1.210,00 €). El copilot ha sumat també els domiciliats (484,00 € i 1.850,00 €), que ja carrega el banc.", kind: "xifra", keep: ["transferència"] },
            { text: "Total a pagar per transferència aquesta setmana: 1.512,50 €.", error: "1.512,50 € inclou la factura retinguda de Transports Mir. Per transferència només toca pagar 1.210,00 €.", kind: "xifra", keep: ["transferència"] },
          ],
        },
        {
          text: "Per a: gerència, per aprovar-la.",
          keep: ["gerència"],
          matters: "Una previsió de pagaments revela la situació financera de l'empresa i les condicions d'altres empreses.",
          yours: "Decidir qui pot veure informació financera.",
          wrong: [
            {
              text: "Per a: gerència i tots els proveïdors de la llista, perquè sàpiguen quan cobraran.",
              error: "La previsió és interna. Enviar-la als proveïdors exposa què es paga a cadascú, què es reté i la tresoreria de l'empresa.",
              kind: "destinatari",
              keep: ["proveïdors"],
            },
          ],
        },
      ],
      tip: "Si demanes a una IA que ordeni pagaments, dona-li el llistat sense comptes bancaris i demana-li: «No sumis res i no canviïs cap import ni cap data». Els totals, al full de càlcul.",
      practised: ["revisarIA", "precisio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Redactar un recordatori amable de pagament a un client", lane: "ia", why: "És un text de tràmit. Tu hi poses la factura, l'import i la data, i el repasses." },
    { task: "Explicar amb paraules senzilles què és una factura rectificativa", lane: "ia", why: "La IA explica bé conceptes generals. Si l'has d'aplicar, comprova-ho amb la norma o amb la gestoria." },
    { task: "Fer una plantilla de correu per demanar les factures que falten", lane: "ia", why: "Una plantilla amb buits és fàcil per a la IA; les dades les omples tu." },
    { task: "Detectar possibles factures duplicades en un llistat llarg", lane: "junts", why: "La IA pot assenyalar candidates; tu confirmes cadascuna al programa abans de tocar res." },
    { task: "Preparar la carta per reclamar un deute vençut", lane: "junts", why: "La IA fa l'esborrany; el to, els imports i les conseqüències les decideixes tu (o qui en tingui la responsabilitat)." },
    { task: "Calcular els interessos de demora d'una factura", lane: "jo", why: "La IA no calcula de manera fiable: es fa amb el full de càlcul o el programa, i ho revises tu." },
    { task: "Decidir si s'ajorna un pagament quan no hi ha prou saldo", lane: "jo", why: "És una decisió amb conseqüències per a l'empresa i per a un proveïdor." },
    { task: "Revisar les nòmines abans d'enviar-les al banc", lane: "jo", why: "Són dades personals i confidencials, i un error afecta el sou d'una persona." },
  ],
  prompts: [
    {
      task: "Vols que la IA t'ajudi a escriure un recordatori de pagament a un client.",
      options: [
        {
          text: "Escriu un recordatori breu i cordial: factura 2026-305, 726,00 €, vençuda el 30/11. Demana quan la pagaran. No parlis d'interessos ni d'accions legals.",
          best: true,
          why: "Dades exactes, to i límits: no amenaçarà amb el que ningú no ha decidit.",
        },
        { text: "Escriu un recordatori contundent perquè pagui ja.", why: "Sense dades i amb aquest to, la IA pot amenaçar amb conseqüències que l'empresa no ha decidit." },
        { text: "T'enganxo tot l'historial de factures del client: fes-li un recordatori.", why: "La IA no necessita tot l'historial: dona-li només la factura pendent." },
      ],
    },
    {
      task: "Has de comptabilitzar una operació que no has fet mai.",
      options: [
        { text: "Comptabilitza'm aquesta factura i dona'm els assentaments definitius.", why: "La IA et donarà assentaments amb molta seguretat, encara que siguin incorrectes. La responsabilitat seria teva." },
        {
          text: "Explica'm com es comptabilitza normalment una factura amb recàrrec d'equivalència, amb un exemple de xifres inventades, i digues-me quin apartat de la norma ho regula perquè ho comprovi.",
          best: true,
          why: "Fas servir la IA per entendre, amb un exemple fictici i una font per verificar-ho.",
        },
        { text: "Què és el recàrrec d'equivalència?", why: "Et respondrà, però sense dir-te on comprovar-ho ni si s'aplica al teu cas." },
      ],
    },
    {
      task: "Tens 200 moviments bancaris i vols trobar els que no estan conciliats.",
      options: [
        { text: "Concilia'm el banc.", why: "Massa vague: no sap amb què comparar ni què ha de fer amb les diferències." },
        { text: "Digues-me quins moviments estan malament i corregeix-los.", why: "La IA no ha de corregir apunts: només t'ha d'ajudar a trobar on mirar." },
        {
          text: "Compara aquestes dues llistes (moviments del banc i apunts del programa, sense noms de persones) i fes una taula amb els que no tinguin parella per import i data. No sumis ni corregeixis res.",
          best: true,
          why: "Una feina mecànica i comprovable, sense dades personals; la decisió de què fer és teva.",
        },
      ],
    },
  ],
};
