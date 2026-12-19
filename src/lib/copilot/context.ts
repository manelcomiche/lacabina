import type { Lang } from "../i18n";
import type { OccupationDetail } from "../occupations";
import type { OccContext } from "./types";

/**
 * What the prompts and the quality gate need of an occupation of the atlas: the server builds it
 * for the model, and the pages build the same one for the prepared answers when offline.
 */
export function occContext(o: OccupationDetail): OccContext {
  return { code: o.code, title: o.ca, titleEn: o.en, tasks: o.tasks.map((t) => ({ id: t.id, ca: t.ca, en: t.en, score: t.score })) };
}

/** The language of a request: English when it carries `lang: "en"` (the pages under /en), Catalan otherwise. */
export function langOf(input: unknown): Lang {
  return !!input && typeof input === "object" && (input as { lang?: unknown }).lang === "en" ? "en" : "ca";
}
