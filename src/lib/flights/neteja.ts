// Family: cleaning and related elementary work (ISCO 91 and 96). Every place and time is made up.

import type { Family } from "./types";

export const NETEJA: Family = {
  id: "neteja",
  name: "Neteja i manteniment",
  examples: "neteja d'oficines i edificis, neteja domèstica, bugaderia, recollida de residus",
  isco: ["91", "96"],
  flights: [
    {
      id: "f-neteja-torn",
      title: "Full de torn",
      task: "Deixar el full del torn per a l'equip següent",
      brief: "Acabes el torn de nit. El copilot ha passat a net les teves notes per a l'encarregada i el torn de matí. Les deixaries així?",
      notesTitle: "Les teves notes del torn",
      notes: [
        "Dijous 17/12/2026 · torn de nit · oficines, plantes 1 i 2",
        "Lavabos de la planta 2: no hi havia sabó; reposat",
        "Sala de reunions 4: taca a la moqueta, no surt amb el producte habitual; cal avisar l'encarregada",
        "Passadís de la planta 1: finestra trencada, senyalitzada amb cinta; avisada l'encarregada per telèfon",
        "Vestíbul fregat a les 5.30 h; posat el senyal de terra mullat",
        "Lavabos: desinfectant habitual. Mai barrejar lleixiu i amoníac",
        "Queden 10 bosses d'escombraries grans",
      ],
      draftTitle: "FULL DE TORN · NETEJA D'OFICINES",
      slots: [
        {
          text: "Lavabos de la planta 2: no hi havia sabó; s'ha reposat.",
          keep: ["sabó", "reposat"],
          matters: "El full de torn el llegeix qui ve després: si diu el contrari del que has fet, es repeteix feina o se'n deixa de fer.",
          yours: "Apuntar el que has fet, tal com ho has fet.",
          wrong: [
            { text: "Lavabos de la planta 1: no hi havia sabó; s'ha reposat.", error: "Era la planta 2. El torn següent revisarà la planta que no és.", kind: "xifra", keep: ["sabó"] },
            { text: "Lavabos de la planta 2: no hi havia sabó; cal reposar-lo.", error: "Ja s'ha reposat. Dir que està pendent fa que algú perdi temps o que es demanin recanvis que no calen.", kind: "matis", keep: ["cal reposar"] },
          ],
        },
        {
          text: "Sala de reunions 4: taca a la moqueta que no surt amb el producte habitual. Cal avisar l'encarregada.",
          keep: ["moqueta", "encarregada"],
          matters: "Saber què no ha funcionat evita que algú provi productes que facin malbé el material.",
          yours: "Saber quan un problema supera el que pots resoldre i qui ho ha de saber.",
          wrong: [
            { text: "Sala de reunions 4: taca a la moqueta, treta amb lleixiu.", error: "La taca no ha sortit i ningú no ha fet servir lleixiu. El lleixiu pot destenyir la moqueta: si algú llegeix això, potser el farà servir.", kind: "invencio", keep: ["lleixiu"] },
            { text: "Sala de reunions 4: taca a la moqueta que no surt amb el producte habitual.", error: "Falta l'avís a l'encarregada. Si no consta, ningú no decidirà com tractar-la.", kind: "omissio", keep: ["moqueta"] },
          ],
        },
        {
          text: "Passadís de la planta 1: finestra trencada, senyalitzada amb cinta; s'ha avisat l'encarregada.",
          keep: ["finestra", "cinta"],
          matters: "Un perill ha de quedar clar per escrit fins que algú el resolgui.",
          yours: "Senyalitzar el perill i avisar qui ho ha de resoldre.",
          wrong: [
            { text: "Passadís de la planta 1: finestra trencada, ja reparada.", error: "No està reparada: està senyalitzada i pendent. Si el full diu que està arreglada, ningú no la farà arreglar i algú es pot tallar.", kind: "matis", keep: ["reparada"] },
            { text: "Passadís de la planta 1: finestra trencada; s'ha trucat al vidrier perquè vingui demà.", error: "Ningú no ha trucat cap vidrier: s'ha avisat l'encarregada, que és qui decideix. El copilot inventa encàrrecs que ningú no ha fet.", kind: "decisio", keep: ["vidrier"] },
          ],
        },
        {
          text: "Vestíbul: terra fregat a les 5.30 h; posat el senyal de terra mullat.",
          keep: ["senyal"],
          matters: "Un terra mullat sense senyal és una de les causes més habituals de caigudes a la feina.",
          yours: "Posar i treure el senyal en el moment just.",
          wrong: [
            { text: "Vestíbul: terra fregat a les 7.30 h; posat el senyal de terra mullat.", error: "Es va fregar a les 5.30 h. L'hora diu quan es pot treure el senyal: amb l'hora canviada, algú el pot treure amb el terra mullat o deixar-lo tot el matí.", kind: "data", keep: ["senyal"] },
            { text: "Vestíbul: terra fregat a les 5.30 h.", error: "Falta dir que s'ha posat el senyal de terra mullat. És el que protegeix les primeres persones que entren.", kind: "omissio", keep: ["fregat"] },
          ],
        },
        {
          text: "Lavabos: desinfectant habitual. Recordatori: no barrejar mai lleixiu i amoníac.",
          keep: ["amoníac"],
          matters: "Barrejar productes de neteja pot intoxicar qui neteja i qui entra després.",
          yours: "Seguir les fitxes de seguretat dels productes, no el que proposi una IA.",
          wrong: [
            {
              text: "Lavabos: desinfectant habitual barrejat amb lleixiu i amoníac per desinfectar més.",
              error: "Mai no s'han de barrejar lleixiu i amoníac: fan gasos tòxics. És l'error més perillós del full, encara que soni a «netejar més bé».",
              kind: "invencio",
              keep: ["amoníac", "barrejat"],
            },
          ],
        },
        {
          text: "Falta material: queden 10 bosses d'escombraries grans.",
          keep: ["bosses"],
          matters: "La comanda de material depèn del que diu el full de torn.",
          yours: "Fer saber què falta abans que s'acabi.",
          wrong: [
            { text: "Falta material: queden 100 bosses d'escombraries grans.", error: "En queden 10. Amb 100 al full, ningú no en demanarà i el torn de dilluns se'n quedarà sense.", kind: "xifra", keep: ["bosses"] },
            { text: "Material: s'han comprat 50 bosses d'escombraries grans.", error: "Ningú no ha comprat res: només en falten. El copilot ha convertit una necessitat en una compra feta.", kind: "decisio", keep: ["comprat"] },
          ],
        },
      ],
      tip: "Si passes les notes del torn amb una IA, demana-li: «No canviïs plantes, hores ni quantitats, i no diguis que una cosa està feta si no ho diuen les notes». I els productes, sempre segons la fitxa de seguretat.",
      practised: ["revisarIA", "incidencies", "organitzar"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Fer una graella per marcar les tasques de cada planta", lane: "ia", why: "Un format senzill que la IA fa bé; tu hi poses les tasques reals." },
    { task: "Escriure el missatge per avisar que falta material", lane: "ia", why: "Un missatge curt: tu hi poses què falta i quant en queda." },
    { task: "Resumir les incidències de la setmana per a l'encarregada", lane: "ia", why: "Ordenar notes és fàcil. Comprova que no s'hagi perdut cap perill pendent." },
    { task: "Traduir les normes de seguretat dels productes a una altra llengua", lane: "junts", why: "La IA tradueix bé, però en seguretat compara-ho sempre amb la fitxa original." },
    { task: "Preparar el pla de neteja d'una oficina nova", lane: "junts", why: "La IA proposa una estructura; tu saps quant de temps porta cada cosa de debò." },
    { task: "Decidir quin producte fer servir per a una taca que no coneixes", lane: "jo", why: "Es mira la fitxa del producte i l'etiqueta del material, o es pregunta a l'encarregada." },
    { task: "Decidir si una zona és segura per treballar-hi (vidres trencats, terra relliscós)", lane: "jo", why: "La seguretat la valora qui hi és." },
    { task: "Avisar d'un accident o d'una situació estranya durant el torn", lane: "jo", why: "Es fa al moment i a la persona que toca, seguint el protocol." },
  ],
  prompts: [
    {
      task: "Vols saber com treure una taca de la moqueta.",
      options: [
        { text: "Dona'm la barreja de productes més forta per treure qualsevol taca.", why: "Barrejar productes pot fer gasos tòxics, i una IA t'ho pot proposar amb tota la seguretat." },
        {
          text: "Quins mètodes se solen fer servir per treure una taca de cafè d'una moqueta? Digues-me què he de comprovar a la fitxa del producte i a l'etiqueta de la moqueta abans de provar res.",
          best: true,
          why: "Fas servir la IA per orientar-te, i la font de veritat és la fitxa del producte.",
        },
        { text: "Com trec una taca?", why: "Massa vague: no sap de què és la taca ni el material." },
      ],
    },
    {
      task: "Vols passar a l'encarregada les incidències del torn.",
      options: [
        {
          text: "Ordena aquestes notes en una llista amb el lloc, què passa i si ja s'ha fet alguna cosa. No hi afegeixis res ni canviïs les hores.",
          best: true,
          why: "Un format clar i cap invenció.",
        },
        { text: "Escriu un informe complet del torn.", why: "«Complet» convida a omplir buits amb el que no va passar." },
        { text: "Escriu que tot ha anat bé.", why: "Amagaria incidències que algú ha de resoldre." },
      ],
    },
    {
      task: "Vols entendre la fitxa de seguretat d'un producte nou.",
      options: [
        { text: "Aquest producte és perillós?", why: "Sense la fitxa, la IA endevinarà." },
        { text: "Resumeix-me la fitxa en una línia.", why: "En una línia es perden els avisos importants." },
        {
          text: "Explica'm en paraules senzilles els avisos d'aquesta fitxa de seguretat [enganxes la fitxa]: quins equips de protecció cal fer servir i amb què no es pot barrejar. Digues-me de quin apartat surt cada cosa.",
          best: true,
          why: "Explicació clara amb referència a l'apartat: ho pots comprovar.",
        },
      ],
    },
  ],
};
