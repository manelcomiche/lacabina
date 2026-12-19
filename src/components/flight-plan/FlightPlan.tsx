"use client";

// The final "Pla de vol" of the passport: the person leaves with three concrete steps for
// the week after (learn, practise, talk to someone), each picked from a short alphabetical
// list, and can take a calendar reminder with them. Nothing is ranked or suggested, no model
// takes part, and the reminder is built on the device (lib/flight-plan.ts).

import { useId, useState } from "react";
import { PLAN_STEPS, planIsco, planStepLabels, resolvePlan, resolveStep, type PlanStep } from "@/lib/flight-plan";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import styles from "./FlightPlan.module.css";
import { ReminderBox } from "./ReminderBox";
import { Step } from "./Step";
import { T } from "./texts";

export function FlightPlan() {
  const t = useT(T);
  const lang = useLang();
  const { flightPlan, occupation, update, demo } = useStore();
  const ids = useId();
  const isco = planIsco(occupation);
  const chosen = resolvePlan(flightPlan, isco, lang);
  const [announce, setAnnounce] = useState("");
  const labels = planStepLabels(lang);

  const choose = (step: PlanStep, id: string | null) => {
    update((s) => ({ flightPlan: { ...s.flightPlan, [step]: id } }));
    const o = id ? resolveStep(step, id, isco, lang) : null;
    setAnnounce(o ? t.chose(labels[step], o.title) : t.removed(labels[step]));
  };

  return (
    <section className={styles.plan} aria-labelledby={`${ids}-t`}>
      <h2 id={`${ids}-t`} className={styles.title}>
        {t.title(chosen.length)}
      </h2>
      <p className={styles.lede}>{t.lede}</p>
      <p className={`note teal ${styles.notice}`}>
        <b>{t.notRecommendation}</b> {t.notRecommendationText}
      </p>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      <ol className={styles.steps}>
        {PLAN_STEPS.map((step, i) => (
          <li key={step}>
            <Step n={i + 1} step={step} id={flightPlan[step]} isco={isco} demo={demo} onChoose={(id) => choose(step, id)} />
          </li>
        ))}
      </ol>
      <ReminderBox plan={flightPlan} isco={isco} />
    </section>
  );
}
