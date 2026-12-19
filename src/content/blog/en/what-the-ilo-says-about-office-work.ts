import { fmtNum } from "@/lib/i18n";
import { ILO_BANDS_EN, iloCategoryName, iloLevel, iloOccupation, iloTask, type IloTaskKey, type Level } from "@/lib/instruments";
import type { PostSource } from "../types";

// English version of ../ca/que-diu-loit-de-la-feina-administrativa.ts. The table is built from
// the pinned ILO extract (src/data/instruments.json, the same values as public/data/isco/4110.json),
// so it can never drift from what the cockpit shows. Task texts, band names and the occupation
// category are the ILO's original English labels. Scores are printed exactly as published; the
// cockpit rounds them to two decimals.
const TASKS: IloTaskKey[] = ["4110-1", "4110-2", "4110-3", "4110-4", "4110-5", "4110-6", "4110-7", "4110-8"];
const exact = (n: number) => String(n);
const OCC = iloOccupation("4110");
const LEVELS: Level[] = [1, 2, 3, 4];

export const post: PostSource = {
  key: "ilo-office-clerks",
  lang: "en",
  slug: "what-the-ilo-says-about-office-work",
  title: "What does the ILO say about office work?",
  description:
    "The eight tasks of general office clerks (ISCO-08 4110) according to the ILO, with each one's generative AI exposure score and how to read it.",
  date: "2026-12-05",
  updated: "2026-12-05",
  author: "Manel Comiche",
  tags: ["ILO", "office work", "open data"],
  body: [
    {
      type: "p",
      text: "When people talk about AI and office work, they often talk about it as a whole, as if administrative work were a single thing. Public data allow a finer reading: they do not look at the job as a whole, but task by task.",
    },
    { type: "h2", text: "Where the figures come from" },
    {
      type: "p",
      text: [
        "In 2025 the International Labour Organization (ILO) published ",
        { i: "Working Paper 140" },
        " (Gmyrek et al.), a global index of how exposed occupations are to generative AI. For each four-digit occupation in the ISCO-08 classification, it describes a number of tasks and gives each one a score from 0 to 1.",
      ],
    },
    {
      type: "p",
      text: "LaCabina uses these scores exactly as published, pinned to a specific version of the ILO file. It does not recalculate them, does not compute its own averages and does not mix them with other sources. To make them easier to read, the ILO itself groups them into four bands:",
    },
    { type: "list", items: LEVELS.map((l) => [{ b: ILO_BANDS_EN[l].name }, `: ${ILO_BANDS_EN[l].range}`]) },
    { type: "h2", text: "The eight tasks of general office clerks" },
    {
      type: "p",
      text: `Occupation ISCO-08 4110, “${OCC.en}”, is LaCabina's pilot occupation. The ILO describes ${OCC.tasks} tasks for it. Here they are, in the order the ILO numbers them, with the exact score it publishes:`,
    },
    {
      type: "figure",
      caption: "Tasks of occupation ISCO-08 4110 (general office clerks) and their generative AI exposure score, from 0 to 1.",
      table: {
        head: ["Task", "Score", "ILO band"],
        rows: TASKS.map((k) => {
          const t = iloTask(k);
          return [t.en, exact(t.score), ILO_BANDS_EN[iloLevel(t.score)].name];
        }),
        numeric: [1],
      },
      source:
        "ILO, Working Paper 140 (2025), Gmyrek et al., CC BY 4.0. Tasks in the ILO's original English wording. In LaCabina's cockpit, scores are shown rounded to two decimals.",
    },
    { type: "h2", text: "What it shows" },
    {
      type: "list",
      items: [
        [{ b: "Seven of the eight tasks are in the medium band" }, ", from 0.50 to 0.74. No task reaches the high band."],
        [
          "The highest score is for “",
          iloTask("4110-8").en,
          `” (${exact(iloTask("4110-8").score)}), and the second highest for “`,
          iloTask("4110-7").en,
          `” (${exact(iloTask("4110-7").score)}).`,
        ],
        ["The lowest is “", iloTask("4110-2").en, `” (${exact(iloTask("4110-2").score)}), the only one in the low band.`],
        [
          `For the occupation as a whole, the ILO publishes a mean of ${fmtNum(OCC.mean, "en")} with a standard deviation of ${fmtNum(OCC.sd, "en")}, and classifies it as `,
          { b: iloCategoryName(OCC.category, "en") },
          ", the highest exposure gradient. Of the 427 occupations the ILO scores, 13 are in this gradient (LaCabina's count from the ILO files).",
        ],
      ],
    },
    {
      type: "p",
      text: "It may seem contradictory that the occupation is in the highest gradient while no task reaches the high band. They are two different measures: the band refers to a single task, and the gradient is the ILO's classification of the occupation as a whole. LaCabina shows both exactly as published, without combining them.",
    },
    { type: "h2", text: "How to read it, and how not to" },
    {
      type: "p",
      text: "A high score means the task has a lot of potential for assistance from generative AI. It does not say that the task will disappear, nor anything about the person who does it or their employer.",
    },
    {
      type: "list",
      items: [
        [{ b: "Read tasks, not people." }, " Nobody does just one task, and what each person brings to the job is not on the list."],
        [{ b: "It is not a prediction." }, " These are public estimates about tasks, not a forecast about a specific job."],
        [{ b: "It is a global reading." }, " The ILO index is built for the whole world: it does not describe the Catalan labour market."],
        [
          { b: "An occupation is a broad group." },
          " “General office clerks” covers many different office jobs, and many people who do administrative work will find an ISCO occupation closer to their own.",
        ],
      ],
    },
    {
      type: "p",
      text: "In LaCabina's cockpit, each band comes with a sentence that helps to read it. The one for the medium band, where most of these tasks are, says:",
    },
    {
      type: "quote",
      text: "AI can write a first draft. Reviewing it and deciding whether it is good is up to you.",
      source: "Text of the medium band (“Draft and review”) in LaCabina's cockpit.",
    },
    { type: "h2", text: "How LaCabina shows it" },
    {
      type: "p",
      text: [
        "For occupation 4110, LaCabina has a detailed mode: its own catalogue of 14 office tasks written in plain language. Thirteen are matched by hand with an ILO task (sometimes from a neighbouring occupation, such as secretaries) and with one from a second study (Eloundou et al., 2024); the fourteenth, “Deciding priorities when everything is urgent”, is not measured by any source. When the two sources disagree, the cockpit warns of ",
        { b: "turbulence" },
        ": there is no single answer. For any other of the 427 occupations, it shows the ILO's tasks and scores exactly as published. The ",
        { text: "flight manual", href: "/manual" },
        " explains how.",
      ],
    },
    {
      type: "callout",
      title: "About translations",
      text: "The ILO publishes the tasks in English, and this article quotes them in the original. The Catalan translations in the Catalan version of this article and of the app are LaCabina's own, unofficial and pending review. If a translation raises doubts, the original prevails.",
    },
    {
      type: "stage",
      href: "/",
      label: "Start the journey",
      text: "Choose your occupation, review your tasks and see the reading for each one with the source alongside. About 20 minutes, no sign-up.",
    },
  ],
  disclosure: "Text written with the help of AI and reviewed by the owner.",
};
