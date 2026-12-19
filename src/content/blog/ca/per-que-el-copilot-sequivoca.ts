import type { PostSource } from "../types";

// Examples are copied verbatim from src/lib/flights/administracio.ts (flights "Acta de reunió",
// "Registre de factura" and "Resposta a una clienta"). Counts per kind are the output of
// scripts/check-flights.mjs on 05/12/2026: update both if the repertoire changes.

export const post: PostSource = {
  key: "copilot-mistakes",
  lang: "ca",
  slug: "per-que-el-copilot-sequivoca",
  title: "Per què el copilot s'equivoca (i com detectar-ho)",
  description:
    "Els set tipus d'error que LaCabina planta als vols de pràctica, amb exemples reals, i com trobar-los abans d'enviar un text fet amb IA.",
  date: "2026-12-05",
  updated: "2026-12-05",
  author: "Manel Comiche",
  tags: ["copilot", "revisar la IA", "simulador"],
  body: [
    {
      type: "p",
      text: "Un copilot d'IA escriu textos que sonen bé, i aquest és justament el problema: un error ben redactat passa desapercebut. Al simulador de LaCabina, els vols de pràctica entrenen una cosa molt concreta: llegir un esborrany fet amb IA i trobar què no quadra amb les dades de partida.",
    },
    { type: "h2", text: "Per què passa" },
    {
      type: "p",
      text: "Un model de llenguatge escriu el text que li sembla més probable a partir de tot el que ha llegit abans. Quan li falta una dada, sovint l'omple amb una de versemblant en lloc de deixar-la en blanc. I quan ha de posar un número, l'escriu: no el calcula. Les explicacions dels vols ho resumeixen així:",
    },
    {
      type: "quote",
      text: "El copilot no calcula: escriu xifres plausibles.",
      source: "Explicació d'un error del vol «Registre de factura», al simulador de LaCabina.",
    },
    {
      type: "quote",
      text: "El copilot omple llistes amb el que sol aparèixer en altres actes.",
      source: "Explicació d'un error del vol «Acta de reunió», al simulador de LaCabina.",
    },
    {
      type: "p",
      text: "No és mala fe ni una avaria: és com funciona l'eina. Per això el text d'un copilot és un esborrany, i qui coneix el cas és qui el pot revisar.",
    },
    { type: "h2", text: "Els set tipus d'error dels vols" },
    {
      type: "p",
      text: "Els errors dels vols no els inventa la IA en directe. Surten d'un repertori escrit i revisat a mà: cada vol en tria tres a l'atzar, i el copilot només en pot reformular el text. Abans de mostrar-lo, es comprova que hi conservi les xifres i les paraules clau. Cada error té un tipus:",
    },
    {
      type: "figure",
      caption: "Errors plantats als vols de pràctica de LaCabina, per tipus: 176 variants en 17 vols, per a 13 famílies d'ocupacions.",
      table: {
        head: ["Tipus", "Què fa el copilot", "Variants"],
        rows: [
          ["Invenció", "Afegeix una dada, una persona, un import o una causa que no surt enlloc", "38"],
          ["Data", "Canvia un dia, una hora, un mes o un any, o el dia de la setmana", "34"],
          ["Xifra", "Intercanvia dígits, suma el que no toca o posa una xifra bona a la casella equivocada", "33"],
          ["Matís", "Canvia una paraula que canvia el sentit, o converteix un avís en un fet", "29"],
          ["Decisió", "Converteix un comentari en un acord o afegeix un compromís que ningú no ha pres", "20"],
          ["Omissió", "Es deixa una persona, un pas o una dada que calia", "14"],
          ["Destinatari", "Adreça el text o un document a qui no toca", "8"],
        ],
        numeric: [2],
      },
      source: "Repertori dels vols de pràctica de LaCabina, recompte del 5 de desembre de 2026.",
    },
    { type: "h2", text: "Tres exemples reals" },
    {
      type: "p",
      text: "Aquests tres casos són del vol d'administració i oficina, tal com són al repertori: el que deien les notes, el que va escriure el copilot i l'explicació que dona el vol.",
    },
    { type: "h3", text: "Una decisió que ningú no va prendre" },
    {
      type: "list",
      items: [
        [{ b: "Les notes:" }, " «Canvi de proveïdor de paper: en parlem, sense decidir»"],
        [{ b: "L'acta del copilot:" }, " «S'acorda canviar de proveïdor de paper a partir del mes vinent.»"],
        [
          { b: "L'explicació:" },
          " «Només es va comentar, no es va acordar. Convertir un comentari en acord és l'error més perillós d'una acta.»",
        ],
      ],
    },
    { type: "h3", text: "Una xifra que sembla bona" },
    {
      type: "list",
      items: [
        [{ b: "La factura:" }, " «Base imposable: 250,00 €», «IVA 21 %: 52,50 €», «Total: 302,50 €»"],
        [{ b: "El registre del copilot:" }, " «Total: 320,50 €»"],
        [{ b: "L'explicació:" }, " «250,00 + 52,50 = 302,50 €. El copilot no calcula: escriu xifres plausibles.»"],
      ],
    },
    { type: "h3", text: "Una paraula que canvia el termini" },
    {
      type: "list",
      items: [
        [{ b: "El que saps del cas:" }, " «Arribarà al compte en 3–5 dies hàbils»"],
        [{ b: "La resposta del copilot:" }, " «Els rebrà al compte en un termini de 3 a 5 dies naturals.»"],
        [{ b: "L'explicació:" }, " «Són dies hàbils, no naturals: el copilot ha canviat una paraula que canvia el termini real.»"],
      ],
    },
    { type: "h2", text: "Com detectar-ho a la feina" },
    {
      type: "list",
      items: [
        [{ b: "Compara amb la font, no amb la memòria." }, " Dates, imports i números de document, contra les notes, la factura o el programa de facturació."],
        [{ b: "Els càlculs, al full de càlcul." }, " Si el text porta una suma, un percentatge o un termini en dies, refés-lo amb una eina que calculi."],
        [{ b: "Busca el que sobra." }, " Assistents, encàrrecs, descomptes o terminis que no eren a les notes solen ser invencions."],
        [{ b: "Llegeix els verbs." }, " «S'acorda», «es paguen» o «la trucarem» comprometen algú: comprova que algú ho hagi decidit."],
        [{ b: "Data i dia de la setmana, junts." }, " Si no coincideixen al calendari, alguna de les dues és falsa."],
        [{ b: "Mira a qui va." }, " Un document enviat a qui no toca no es pot desfer."],
      ],
    },
    {
      type: "p",
      text: "També ajuda demanar-li al copilot que no ompli els buits. El vol de l'acta acaba amb aquest consell:",
    },
    {
      type: "quote",
      text: "No afegeixis res que no sigui a les notes i marca amb [?] el que no estigui clar",
      source: "Consell del vol «Acta de reunió», al simulador de LaCabina.",
    },
    {
      type: "callout",
      title: "Sense nota",
      text: "Els vols de pràctica no donen nota, aprovat ni certificat. Serveixen per agafar l'hàbit de revisar, i a l'informe de cada vol hi ha per què importa l'error en aquella feina i què continua sent teu.",
    },
    {
      type: "stage",
      href: "/vol",
      label: "Fes un vol de pràctica",
      text: "Revisa un esborrany del copilot amb situacions de la teva família d'ocupacions i marca el que no quadra.",
    },
  ],
  disclosure: "Text redactat amb ajuda d'IA i revisat pel titular.",
};
