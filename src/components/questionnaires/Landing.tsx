"use client";

// The landing on the passport (its steps: hooks/useLanding.ts): an optional block that says why it
// matters, how long it takes and how far the person has got, then the questionnaires in order.

import { forwardRef, useId } from "react";
import type { Landing, LandingStep, LandingStepId } from "@/hooks/useLanding";
import { useT } from "@/lib/lang-context";
import Link from "../LocalLink";
import { Icon, PlaneGlyph } from "../ui";
import { FinalCheck } from "./FinalCheck";
import { SusForm } from "./SusForm";
import { T } from "./texts";
import { Thermometer } from "./Thermometer";

/** How many minutes what is left takes (rounded, at least one). */
const pendingMinutes = (steps: LandingStep[]) => Math.max(1, Math.round(steps.filter((s) => s.state === "pending").reduce((t, s) => t + s.min, 0)));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A short card after the content of a passport tab while some part of the landing is pending. */
export function LandingInvite({ landing, onGo, onDismiss }: { landing: Landing; onGo: () => void; onDismiss: () => void }) {
  const t = useT(T);
  const id = useId();
  const { steps, counting } = landing;
  const pending = steps.filter((s) => s.state === "pending").length;
  if (!pending) return null;
  const done = steps.length - pending;
  return (
    <aside className="landing-invite no-print" aria-labelledby={id}>
      <span className="landing-invite-ico" aria-hidden="true">
        <PlaneGlyph size={20} />
      </span>
      <div className="landing-invite-text">
        <p id={id} className="landing-invite-title">
          {done ? t.inviteProgress(done, steps.length) : t.inviteTitle}
        </p>
        <p>
          {steps.length === 1 ? t.fiveStatements : t.shortQuestionnaires(t.number[steps.length])}
          {t.optionalTime(t.minutes(pendingMinutes(steps)))} {counting ? t.inviteCounting : t.inviteNotCounting}
        </p>
      </div>
      <div className="landing-invite-actions">
        <button type="button" className="btn small" onClick={onGo}>
          {done ? t.continue : t.doLanding} <Icon name="chevD" size={14} />
        </button>
        <button type="button" className="btn tiny ghost" onClick={onDismiss}>
          {t.notNow}
        </button>
      </div>
    </aside>
  );
}

/** The landing block: why it matters, how long, progress, and the questionnaires in order. */
export const LandingSection = forwardRef<HTMLHeadingElement, { landing: Landing; quizDone: boolean; onQuizDone: () => void }>(function LandingSection(
  { landing, quizDone, onQuizDone },
  ref,
) {
  const t = useT(T);
  const id = useId();
  const { steps, counting, settle } = landing;
  const total = steps.length;
  const pending = steps.filter((s) => s.state === "pending").length;
  const of = (n: number) => (total > 1 ? t.stepOf(n, total) : undefined);
  const nth = (sid: LandingStepId) => steps.findIndex((s) => s.id === sid) + 1;
  return (
    <section id="aterratge" className="landing no-print" aria-labelledby={id}>
      <header className="landing-head">
        <p className="landing-kicker">
          <PlaneGlyph size={13} /> {t.kicker}
        </p>
        <h2 id={id} ref={ref} tabIndex={-1}>
          {!pending ? t.landingDone : total === 1 ? t.oneCheck : t.questionnairesBefore(t.number[total])}
        </h2>
        <p className="landing-why">
          {!pending
            ? counting
              ? t.whyDoneCounting
              : t.haveStamp
            : counting
              ? t.whyCounting(<Link href="/privacitat#comptadors">{t.whatWeCount}</Link>)
              : t.whyNotCounting}
        </p>
        {pending > 0 && (
          <ul className="landing-meta">
            <li>
              <Icon name="clock" size={14} /> {cap(t.minutes(pendingMinutes(steps)))}
            </li>
            <li>
              <Icon name="lock" size={14} /> {t.anonymous}
            </li>
            <li>
              <Icon name="info" size={14} /> {t.stopAnyTime}
            </li>
          </ul>
        )}
        {total > 1 && (
          <ol className="landing-steps" aria-label={t.progress}>
            {steps.map((s, i) => (
              <li key={s.id} data-state={s.state}>
                <span className="landing-dot" aria-hidden="true">
                  {s.state === "answered" ? "✓" : s.state === "skipped" ? "–" : i + 1}
                </span>
                <span>
                  <b>{s.label}</b>
                  <small>
                    {s.size} · {t.state[s.state]}
                  </small>
                </span>
              </li>
            ))}
          </ol>
        )}
      </header>
      <FinalCheck done={quizDone} onDone={onQuizDone} step={of(1)} />
      {quizDone && (
        <>
          <Thermometer moment="after" offered={landing.thermo} onSettled={(s) => settle("thermo", s)} step={of(nth("thermo"))} />
          <SusForm offered={landing.sus} onSettled={(s) => settle("sus", s)} step={of(nth("sus"))} />
        </>
      )}
    </section>
  );
});
