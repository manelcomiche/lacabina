"use client";

import { useId, useState } from "react";
import type { Settled } from "@/hooks/useLanding";
import { useLang, useT } from "@/lib/lang-context";
import { markDone, readJourney, track, useOffer, writeJourney } from "@/lib/metrics";
import { changeBand, type MetricValue } from "@/lib/metrics-events";
import { thermometer } from "@/lib/questionnaires";
import { StepKicker } from "./StepKicker";
import { T } from "./texts";

/** Optional emotional thermometer, in «La teva feina» ("before") and after landing ("after"). */
export function Thermometer({ moment, offered, onSettled, step }: { moment: "before" | "after"; offered?: boolean; onSettled?: (s: Settled) => void; step?: string }) {
  const t = useT(T);
  const THERMOMETER = thermometer(useLang());
  const stepId = moment === "before" ? "thermo_before" : "thermo_after";
  const own = useOffer(stepId);
  const offer = offered ?? own;
  const [picked, setPicked] = useState<number | null>(null);
  const [closed, setClosed] = useState(false);
  const id = useId();
  if (!offer || closed) return null;

  const pick = (v: number) => {
    if (picked) return;
    setPicked(v);
    track(stepId, String(v) as MetricValue<"thermo_before">);
    if (moment === "before") writeJourney((j) => ({ ...j, thermoBefore: v }));
    else {
      const before = readJourney().thermoBefore;
      if (before) track("thermo_change", changeBand(before, v));
    }
    markDone(stepId);
    onSettled?.("answered");
  };
  const skip = () => {
    track(stepId, "omes");
    markDone(stepId);
    setClosed(true);
    onSettled?.("skipped");
  };

  return (
    <div className="note questionnaire thermo">
      <StepKicker step={step} />
      <p id={id} className="q-title">
        <b>{THERMOMETER.question}</b> <span className="muted">{t.optional}</span>
      </p>
      <div className="thermo-scale" role="group" aria-labelledby={id}>
        {THERMOMETER.options.map((o) => (
          <button key={o.value} type="button" className="pill-toggle" aria-pressed={picked === o.value} disabled={!!picked && picked !== o.value} onClick={() => pick(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      {picked ? (
        <p className="small q-thanks" aria-live="polite">
          {t.thanks}
          {moment === "before" ? t.askAgain : ""}
        </p>
      ) : (
        <button type="button" className="btn tiny ghost" onClick={skip}>
          {t.notNow}
        </button>
      )}
    </div>
  );
}
