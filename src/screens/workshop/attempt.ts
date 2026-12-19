import type { AiMeta } from "@/lib/store";
import type { REVIEW_QUESTIONS, ReviewAnswer } from "@/lib/workshop";

export type QuestionId = (typeof REVIEW_QUESTIONS)[number]["id"];

/** One try at a case: the instruction as sent, what came back, and the person's review of the result. */
export type Attempt = {
  /** The instruction as sent (after the personal-data filter). */
  instruction: string;
  /** How many personal details the filter hid. */
  hidden: number;
  result: string;
  offTopic: boolean;
  /** A prepared example instead of the model's answer: demo mode, or every answer failed the quality checks. */
  prepared?: "demo" | "rebutjada";
  meta: AiMeta;
  answers: Partial<Record<QuestionId, ReviewAnswer>>;
};
