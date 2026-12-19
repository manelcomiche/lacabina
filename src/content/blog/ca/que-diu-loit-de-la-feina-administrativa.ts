import { fmtNum } from "@/lib/i18n";
import { ILO_BANDS, iloLevel, iloOccupation, iloTask, type IloTaskKey, type Level } from "@/lib/instruments";
import type { PostSource } from "../types";

// The table is built from the pinned ILO extract (src/data/instruments.json, the same values as
// public/data/isco/4110.json), so it can never drift from what the cabin shows. Scores are
// printed exactly as published; the cabin rounds them to two decimals.
const TASKS: IloTaskKey[] = ["4110-1", "4110-2", "4110-3", "4110-4", "4110-5", "4110-6", "4110-7", "4110-8"];
const exact = (n: number) => String(n).replace(".", ",");
const OCC = iloOccupation("4110");
const LEVELS: Level[] = [1, 2, 3, 4];

export const post: PostSource = {
  key: "ilo-office-clerks",
  lang: "ca",
  slug: "que-diu-loit-de-la-feina-administrativa",
  title: "Què diu l'OIT de la feina administrativa?",
  description:
    "Les vuit tasques dels oficinistes generals (ISCO-08 4110) segons l'OIT, amb la puntuació d'exposició a la IA generativa de cada una i com llegir-la.",
  date: "2026-12-05",
  updated: "2026-12-05",
  author: "Manel Comiche",
  tags: ["OIT", "feina d'oficina", "dades obertes"],
  body: [
    {
      type: "p",
      text: "Quan es parla de la IA i la feina d'oficina, sovint se'n parla en bloc, com si la feina administrativa fos una sola cosa. Les dades públiques permeten una lectura més fina: no miren la feina sencera, sinó tasca per tasca.",
    },
    { type: "h2", text: "D'on surten les xifres" },
    {
      type: "p",
      text: [
        "L'Organització Internacional del Treball (OIT) va publicar el 2025 el ",
        { i: "Working Paper 140" },
        " (Gmyrek et al.), un índex mundial de l'exposició de les ocupacions a la IA generativa. Per a cada ocupació de quatre xifres de la classificació ISCO-08 descriu unes quantes tasques i dona a cada una una puntuació de 0 a 1.",
      ],
    },
    {
      type: "p",
      text: "LaCabina fa servir aquestes puntuacions tal com es publiquen, fixades a una versió concreta del fitxer de l'OIT. No les recalcula, no en fa mitjanes pròpies i no les barreja amb altres fonts. Per llegir-les, la mateixa OIT les agrupa en quatre franges:",
    },
    { type: "list", items: LEVELS.map((l) => [{ b: ILO_BANDS[l].name }, `: ${ILO_BANDS[l].range}`]) },
    { type: "h2", text: "Les vuit tasques dels oficinistes generals" },
    {
      type: "p",
      text: `L'ocupació ISCO-08 4110, «${OCC.ca.toLowerCase()}», és l'ocupació pilot de LaCabina. L'OIT hi descriu ${OCC.tasks} tasques. Aquestes són, en l'ordre en què les numera l'OIT, amb la puntuació exacta que publica:`,
    },
    {
      type: "figure",
      caption: "Tasques de l'ocupació ISCO-08 4110 (oficinistes generals) i puntuació d'exposició a la IA generativa, de 0 a 1.",
      table: {
        head: ["Tasca", "Puntuació", "Franja de l'OIT"],
        rows: TASKS.map((k) => {
          const t = iloTask(k);
          return [t.ca, exact(t.score), ILO_BANDS[iloLevel(t.score)].name];
        }),
        numeric: [1],
      },
      source:
        "OIT, Working Paper 140 (2025), Gmyrek et al., CC BY 4.0. Traducció de les tasques: LaCabina (pròpia, no oficial). A la cabina de LaCabina les puntuacions es mostren arrodonides a dues xifres.",
    },
    { type: "h2", text: "Què s'hi veu" },
    {
      type: "list",
      items: [
        [{ b: "Set de les vuit tasques són a la franja mitjana" }, ", de 0,50 a 0,74. Cap tasca no arriba a la franja alta."],
        [
          "La puntuació més alta és la de «",
          iloTask("4110-8").ca,
          `» (${exact(iloTask("4110-8").score)}), i la segona, «`,
          iloTask("4110-7").ca,
          `» (${exact(iloTask("4110-7").score)}).`,
        ],
        ["La més baixa és «", iloTask("4110-2").ca, `» (${exact(iloTask("4110-2").score)}), l'única de la franja baixa.`],
        [
          `Per a l'ocupació sencera, l'OIT publica una mitjana de ${fmtNum(OCC.mean, "ca")} amb una desviació de ${fmtNum(OCC.sd, "ca")}, i la classifica al `,
          { b: OCC.categoryCa },
          ". De les 427 ocupacions que puntua l'OIT, 13 són en aquest gradient (recompte de LaCabina sobre els fitxers de l'OIT).",
        ],
      ],
    },
    {
      type: "p",
      text: "Pot semblar contradictori que l'ocupació sigui al gradient més alt i que cap tasca no arribi a la franja alta. Són dues mesures diferents: la franja parla d'una tasca, i el gradient és la classificació que fa l'OIT de l'ocupació sencera. LaCabina les mostra totes dues tal com es publiquen, sense combinar-les.",
    },
    { type: "h2", text: "Com llegir-ho, i com no" },
    {
      type: "p",
      text: "Una puntuació alta vol dir que la tasca té molt potencial d'assistència de la IA generativa. No diu que la tasca hagi de desaparèixer, ni res de la persona que la fa, ni de la seva empresa.",
    },
    {
      type: "list",
      items: [
        [{ b: "Llegeix tasques, no persones." }, " Ningú no fa només una tasca, i el que hi aporta cadascú no surt a la llista."],
        [{ b: "No és una predicció." }, " Són estimacions públiques sobre tasques, no un pronòstic sobre un lloc de feina concret."],
        [{ b: "És una lectura mundial." }, " L'índex de l'OIT es fa per a tot el món: no descriu el mercat de treball català."],
        [
          { b: "Una ocupació és un grup ampli." },
          " «Oficinistes generals» inclou moltes feines d'oficina diferents, i moltes persones que fan feina administrativa trobaran una ocupació ISCO més propera a la seva.",
        ],
      ],
    },
    {
      type: "p",
      text: "A la cabina de LaCabina, cada franja té una frase que ajuda a llegir-la. La de la franja mitjana, on hi ha la majoria d'aquestes tasques, diu:",
    },
    {
      type: "quote",
      text: "La IA pot fer un primer esborrany. Revisar-lo i decidir si és bo és cosa teva.",
      source: "Text de la franja mitjana («Esborrany i revisió») a la cabina de LaCabina.",
    },
    { type: "h2", text: "Com ho mostra LaCabina" },
    {
      type: "p",
      text: [
        "Per a l'ocupació 4110, LaCabina té un mode detallat: un catàleg propi de 14 tasques d'oficina escrites en llenguatge planer. Tretze es comparen a mà amb una tasca de l'OIT (de vegades, d'una ocupació veïna, com secretaria) i amb una d'un segon estudi (Eloundou et al., 2024); la catorzena, «Decidir prioritats quan tot és urgent», no la mesura cap font. Quan les dues fonts no coincideixen, la cabina avisa de ",
        { b: "turbulències" },
        ": no hi ha una resposta única. Per a qualsevol altra de les 427 ocupacions, mostra les tasques i les puntuacions de l'OIT tal com es publiquen. Ho explica el ",
        { text: "manual de vol", href: "/manual" },
        ".",
      ],
    },
    {
      type: "callout",
      title: "Sobre les traduccions",
      text: "L'OIT publica les tasques en anglès. Les traduccions al català d'aquest article i de l'aplicació són pròpies de LaCabina, no oficials i pendents de revisió. Si una traducció fa dubtar, val l'original.",
    },
    {
      type: "stage",
      href: "/",
      label: "Comença el recorregut",
      text: "Tria la teva ocupació, revisa les teves tasques i mira la lectura de cada una amb la font al costat. Uns 20 minuts, sense registre.",
    },
  ],
  disclosure: "Text redactat amb ajuda d'IA i revisat pel titular.",
};
