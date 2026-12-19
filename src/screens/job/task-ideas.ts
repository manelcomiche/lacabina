import type { Lang } from "@/lib/i18n";
import { taskText } from "@/lib/occupations";
import { YESTERDAY } from "./texts";

// The "yesterday" box of /punt-de-partida: its example and its idea buttons, from the occupation's ILO tasks.
// Catalan: "vaig" + infinitive is the past tense, so "Ahir vaig" + the task reads naturally.
// English: the ILO tasks start with a gerund ("Preparing…"), so "I was" + the task reads as the
// past ("Yesterday I was preparing…"). Tasks that start otherwise are left out.

const STARTS_WITH_VERB: Record<Lang, RegExp> = {
  ca: /^[a-zàèéíòóúïüç·]+(ar|er|ir|re|ur)(-(se|s|los|les|la|li|hi|ho|en|ne))?$/i,
  en: /^[a-z]+ing$/i,
};
/** Words a cut sentence must not end on (articles, prepositions, conjunctions). */
const DANGLING: Record<Lang, RegExp> = {
  ca: /\s+(el|la|els|les|l'|un|una|uns|unes|de|d'|del|dels|a|al|als|i|o|amb|per|pel|pels|en|que|sobre|entre|segons|com|fins|seu|seva|seus|seves|aquest|aquesta|altres|més)$/i,
  en: /\s+(the|a|an|of|to|in|on|at|by|for|from|with|and|or|as|into|onto|such|their|its|his|her|other|others|about|between|including|under|within|over|through|that|which|this|these|those|more)$/i,
};
const lowerFirst = (s: string, lang: Lang) => s.charAt(0).toLocaleLowerCase(lang) + s.slice(1);
const startsWithVerb = (task: string, lang: Lang) => STARTS_WITH_VERB[lang].test(task.trim().split(/[ ,]/)[0]);

/**
 * A short form of an ILO task: up to the first comma when that still leaves a phrase, else
 * cut at `max` characters, and never ending on an article or a preposition.
 */
function shortTask(task: string, max: number, lang: Lang): string {
  const first = task.split(/[,;:(]/)[0].trim();
  let short = first.split(/\s+/).length >= 3 ? first : task.trim();
  if (short.length > max) short = short.slice(0, max).replace(/\s+\S*$/, "");
  for (let prev = ""; prev !== short; ) {
    prev = short;
    short = short.replace(DANGLING[lang], "").replace(/[\s,;:]+$/, "");
  }
  return short;
}

/** A concrete example for the "yesterday" box, built from the occupation's first ILO task that starts with a verb. */
export function yesterdayExample(tasks: { ca: string; en: string }[] | undefined, lang: Lang): string {
  const task = tasks?.map((x) => taskText(x, lang)).find((x) => startsWithVerb(x, lang));
  return task ? YESTERDAY[lang].fromTask(lowerFirst(shortTask(task, 60, lang), lang)) : YESTERDAY[lang].generic;
}

export type TaskIdea = { id: string; label: string; sentence: string };

/**
 * Buttons that write a line of the "yesterday" box for the person, one per ILO task of the
 * occupation (in the ILO's order, not ranked; no model involved). The button shows a short
 * form; the box gets the whole task up to its first parenthesis, in the past ("Vaig …", "I was …").
 */
export function taskIdeas(tasks: { id: string; ca: string; en: string }[] | undefined, lang: Lang): TaskIdea[] {
  return (tasks ?? [])
    .map((x) => ({ id: x.id, text: taskText(x, lang) }))
    .filter((x) => startsWithVerb(x.text, lang))
    .map((x) => {
      const clause = x.text.split(/\s*[;(]/)[0].trim().replace(/[\s,.:]+$/, "");
      const label = shortTask(clause, 55, lang);
      return { id: x.id, label: label.length < clause.length ? `${label}…` : label, sentence: YESTERDAY[lang].sentence(lowerFirst(clause, lang)) };
    });
}

/** Adds a sentence on its own line, closing the previous one with a full stop if needed. */
export const appendLine = (text: string, line: string) => `${text.trim() ? `${text.trim().replace(/[^.!?]$/, "$&.")}\n` : ""}${line}.`;
