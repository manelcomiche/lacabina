"use client";

import { useId, useRef, useState } from "react";
import { planStepHints, planStepLabels, practiceOptions, resolveStep, type PlanOption, type PlanStep } from "@/lib/flight-plan";
import { useLang, useT } from "@/lib/lang-context";
import Link from "../LocalLink";
import { Icon } from "../ui";
import styles from "./FlightPlan.module.css";
import { LearnPicker } from "./LearnPicker";
import { Options } from "./Options";
import { TalkPicker } from "./TalkPicker";
import { T } from "./texts";

/** One step of the plan: what the person chose (to change or remove), or the list to choose from. */
export function Step({ n, step, id, isco, demo, onChoose }: { n: number; step: PlanStep; id: string | null; isco: string; demo: boolean; onChoose: (id: string | null) => void }) {
  const t = useT(T);
  const lang = useLang();
  const label = planStepLabels(lang)[step];
  const chosen = resolveStep(step, id, isco, lang);
  const [editing, setEditing] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const headId = useId();
  const open = !chosen || editing;

  // After choosing, changing or removing, keep the focus on this step (the list it was in disappears).
  const refocus = () => requestAnimationFrame(() => box.current?.focus());
  const pick = (o: PlanOption) => {
    onChoose(o.id);
    setEditing(false);
    refocus();
  };

  return (
    <div ref={box} tabIndex={-1} className={`${styles.step}${chosen ? ` ${styles.stepChosen}` : ""}`} aria-labelledby={headId} role="group" data-step={step}>
      <div className={styles.stepHead}>
        <span className={styles.num} aria-hidden="true">
          {chosen ? "✓" : n}
        </span>
        <div>
          <h3 id={headId} className={styles.stepName}>
            {n}. {label}
          </h3>
          <p className={styles.hint}>{planStepHints(lang)[step]}</p>
        </div>
      </div>
      <div className={styles.body}>
        {chosen && !editing && (
          <>
            <p className={styles.chosenTitle} data-chosen="">
              {chosen.external ? (
                <a href={chosen.href} target="_blank" rel="noreferrer">
                  {chosen.title}
                  <span className="sr-only">{t.newTab}</span>
                  <Icon name="link" size={13} />
                </a>
              ) : (
                <Link href={chosen.href}>{chosen.title}</Link>
              )}
            </p>
            <p className={styles.detail}>{chosen.detail}</p>
            <div className={styles.actions}>
              <button type="button" className="btn tiny ghost" onClick={() => setEditing(true)} aria-label={t.changeStep(label)}>
                <Icon name="edit" size={13} /> {t.change}
              </button>
              <button
                type="button"
                className="btn tiny ghost"
                onClick={() => {
                  onChoose(null);
                  refocus();
                }}
                aria-label={t.removeStep(label)}
              >
                <Icon name="x" size={13} /> {t.remove}
              </button>
            </div>
          </>
        )}
        {open && (
          <>
            {step === "aprendre" && <LearnPicker isco={isco} current={id} onPick={pick} />}
            {step === "practicar" && <Options list={practiceOptions(isco, lang)} current={id} onPick={pick} />}
            {step === "parlar" && <TalkPicker demo={demo} current={id} onPick={pick} />}
            {editing && (
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn tiny ghost"
                  onClick={() => {
                    setEditing(false);
                    refocus();
                  }}
                >
                  {t.keepAsWas}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
