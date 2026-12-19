import type { PostSource } from "../types";

// Based on /privacitat, /transparencia-ia and fase3/guia-orientadors/guia-orientadors.md
// (section 2). Nothing here may promise more than those pages: keep them in sync.

export const post: PostSource = {
  key: "what-lacabina-does-not-do",
  lang: "ca",
  slug: "que-no-fa-lacabina",
  title: "Què no fa LaCabina",
  description:
    "Sense comptes, sense notes ni rànquings, amb el recorregut al teu dispositiu i cap xifra calculada per una IA. Què no fa LaCabina, i què surt del navegador.",
  date: "2026-12-05",
  updated: "2026-12-05",
  author: "Manel Comiche",
  tags: ["privacitat", "transparència", "Reglament d'IA"],
  body: [
    {
      type: "p",
      text: "Quan una eina parla de la IA i de la teva feina, és raonable preguntar què en fa, de tu i del que hi escrius. Aquí hi ha el que LaCabina no fa. No són promeses de futur: són decisions de disseny, i estan aplicades tècnicament a l'eina que ja funciona.",
    },
    { type: "h2", text: "No et demana cap compte" },
    {
      type: "p",
      text: "No cal registrar-se ni instal·lar res. No demana correu, empresa, edat ni currículum, i el nom és opcional. No hi ha comptes, ni accés per a organitzacions, ni enllaços públics: no hi ha cap via perquè un tercer consulti el que has fet.",
    },
    { type: "h2", text: "No et puntua ni et compara" },
    {
      type: "list",
      items: [
        "No hi ha notes, nivells ni rànquings de persones.",
        "Els exercicis del simulador i del taller no donen nota, aprovat ni certificat.",
        "Les rutes cap a altres ocupacions surten en ordre alfabètic: una ruta no és una recomanació, i l'eina no et diu quina és «la millor».",
        "No busca ofertes de feina ni t'aparella amb cap empresa.",
        "No demana ni dedueix el gènere, l'edat, la salut ni l'origen, i no els fa servir per calcular res.",
      ],
    },
    { type: "h2", text: "No prediu el teu futur" },
    {
      type: "p",
      text: [
        "Les lectures de la cabina són estimacions públiques sobre ",
        { b: "tasques" },
        ", no prediccions sobre tu ni sobre el teu lloc de feina. LaCabina no et diu si perdràs la feina, i cap pantalla no acaba en un diagnòstic.",
      ],
    },
    { type: "h2", text: "No guarda el teu recorregut" },
    {
      type: "p",
      text: "Tot el que fas al recorregut (tasques, competències, destinació, ruta, quadern de vol i perfil) es desa només al teu navegador. LaCabina no en té cap còpia. Ho pots descarregar o esborrar tot des del passaport, amb «Esborra-ho tot». No hi ha cookies, publicitat ni analítica de tercers.",
    },
    { type: "p", text: "El que sí que surt del dispositiu, i quan:" },
    {
      type: "list",
      items: [
        [
          { b: "El text que envies al copilot," },
          " només quan prems un dels seus botons. Abans d'enviar-lo veus què s'enviarà, i s'hi amaguen noms, correus, telèfons, DNI, IBAN i adreces. El servidor de LaCabina no el desa.",
        ],
        [{ b: "El codi de la teva ocupació," }, " si n'has triat una (per exemple, 5131), perquè el servidor hi afegeixi les tasques i competències públiques d'aquella ocupació."],
        [
          { b: "Comptadors anònims," },
          " per mesurar si l'eina funciona: cada fet suma 1 a un comptador del dia, sense cap text, nom, identificador, adreça IP ni hora, i de l'ocupació només la primera xifra del codi. Es poden desactivar a la ",
          { text: "política de privacitat", href: "/privacitat#comptadors" },
          ", i no compten res al recorregut d'exemple ni si el navegador demana no ser seguit.",
        ],
      ],
    },
    { type: "h2", text: "El text del copilot es processa a Europa" },
    {
      type: "p",
      text: "El copilot funciona amb models de llenguatge oberts de tercers (DeepSeek, GLM i Qwen) que Munito AI executa en servidors de la Unió Europea, sense conservar els textos ni fer-los servir per entrenar models. LaCabina no els entrena ni els modifica. Els textos del copilot es processen a l'Espai Econòmic Europeu.",
    },
    {
      type: "p",
      text: "Per ser exactes: el web passa per Cloudflare, una empresa dels Estats Units, que el protegeix d'atacs. Les peticions hi passen de camí cap al servidor, però no hi queden guardades. Si mai hagués d'accedir a dades des de fora de l'EEE, ho faria amb les garanties que preveu el RGPD.",
    },
    { type: "h2", text: "Cap xifra la calcula una IA" },
    {
      type: "list",
      items: [
        [
          { b: "Les lectures d'exposició" },
          " surten de fonts públiques fixades a una versió: l'OIT (Working Paper 140, 2025), Eloundou et al. (2024) per a l'ocupació pilot, i la classificació europea ESCO v1.2.1. Cada lectura porta la font a la vista.",
        ],
        [{ b: "Les competències i les rutes" }, " surten d'ESCO amb una regla fixa, explicada a la pantalla de rutes."],
        [{ b: "Els errors dels exercicis" }, " surten d'un repertori revisat a mà. La IA només en reformula el text."],
        [
          { b: "El copilot" },
          " entén el que escrius, explica i redacta. Cada resposta es comprova abans de mostrar-la (format, català i sense dades inventades); si no passa el control, es prova un altre model o es fa servir una resposta preparada.",
        ],
      ],
    },
    { type: "h2", text: "No substitueix ningú" },
    {
      type: "p",
      text: "LaCabina no substitueix l'orientació professional: és un pas previ o un suport, no un diagnòstic. No dona cap resultat a empreses ni a serveis públics, i no s'ha de fer servir per seleccionar, avaluar ni prendre decisions sobre persones treballadores.",
    },
    {
      type: "callout",
      title: "I els límits",
      text: "Els models d'IA s'equivoquen: poden ometre coses, inventar-ne o escriure amb errors, i el filtre que amaga dades personals no les detecta totes. Revisa sempre el que proposa el copilot, i no hi escriguis res confidencial.",
    },
    {
      type: "p",
      text: [
        "Els detalls són a la ",
        { text: "política de privacitat", href: "/privacitat" },
        ", a la fitxa d'",
        { text: "ús de la IA", href: "/transparencia-ia" },
        " i a la ",
        { text: "pàgina per a professionals d'orientació", href: "/professionals" },
        ", d'on es pot descarregar la guia en PDF.",
      ],
    },
    {
      type: "stage",
      href: "/",
      label: "Prova-la sense registre",
      text: "Un recorregut d'uns 20 minuts, al teu ritme. El que hi facis es queda al teu dispositiu.",
    },
  ],
  disclosure: "Text redactat amb ajuda d'IA i revisat pel titular.",
};
