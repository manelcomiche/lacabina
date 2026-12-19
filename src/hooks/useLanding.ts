import { useState } from "react";
import { messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { useCounting, useOffer } from "@/lib/metrics";
import { finalCheck } from "@/lib/questionnaires";

/** How a questionnaire of the landing ended. */
export type Settled = "answered" | "skipped";
export type LandingStepId = "quiz" | "thermo" | "sus";
export type LandingStep = { id: LandingStepId; label: string; size: string; min: number; state: "pending" | Settled };
export type Landing = { steps: LandingStep[]; counting: boolean; settle: (id: LandingStepId, s: Settled) => void; thermo: boolean; sus: boolean };

const T = messages({
  ca: {
    stepLabel: { thermo: "Com et sents", sus: "Què t'ha semblat" } as Record<Exclude<LandingStepId, "quiz">, string>,
    stepSize: { quiz: "5 afirmacions", thermo: "1 pregunta", sus: "10 frases" } as Record<LandingStepId, string>,
  },
  en: {
    stepLabel: { thermo: "How you feel", sus: "What you thought" },
    stepSize: { quiz: "5 statements", thermo: "1 question", sus: "10 statements" },
  },
});

/**
 * The steps of the passport's landing (components/questionnaires/Landing.tsx) for this person:
 * the final check always; the thermometer and the SUS only while counting is on and they were not
 * answered or skipped before on this device.
 */
export function useLanding(quizDone: boolean): Landing {
  const t = useT(T);
  const lang = useLang();
  const counting = useCounting();
  const thermo = useOffer("thermo_after");
  const offerSus = useOffer("sus");
  const [settled, setSettled] = useState<Partial<Record<LandingStepId, Settled>>>({});
  const steps: LandingStep[] = [{ id: "quiz", label: finalCheck(lang).title, size: t.stepSize.quiz, min: 1, state: quizDone ? "answered" : "pending" }];
  if (thermo) steps.push({ id: "thermo", label: t.stepLabel.thermo, size: t.stepSize.thermo, min: 0.25, state: settled.thermo ?? "pending" });
  if (offerSus) steps.push({ id: "sus", label: t.stepLabel.sus, size: t.stepSize.sus, min: 2, state: settled.sus ?? "pending" });
  return { steps, counting, thermo, sus: offerSus, settle: (id, s) => setSettled((p) => ({ ...p, [id]: s })) };
}
