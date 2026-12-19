import type { Lang } from "@/lib/i18n";
import { sharedWords, stems } from "@/lib/occupation-journey";
import type { OccupationDetail } from "@/lib/occupations";
import { taskLabel, type UserTask } from "@/lib/store";

export type Skill = OccupationDetail["escoSkills"][number];

/** The skill's ESCO id: the last part of its URI. */
export const idOf = (s: Skill) => s.uri.slice(s.uri.lastIndexOf("/") + 1);

export type SkillSplit = { related: { skill: Skill; from: string[]; words: string[] }[]; others: Skill[] };

/**
 * General mode: the ESCO essential skills of the occupation, split deterministically into
 * the ones that share a meaningful word with a validated task (shown with those words) and
 * the rest, in ESCO's order (how many ESCO occupations of the group list each one).
 * In English the tasks are compared with ESCO's English label.
 */
export function splitSkills(detail: OccupationDetail, tasks: UserTask[], lang: Lang): SkillSplit {
  const taskStems = tasks.map((t) => {
    const text = taskLabel(t, lang, detail);
    return { text, stems: stems(text) };
  });
  const related: SkillSplit["related"] = [];
  const others: Skill[] = [];
  for (const s of detail.escoSkills) {
    if (s.relation !== "essential") continue;
    const own = stems(lang === "en" ? s.en : (s.ca ?? s.es));
    const hits = taskStems.map((t) => ({ t, words: sharedWords(t.stems, own) })).filter((h) => h.words.length);
    if (hits.length) related.push({ skill: s, from: hits.map((h) => h.t.text), words: [...new Set(hits.flatMap((h) => h.words))] });
    else others.push(s);
  }
  return { related, others };
}
