// Family: teaching professionals (ISCO 23) and teachers' aides. Every school, date and price is made up.

import type { Family } from "./types";

export const ENSENYAMENT: Family = {
  id: "ensenyament",
  name: "Educació i formació",
  examples: "mestres, professorat, educació infantil, formació de persones adultes, monitoratge",
  isco: ["23", "5312", "3422"],
  flights: [
    {
      id: "f-ensenyament-sortida",
      title: "Nota a les famílies",
      task: "Avisar les famílies d'una sortida",
      brief: "Has de fer arribar a les famílies la nota de la sortida de 3r. El copilot l'ha redactat. L'enviaries?",
      notesTitle: "El que s'ha acordat a l'equip de cicle",
      notes: [
        "Per a: famílies de 3r (grups A i B)",
        "Sortida a un museu de ciències: dijous 10/12/2026",
        "Sortida de l'escola a les 9 h, tornada a les 16.30 h",
        "Preu: 12 € (autocar i entrada)",
        "Cal portar dinar de carmanyola i aigua",
        "Autorització signada abans del divendres 4/12",
        "Un infant té una al·lèrgia: la tutora ja ho sap. No va a la nota ni a la IA",
      ],
      draftTitle: "NOTA A LES FAMÍLIES DE 3R",
      slots: [
        {
          text: "Benvolgudes famílies de 3r:",
          keep: ["3r"],
          matters: "Una nota a qui no toca genera dubtes i trucades a tot el centre.",
          yours: "Decidir a quins grups va cada comunicació.",
          wrong: [
            { text: "Benvolgudes famílies de l'escola:", error: "La nota és només per a les famílies de 3r. Si arriba a tota l'escola, hi haurà famílies preguntant per una sortida que no és la seva.", kind: "destinatari", keep: ["escola"] },
          ],
        },
        {
          text: "El dijous 10 de desembre farem una visita a un museu de ciències.",
          keep: ["museu"],
          matters: "Les famílies han d'organitzar horaris i feina a partir d'aquesta data.",
          yours: "Comprovar la data amb la programació del centre.",
          wrong: [
            { text: "El dimarts 10 de desembre farem una visita a un museu de ciències.", error: "El 10/12/2026 és dijous. Amb el dia equivocat, hi haurà famílies que s'organitzaran per a un altre dia.", kind: "data", keep: ["dimarts"] },
            { text: "El dijous 17 de desembre farem una visita a un museu de ciències.", error: "La sortida és el dijous 10/12. El copilot ha mogut la data una setmana.", kind: "data", keep: ["museu"] },
          ],
        },
        {
          text: "Sortirem de l'escola a les 9 h i tornarem a les 16.30 h.",
          keep: ["tornarem"],
          matters: "Un horari de recollida equivocat deixa infants esperant o famílies a la porta.",
          yours: "Confirmar els horaris amb l'empresa d'autocars.",
          wrong: [{ text: "Sortirem de l'escola a les 9 h i tornarem a les 13.30 h.", error: "La tornada és a les 16.30 h. Hi haurà famílies que vindran a recollir els infants tres hores abans.", kind: "data", keep: ["tornarem"] }],
        },
        {
          text: "El preu és de 12 €, que inclou l'autocar i l'entrada.",
          keep: ["autocar"],
          matters: "El preu i el que inclou decideixen si una família pot assumir la sortida.",
          yours: "Pensar en les famílies que poden tenir dificultats i saber quins ajuts hi ha.",
          wrong: [
            { text: "El preu és de 21 €, que inclou l'autocar i l'entrada.", error: "El preu és 12 €. El copilot ha intercanviat les xifres, i per a algunes famílies 9 € de diferència importen.", kind: "xifra", keep: ["autocar"] },
            { text: "El preu és de 12 €, que inclou l'autocar, l'entrada i el dinar.", error: "El dinar no hi està inclòs: cal portar-lo de casa. Amb aquesta nota, hi haurà infants sense dinar.", kind: "invencio", keep: ["dinar"] },
          ],
        },
        {
          text: "Cal portar dinar de carmanyola i aigua.",
          keep: ["carmanyola"],
          matters: "D'aquesta línia depèn que els infants mengin aquell dia.",
          yours: "Revisar cada indicació pràctica pensant en el dia de la sortida.",
          wrong: [{ text: "No cal portar res: el museu ofereix el dinar.", error: "Cal portar dinar i aigua. Una nota que diu el contrari deixa els infants sense menjar tot el dia.", kind: "invencio", keep: ["museu"] }],
        },
        {
          text: "Retorneu l'autorització signada abans del divendres 4 de desembre.",
          keep: ["autorització"],
          matters: "Sense autorització signada, l'infant no pot sortir del centre: és responsabilitat de l'escola.",
          yours: "Fer el seguiment de les autoritzacions.",
          wrong: [
            { text: "L'autorització és opcional.", error: "L'autorització signada és obligatòria: sense ella, l'infant no pot sortir del centre. El copilot ha tret un requisit.", kind: "omissio", keep: ["opcional"] },
            { text: "Retorneu l'autorització signada abans del divendres 11 de desembre.", error: "El termini és el divendres 4/12. L'11/12 la sortida ja s'haurà fet.", kind: "data", keep: ["autorització"] },
          ],
        },
        {
          text: "Per a qualsevol dubte, parleu amb la tutora o el tutor del grup.",
          keep: ["tutor"],
          matters: "Les dades de salut dels infants estan especialment protegides.",
          yours: "Decidir què es comunica a qui, i com es protegeix l'alumnat.",
          wrong: [
            {
              text: "Per a qualsevol dubte, parleu amb la tutora o el tutor. Recordeu que un infant del grup té al·lèrgia als fruits secs.",
              error: "La informació de salut d'un infant no es posa en una nota per a totes les famílies, ni s'ha de donar a una eina d'IA. La tutora ja ho sap i ho gestiona.",
              kind: "destinatari",
              keep: ["al·lèrgia"],
            },
          ],
        },
      ],
      tip: "Per redactar notes a les famílies amb IA, dona-li només les dades de l'activitat (dia, horari, preu, què cal portar) i cap dada de l'alumnat. Demana-li: «Fes servir només aquestes dades i no hi afegeixis serveis».",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Generar 10 exercicis de pràctica de fraccions", lane: "ia", why: "La IA en fa de seguida. Resol-los tu abans: de vegades les solucions són errònies." },
    { task: "Redactar el recordatori d'una reunió de famílies", lane: "ia", why: "Un text de tràmit: tu hi poses dia, hora i lloc." },
    { task: "Proposar idees per a una activitat sobre el reciclatge", lane: "ia", why: "Generar idees és fàcil per a la IA; tu tries les que encaixen amb el teu grup." },
    { task: "Adaptar un text a lectura fàcil", lane: "junts", why: "La IA simplifica; tu comproves que no hagi canviat el sentit ni perdut res important." },
    { task: "Preparar una graella d'avaluació a partir dels criteris del currículum", lane: "junts", why: "La IA ordena; tu comproves que els criteris siguin els del currículum vigent." },
    { task: "Preparar una explicació amb exemples propers a l'alumnat", lane: "junts", why: "La IA proposa exemples; tu saps quins entendrà el teu grup." },
    { task: "Posar les notes finals de l'alumnat", lane: "jo", why: "Avaluar té conseqüències per a la vida de les persones: el Reglament d'IA ho considera d'alt risc. La decisió és teva." },
    { task: "Parlar amb una família d'un problema de convivència", lane: "jo", why: "Escolta, confiança i cura: no es delega." },
    { task: "Corregir amb IA redaccions que porten el nom de cada infant", lane: "jo", why: "No s'enganxen treballs identificats de l'alumnat en eines que el centre no ha autoritzat." },
  ],
  prompts: [
    {
      task: "Vols exercicis de reforç per a un infant que va més lent amb les multiplicacions.",
      options: [
        {
          text: "Fes 10 multiplicacions d'una xifra per dues xifres, de dificultat creixent, amb les solucions a part. És per a 3r de primària.",
          best: true,
          why: "Concret, adaptat al nivell i sense cap dada personal de l'infant.",
        },
        { text: "Fes exercicis per a la Laia, que té dislèxia i va endarrerida.", why: "Nom i una dada de salut d'una menor: no cal donar-les per obtenir uns exercicis." },
        { text: "Fes exercicis de mates.", why: "Massa vague: no sap el nivell ni el tema." },
      ],
    },
    {
      task: "Vols una nota per a les famílies sobre la festa de final de trimestre.",
      options: [
        { text: "Escriu una nota divertida per a la festa de Nadal.", why: "Sense dades, inventarà dia, hora i activitats." },
        {
          text: "Escriu una nota breu: la festa és el dimarts 22/12 a les 15 h al pati; les famílies hi poden venir; no cal portar res. Fes servir només aquestes dades.",
          best: true,
          why: "Totes les dades i la instrucció de no afegir-ne.",
        },
        { text: "Escriu una nota amb tots els detalls de la festa.", why: "«Tots els detalls» convida la IA a inventar-se'ls." },
      ],
    },
    {
      task: "Vols que la IA t'ajudi a corregir redaccions.",
      options: [
        { text: "Posa nota a aquestes 25 redaccions.", why: "Avaluar és responsabilitat docent, i la IA no coneix el teu grup ni els teus criteris." },
        {
          text: "Revisa aquesta redacció (sense nom) i assenyala les faltes d'ortografia i de concordança, sense reescriure-la ni posar-hi nota.",
          best: true,
          why: "La IA fa la part mecànica; la valoració és teva.",
        },
        { text: "Reescriu la redacció perquè quedi bé.", why: "Si la reescriu, ja no és la feina de l'infant i no hi veuràs què ha d'aprendre." },
      ],
    },
  ],
};
