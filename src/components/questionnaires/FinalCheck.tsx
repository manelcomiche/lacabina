"use client";

import { useState } from "react";
import { useLang, useT } from "@/lib/lang-context";
import { journeyDone, markDone, track } from "@/lib/metrics";
import type { MetricValue } from "@/lib/metrics-events";
import { finalCheck, type QuizAnswer } from "@/lib/questionnaires";
import { StepKicker } from "./StepKicker";
import { T } from "./texts";

/** "Comprovació final": five statements, Cert / Fals / No ho sé, each explained once answered. */
export function FinalCheck({ onDone, done = false, step }: { onDone: () => void; done?: boolean; step?: string }) {
  const t = useT(T);
  const FINAL_CHECK = finalCheck(useLang());
  const LABEL = Object.fromEntries(FINAL_CHECK.options.map((o) => [o.id, o.label])) as Record<QuizAnswer, string>;
  const [answers, setAnswers] = useState<(QuizAnswer | null)[]>(() => FINAL_CHECK.items.map(() => null));
  const [redo, setRedo] = useState(false);
  const count = answers.filter(Boolean).length;
  const complete = count === answers.length;

  const answer = (i: number, a: QuizAnswer) => {
    if (answers[i]) return;
    const next = answers.map((x, n) => (n === i ? a : x));
    setAnswers(next);
    if (!next.every(Boolean)) return;
    if (!journeyDone("quiz")) {
      let right = 0;
      next.forEach((x, n) => {
        const r: "encert" | "error" | "nosap" = x === "nosap" ? "nosap" : x === FINAL_CHECK.items[n].answer ? "encert" : "error";
        if (r === "encert") right++;
        track("quiz_item", `${n + 1}.${r}` as MetricValue<"quiz_item">);
      });
      track("quiz_total", String(right) as MetricValue<"quiz_total">);
      markDone("quiz");
    }
    onDone();
  };

  // Already done on an earlier visit: a short line instead of five fresh questions.
  if (done && count === 0 && !redo)
    return (
      <div className="q-done">
        <span className="q-done-dot" aria-hidden="true">
          ✓
        </span>
        <p>
          <b>{t.done(FINAL_CHECK.title)}</b> {t.haveStamp}
        </p>
        <button type="button" className="btn tiny ghost" onClick={() => setRedo(true)}>
          {t.redo}
        </button>
      </div>
    );

  return (
    <div className="note teal questionnaire">
      <StepKicker step={step} />
      <p className="q-title">
        <b>{FINAL_CHECK.title}.</b> {FINAL_CHECK.intro}
      </p>
      <ol className="q-list">
        {FINAL_CHECK.items.map((item, i) => {
          const a = answers[i];
          return (
            <li key={i}>
              <p id={`fc-${i}`}>{item.text}</p>
              <div className="q-choices" role="group" aria-labelledby={`fc-${i}`}>
                {FINAL_CHECK.options.map((o) => (
                  <button key={o.id} type="button" className="pill-toggle" aria-pressed={a === o.id} disabled={!!a && a !== o.id} onClick={() => answer(i, o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
              {a && (
                <p className="q-why" aria-live="polite">
                  <b>{LABEL[item.answer]}.</b> {item.why}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {complete ? (
        <p className="small q-thanks">{t.quizThanks}</p>
      ) : (
        <p className="q-count" aria-hidden="true">
          {count}/{answers.length}
        </p>
      )}
    </div>
  );
}
