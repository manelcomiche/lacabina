"use client";

import { useId, useRef, useState } from "react";
import type { Settled } from "@/hooks/useLanding";
import { useLang, useT } from "@/lib/lang-context";
import { markDone, track, useOffer } from "@/lib/metrics";
import { susBand } from "@/lib/metrics-events";
import { sus, susScore } from "@/lib/questionnaires";
import { StepKicker } from "./StepKicker";
import { T } from "./texts";

/** Optional System Usability Scale, after landing. */
export function SusForm({ offered, onSettled, step }: { offered?: boolean; onSettled?: (s: Settled) => void; step?: string }) {
  const t = useT(T);
  const SUS = sus(useLang());
  const own = useOffer("sus");
  const offer = offered ?? own;
  const [answers, setAnswers] = useState<(number | null)[]>(() => SUS.items.map(() => null));
  const [state, setState] = useState<"open" | "sent" | "closed">("open");
  const [missing, setMissing] = useState<number[]>([]);
  const base = useId();
  const box = useRef<HTMLDivElement>(null);
  if (!offer || state === "closed") return null;
  if (state === "sent")
    return (
      <p className="note small q-thanks" aria-live="polite">
        {t.susThanks}
      </p>
    );

  const count = answers.filter(Boolean).length;
  const choose = (i: number, v: number) => {
    setAnswers(answers.map((x, n) => (n === i ? v : x)));
    setMissing((m) => m.filter((n) => n !== i));
  };
  // The score needs all ten answers. Instead of a dead button, say which ones are left and go there.
  const send = () => {
    const left = answers.flatMap((a, i) => (a ? [] : [i]));
    if (left.length) {
      setMissing(left);
      box.current?.querySelector<HTMLInputElement>(`input[name="${base}-sus-${left[0]}"]`)?.focus();
      return;
    }
    track("sus", susBand(susScore(answers as number[])));
    markDone("sus");
    setState("sent");
    onSettled?.("answered");
  };
  const skip = () => {
    track("sus", "omes");
    markDone("sus");
    setState("closed");
    onSettled?.("skipped");
  };

  return (
    <div className="note questionnaire sus" ref={box}>
      <StepKicker step={step} />
      <p className="q-title">
        <b>{SUS.title}</b> {SUS.intro}
      </p>
      <ol className="q-list plain">
        {SUS.items.map((text, i) => (
          <li key={i}>
            <fieldset className="likert" data-missing={missing.includes(i) ? "" : undefined}>
              <legend>
                {i + 1}. {text}
              </legend>
              <div className="likert-scale">
                <span className="likert-end" aria-hidden="true">
                  {SUS.scale.min}
                </span>
                {[1, 2, 3, 4, 5].map((v) => (
                  <label key={v} className="likert-dot">
                    <input
                      type="radio"
                      name={`${base}-sus-${i}`}
                      value={v}
                      checked={answers[i] === v}
                      onChange={() => choose(i, v)}
                      aria-label={v === 1 ? `1, ${SUS.scale.min}` : v === 5 ? `5, ${SUS.scale.max}` : String(v)}
                    />
                    <span aria-hidden="true">{v}</span>
                  </label>
                ))}
                <span className="likert-end" aria-hidden="true">
                  {SUS.scale.max}
                </span>
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {/* Once the person has started, the send bar stays within reach at the bottom. */}
      <div className={`sus-actions${count ? " sticky" : ""}`}>
        <span className="q-meter" aria-hidden="true">
          <i style={{ width: `${count * 10}%` }} />
        </span>
        <div className="row">
          <button type="button" className="btn small" onClick={send} aria-describedby={`${base}-left`}>
            {t.send(count)}
          </button>
          <button type="button" className="btn tiny ghost" onClick={skip}>
            {t.notNow}
          </button>
        </div>
        <p id={`${base}-left`} className="q-left" aria-live="polite">
          {missing.length ? t.missing(missing.map((i) => i + 1)) : ""}
        </p>
      </div>
    </div>
  );
}
