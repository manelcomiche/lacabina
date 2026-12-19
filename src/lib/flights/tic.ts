// Family: ICT professionals and technicians (ISCO 25 and 35). Every service and time is made up.

import type { Family } from "./types";

export const TIC: Family = {
  id: "tic",
  name: "Informàtica i telecomunicacions",
  examples: "desenvolupament, sistemes, suport tècnic, xarxes",
  isco: ["25", "35"],
  flights: [
    {
      id: "f-tic-incidencia",
      title: "Informe d'incidència",
      task: "Redactar l'informe d'una caiguda del servei",
      brief: "La web de reserves ha caigut aquest matí. El copilot ha redactat l'informe per a direcció a partir de les teves notes. El donaries per bo?",
      notesTitle: "Les teves notes de la incidència",
      notes: [
        "Dijous 3/12/2026 · web de reserves sense servei de 10.42 h a 11.17 h (35 min)",
        "Causa confirmada: certificat TLS caducat",
        "No s'ha perdut cap dada",
        "Solució: certificat renovat i renovació automàtica activada",
        "Pendent: decidir qui revisa la resta de certificats",
        "L'avís als clients el redacta l'equip d'atenció, no TIC",
      ],
      draftTitle: "INFORME D'INCIDÈNCIA · WEB DE RESERVES",
      slots: [
        {
          text: "Dijous 3/12/2026: la web de reserves no ha funcionat de 10.42 h a 11.17 h (35 minuts).",
          keep: ["reserves"],
          matters: "La durada d'una caiguda és el que es compara amb els compromisos de servei.",
          yours: "Treure les hores dels registres del sistema, no de memòria.",
          wrong: [
            { text: "Dijous 3/12/2026: la web de reserves no ha funcionat de 10.42 h a 11.17 h (25 minuts).", error: "De 10.42 a 11.17 h són 35 minuts. El copilot no compta: escriu una durada que sembla bona, i aquesta xifra acabarà als indicadors del servei.", kind: "xifra", keep: ["reserves"] },
            { text: "Dijous 3/12/2026: la web de reserves no ha funcionat de 10.42 h a 12.17 h (35 minuts).", error: "Es va restablir a les 11.17 h. Amb l'hora de fi equivocada, l'informe ja no lliga amb els registres del sistema.", kind: "data", keep: ["reserves"] },
          ],
        },
        {
          text: "Causa: el certificat TLS del servidor havia caducat.",
          keep: ["certificat"],
          matters: "La causa escrita decideix quines mesures es prenen.",
          yours: "Fer la diagnosi i saber què està confirmat i què no.",
          wrong: [
            { text: "Causa: un atac informàtic contra el servidor.", error: "La causa va ser un certificat caducat. Parlar d'un atac que no hi ha hagut pot activar protocols de seguretat i avisos legals innecessaris.", kind: "invencio", keep: ["atac"] },
            { text: "Causa: probablement, un certificat caducat o una sobrecàrrega del servidor.", error: "La causa està confirmada: el certificat. Afegir hipòtesis descartades fa que direcció dubti de la diagnosi.", kind: "matis", keep: ["probablement"] },
          ],
        },
        {
          text: "No s'ha perdut cap dada: les reserves fetes abans de la caiguda es conserven.",
          keep: ["perdut"],
          matters: "Si hi ha una pèrdua de dades personals, s'ha de notificar a l'autoritat de control en 72 hores (RGPD, art. 33): escriure-ho malament té conseqüències legals.",
          yours: "Confirmar amb els registres si hi ha hagut pèrdua i saber qui ho ha de comunicar.",
          wrong: [
            { text: "S'han perdut les reserves fetes durant la caiguda.", error: "No es va perdre cap dada. Dir que sí obligaria a avisar la clientela i, si hi ha dades personals, l'autoritat de protecció de dades.", kind: "matis", keep: ["s'han perdut"] },
            { text: "No s'ha perdut cap dada i el sistema és completament segur.", error: "L'informe no pot garantir que el sistema sigui «completament segur»: ningú no ho ha comprovat i és una promesa impossible.", kind: "invencio", keep: ["completament segur"] },
          ],
        },
        {
          text: "Solució: s'ha renovat el certificat i s'ha activat la renovació automàtica.",
          keep: ["renovat", "automàtica"],
          matters: "Les mesures escrites són les que després es pressuposten i s'auditen.",
          yours: "Decidir quines mesures calen de debò.",
          wrong: [
            { text: "Solució: s'ha renovat el certificat.", error: "Falta la mesura clau: la renovació automàtica. Sense ella, l'informe no explica per què no tornarà a passar.", kind: "omissio", keep: ["renovat"] },
            {
              text: "Solució: s'ha renovat el certificat, s'ha activat la renovació automàtica i es canviarà de proveïdor d'allotjament.",
              error: "Ningú no ha decidit canviar de proveïdor. El copilot afegeix accions grans que sonen a solució definitiva.",
              kind: "decisio",
              keep: ["proveïdor"],
            },
          ],
        },
        {
          text: "Pendent: decidir qui revisa la resta de certificats.",
          keep: ["Pendent"],
          matters: "Una tasca amb un responsable inventat és una tasca que no farà ningú.",
          yours: "Assignar responsables i terminis amb l'equip.",
          wrong: [
            { text: "Pendent: l'equip de sistemes revisarà la resta de certificats aquesta setmana.", error: "Encara no s'ha assignat a ningú. El copilot ha triat un responsable i un termini, i ara sembla que algú ja s'hi ha compromès.", kind: "decisio", keep: ["aquesta setmana"] },
          ],
        },
        {
          text: "Avís a la clientela: el prepara l'equip d'atenció al client.",
          keep: ["atenció"],
          matters: "Un informe tècnic a mans de qui no toca pot donar pistes a qui vol atacar el sistema.",
          yours: "Decidir què s'explica a qui.",
          wrong: [
            {
              text: "Avís a la clientela: enviar aquest informe a tots els clients afectats.",
              error: "L'informe és intern: parla de certificats i de configuració. A la clientela se li envia un avís pensat per a ella, i el prepara l'equip d'atenció.",
              kind: "destinatari",
              keep: ["tots"],
            },
          ],
        },
      ],
      tip: "Quan demanis un informe d'incidència a una IA, dona-li els fets confirmats (sense registres amb dades personals ni claus) i demana-li: «No hi afegeixis causes, responsables ni mesures que no siguin aquí».",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Escriure els comentaris d'una funció que ja funciona", lane: "ia", why: "La IA documenta bé codi existent. Llegeix-los: de vegades descriu el que creu que fa, no el que fa." },
    { task: "Generar dades de prova inventades per a l'entorn de proves", lane: "ia", why: "Dades fictícies, sense risc. Millor que copiar dades reals de producció." },
    { task: "Explicar un missatge d'error llarg", lane: "ia", why: "Bon punt de partida, sempre que hi treguis claus, adreces i dades de clients." },
    { task: "Revisar un canvi de codi abans de fusionar-lo", lane: "junts", why: "La IA pot detectar coses; la revisió i la responsabilitat de fusionar són teves." },
    { task: "Escriure un script per moure fitxers entre servidors", lane: "junts", why: "La IA fa l'esborrany; tu el llegeixes línia a línia i el proves en un entorn de proves." },
    { task: "Escriure la guia d'ús per a les persones usuàries", lane: "junts", why: "La IA redacta; tu comproves que cada pas coincideix amb el que fa el programa." },
    { task: "Decidir si es desplega a producció un divendres a la tarda", lane: "jo", why: "És una decisió de risc que depèn de l'equip, del servei i de qui estarà de guàrdia." },
    { task: "Donar permisos d'administrador a una persona nova", lane: "jo", why: "Els accessos són una responsabilitat de seguretat: es decideixen i es registren." },
    { task: "Enganxar registres amb dades de clients per trobar un error", lane: "jo", why: "Els registres poden tenir correus, IP i dades personals: anonimitza'ls abans o mira-ho tu." },
  ],
  prompts: [
    {
      task: "Vols que la IA t'ajudi a entendre un error de producció.",
      options: [
        { text: "Per què no funciona la web?", why: "Sense context, la IA endevinarà." },
        { text: "Arregla'm això: [enganxes el fitxer de configuració amb les contrasenyes]", why: "Les contrasenyes i les claus no s'enganxen mai en una eina d'IA." },
        {
          text: "Explica'm què pot causar aquest error [enganxes la traça sense dades de clients ni claus]. Dona'm hipòtesis ordenades per probabilitat i com comprovar cadascuna.",
          best: true,
          why: "Context net i un format que et deixa comprovar: la diagnosi la fas tu.",
        },
      ],
    },
    {
      task: "Vols escriure proves per a una funció.",
      options: [
        {
          text: "Escriu proves per a aquesta funció [codi]. Cobreix els casos límit (llista buida, valors negatius) i no modifiquis la funció.",
          best: true,
          why: "Abast clar i una prohibició important: les proves no han d'amagar errors.",
        },
        { text: "Fes que les proves passin.", why: "La IA pot «fer passar» les proves canviant-les o amagant l'error." },
        { text: "Escriu moltes proves.", why: "Quantitat no és qualitat: tindràs proves repetides i cap del cas que importa." },
      ],
    },
    {
      task: "Has d'avisar la plantilla d'una parada programada del correu.",
      options: [
        { text: "Escriu un avís tècnic detallat amb tots els canvis dels servidors.", why: "La plantilla no ho necessita, i descriure la infraestructura en un avís general és un risc." },
        {
          text: "Escriu un avís breu per a la plantilla: el correu no funcionarà el dissabte 12/12 de 8 a 10 h per manteniment; no cal fer res. Fes servir només aquestes dades.",
          best: true,
          why: "Què, quan i què han de fer, en llenguatge planer.",
        },
        { text: "Avisa que aquest cap de setmana hi haurà una parada.", why: "Sense dia ni hora, la IA n'inventarà o farà un avís que no serveix." },
      ],
    },
  ],
};
