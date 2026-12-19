"use client";

import { Copilot, PlaneGlyph } from "@/components/ui";
import { useLang, useT } from "@/lib/lang-context";
import { reviewQuestions, type ReviewAnswer, type WorkshopCase } from "@/lib/workshop";
import type { Attempt, QuestionId } from "./attempt";
import type { PanelFrame } from "../panel-frame";
import { PreparedNote, ResultDoc } from "./CaseParts";
import { T, type Texts } from "./texts";
import styles from "./workshop.module.css";

/** The frame of the review: rewrite the instruction, or see the feedback once every question is answered. */
export function resultReviewFrame(
  t: Texts,
  { c, attempt, questions, onRewrite, onFeedback }: { c: WorkshopCase; attempt: Attempt; questions: number; onRewrite: () => void; onFeedback: () => void },
): PanelFrame {
  const answered = Object.keys(attempt.answers).length;
  return {
    eyebrow: t.eyebrow(c.title),
    title: attempt.offTopic ? t.offTopicTitle : t.reviewTitle,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onRewrite}>
          {t.rewrite}
        </button>
        {!attempt.offTopic && (
          <button type="button" className="btn orange" onClick={onFeedback} disabled={answered < questions}>
            {answered < questions ? t.answerReview(answered, questions) : t.seeFeedback} <PlaneGlyph size={15} />
          </button>
        )}
      </>
    ),
  };
}

type Props = {
  c: WorkshopCase;
  attempt: Attempt;
  onAnswer: (q: QuestionId, a: ReviewAnswer) => void;
};

/** 3. Review the result: the document next to the source, and a guided review the person answers. */
export function ResultReview({ c, attempt, onAnswer }: Props) {
  const lang = useLang();
  const t = useT(T);
  const questions = reviewQuestions(lang);
  return (
    <>
      {attempt.offTopic ? (
        <Copilot meta={attempt.meta}>{t.offTopic(c.goal.charAt(0).toLowerCase() + c.goal.slice(1, -1))}</Copilot>
      ) : (
        <>
          {attempt.prepared && <PreparedNote kind={attempt.prepared} />}
          <ResultDoc c={c} attempt={attempt} />
          <details className={`notes ${styles.notes}`}>
            <summary>
              {c.docTitle} · {t.sourceOfTruth}
            </summary>
            <ul>
              {c.doc.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </details>
          <p className="section-label">{t.yourReview}</p>
          <ol className="q-list">
            {questions.map((q) => {
              const a = attempt.answers[q.id];
              const why = q.options.find((o) => o.id === a)?.why;
              return (
                <li key={q.id}>
                  <p id={`q-${q.id}`}>{q.q}</p>
                  <div className="q-choices" role="group" aria-labelledby={`q-${q.id}`}>
                    {q.options.map((o) => (
                      <button key={o.id} type="button" className="pill-toggle" aria-pressed={a === o.id} onClick={() => onAnswer(q.id, o.id)}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                  {why && (
                    <p className="q-why" aria-live="polite">
                      {why}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </>
  );
}
