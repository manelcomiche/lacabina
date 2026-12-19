// The on-disk format of public/data/isco/<code>.json and its expansion into OccupationDetail.
// ESCO rows are arrays without the URI prefix to keep the files small (the skill lists are
// most of the weight). Free of runtime imports so scripts/check-occupations.mjs can use it.

import type { OccupationDetail, OccupationSummary, OccupationTask } from "./occupations";

const OCC_PREFIX = "http://data.europa.eu/esco/occupation/";
const SKILL_PREFIX = "http://data.europa.eu/esco/skill/";

/** [uuid, en, es, ca] */
type RawEscoOccupation = [string, string, string, string];
/** [uuid, en, es, ca | null, "e" | "o", "s" | "k", occupations] */
type RawEscoSkill = [string, string, string, string | null, "e" | "o", "s" | "k", number];

export type RawOccupationDetail = OccupationSummary & {
  format: 1;
  tasks: OccupationTask[];
  escoOccupations: RawEscoOccupation[];
  escoSkills: RawEscoSkill[];
  sources: { ilo: string; esco: string; generated: string };
};

export function expandOccupation(raw: RawOccupationDetail): OccupationDetail {
  if (raw.format !== 1) throw new Error(`occupation ${raw.code}: unknown format ${String(raw.format)}`);
  const { code, ca, en, major, subMajor, mean, sd, category, categoryCa, taskCount, terms, tasks } = raw;
  const { escoOccupations, escoSkills } = raw;
  return {
    code,
    ca,
    en,
    major,
    subMajor,
    mean,
    sd,
    category,
    categoryCa,
    taskCount,
    terms,
    tasks,
    escoOccupations: escoOccupations.map(([id, en, es, ca]) => ({ uri: OCC_PREFIX + id, en, es, ca })),
    escoSkills: escoSkills.map(([id, en, es, ca, rel, kind, occupations]) => ({
      uri: SKILL_PREFIX + id,
      en,
      es,
      ca,
      relation: rel === "e" ? "essential" : "optional",
      kind: kind === "k" ? "knowledge" : "skill",
      occupations,
    })),
  };
}
