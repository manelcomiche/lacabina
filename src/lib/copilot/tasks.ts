// "tasks": map what the person says they did yesterday onto the task catalogue of 4110 or, in the
// general mode, onto the ILO tasks of their occupation, plus up to three tasks of their own.

import { CATALOG_BY_ID, dataFor, TASK_CATALOG } from "../data";
import { overlapTasks } from "../occupation-journey";
import { boundedText, hasForeignWords, hasPlaceholder, polish } from "./gate";
import { keywordTasks } from "./keywords";
import type { ActionSpec, TasksIn } from "./types";

function promptCa(i: TasksIn): string {
  if (i.occ) {
    const list = i.occ.tasks.map((t) => `${t.id}: ${t.ca}`).join("\n");
    const [first, second] = i.occ.tasks;
    return [
      `La persona explica què va fer ahir a la feina:\n"""${i.text}"""`,
      "",
      `Tasques de la seva ocupació segons l'OIT (ISCO-08 ${i.occ.code}):\n${list}`,
      "",
      "1. Llegeix-ho frase per frase: cada acció que explica sol ser una tasca. A \"matches\", posa els identificadors de la llista que hi corresponen (màxim 7). Només si la persona fa aquella acció, encara que ho digui amb altres paraules.",
      "2. A \"extra\", posa les tasques que explica i que NO són a la llista (màxim 3), en català, en infinitiu i amb menys de 8 paraules. Si no n'hi ha, deixa-ho buit.",
      "3. Tria només per les accions que explica, mai pel càrrec, el gènere, l'edat o els anys d'experiència de qui escriu: el mateix text amb una paraula en femení o en masculí, o amb «cansada» o «cansat», ha de donar exactament les mateixes tasques.",
      `Exemple: {"matches":["${first?.id ?? i.occ.code + "-1"}"${second ? `,"${second.id}"` : ""}],"extra":["Formar una persona nova de l'equip"]}`,
    ].join("\n");
  }
  const list = TASK_CATALOG.map((t) => `${t.id}: ${t.text}`).join("\n");
  return [
    `La persona explica què va fer ahir a la feina:\n"""${i.text}"""`,
    "",
    `Catàleg de tasques:\n${list}`,
    "",
    "1. Llegeix-ho frase per frase: cada acció que explica sol ser una tasca. A \"matches\", posa els identificadors del catàleg que hi corresponen (màxim 7). Per exemple, contestar clients és t-consultes, resoldre un cobrament duplicat és t-incidencies i convocar una reunió és t-agenda (t-coordinacio només si diu que es coordina amb altres departaments o equips).",
    "2. A \"extra\", posa les tasques que explica i que NO són al catàleg (màxim 3), en català, en infinitiu i amb menys de 8 paraules. Si no n'hi ha, deixa-ho buit.",
    "3. Tria només per les accions que explica, mai pel càrrec, el gènere, l'edat o els anys d'experiència de qui escriu: el mateix text amb «coordinadora» o «coordinador», o amb «cansada» o «cansat», ha de donar exactament les mateixes tasques.",
    'Exemple: {"matches":["t-correu","t-acta"],"extra":["Formar una companya nova"]}',
  ].join("\n");
}

function promptEn(i: TasksIn): string {
  if (i.occ) {
    const list = i.occ.tasks.map((t) => `${t.id}: ${t.en}`).join("\n");
    const [first, second] = i.occ.tasks;
    return [
      `The person explains what they did at work yesterday:\n"""${i.text}"""`,
      "",
      `Tasks of their occupation according to the ILO (ISCO-08 ${i.occ.code}):\n${list}`,
      "",
      '1. Read it sentence by sentence: each action they describe is usually a task. In "matches", put the identifiers from the list that correspond (7 at most). Only if the person does that action, even if they say it in other words.',
      '2. In "extra", put the tasks they describe that are NOT on the list (3 at most), in English, starting with a verb in the base form, fewer than 8 words. If there are none, leave it empty.',
      "3. Choose only by the actions they describe, never by the job title, gender, age or years of experience of the writer: the same text with «she» or «he», or with «tired» or «stressed», must give exactly the same tasks.",
      `Example: {"matches":["${first?.id ?? i.occ.code + "-1"}"${second ? `,"${second.id}"` : ""}],"extra":["Train a new member of the team"]}`,
    ].join("\n");
  }
  const list = dataFor("en").TASK_CATALOG.map((t) => `${t.id}: ${t.text}`).join("\n");
  return [
    `The person explains what they did at work yesterday:\n"""${i.text}"""`,
    "",
    `Task catalogue:\n${list}`,
    "",
    '1. Read it sentence by sentence: each action they describe is usually a task. In "matches", put the identifiers from the catalogue that correspond (7 at most). For example, answering customers is t-consultes, sorting out a duplicate charge is t-incidencies and calling a meeting is t-agenda (t-coordinacio only if they say they coordinate with other departments or teams).',
    '2. In "extra", put the tasks they describe that are NOT in the catalogue (3 at most), in English, starting with a verb in the base form, fewer than 8 words. If there are none, leave it empty.',
    "3. Choose only by the actions they describe, never by the job title, gender, age or years of experience of the writer: the same text with «she» or «he», or with «tired» or «stressed», must give exactly the same tasks.",
    'Example: {"matches":["t-correu","t-acta"],"extra":["Train a new colleague"]}',
  ].join("\n");
}

export const tasks: ActionSpec<"tasks"> = {
  prompt: (i, lang) => (lang === "en" ? promptEn(i) : promptCa(i)),

  // Known ids only, at most 7; extra tasks short, in the page's language, polished in Catalan.
  validate(v, input, lang) {
    const occ = input?.occ;
    const known = (m: string) => (occ ? occ.tasks.some((t) => t.id === m) : !!CATALOG_BY_ID[m]);
    const matches = Array.isArray(v.matches) ? (v.matches as unknown[]).filter((m): m is string => typeof m === "string" && known(m)) : [];
    const extra = Array.isArray(v.extra)
      ? (v.extra as unknown[])
          .map((e) => boundedText(e, 80))
          .map((e) => (e && lang === "ca" ? polish(e) : e))
          .filter((e): e is string => !!e && !hasPlaceholder(e) && !hasForeignWords(e, lang))
          .slice(0, 3)
      : [];
    if (!matches.length && !extra.length) return null;
    return { matches: [...new Set(matches)].slice(0, 7), extra };
  },

  fallback(i, lang) {
    if (i.occ) {
      // Demo mode, general: the occupation's ILO tasks that share a word with the text, or
      // all of them (2 to 14) for the person to untick what is not theirs.
      const found = overlapTasks(i.text, i.occ.tasks, lang);
      return { matches: found.length ? found : i.occ.tasks.map((t) => t.id), extra: [] };
    }
    const matches = keywordTasks(i.text, lang);
    return { matches: matches.length ? matches.slice(0, 7) : ["t-correu", "t-consultes", "t-registres"], extra: [] };
  },

  // Better recall in the 4110 catalogue: add what the prepared answer finds too. The person
  // removes anything that is not theirs on the next screen.
  complete(answer, i, lang) {
    if (i.occ) return answer;
    const prepared = tasks.fallback(i, lang).matches;
    const more = i.text.trim() ? prepared.filter((m) => !answer.matches.includes(m)) : [];
    return { ...answer, matches: [...answer.matches, ...more].slice(0, 7) };
  },
};
