"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Panel } from "@/components/ui";
import { askCopilot, useCopilotStatus } from "@/lib/copilot-client";
import { shortDate } from "@/lib/dates";
import { useLang, useLocalRouter, useT } from "@/lib/lang-context";
import { track } from "@/lib/metrics";
import { redact } from "@/lib/pii";
import { useStore } from "@/lib/store";
import { casesFor, MAX_INSTRUCTION, MIN_INSTRUCTION, reviewQuestions, workshopCase, WORKSHOP_ID, WORKSHOP_MIN, type ReviewAnswer } from "@/lib/workshop";
import type { PanelFrame } from "../panel-frame";
import type { Attempt, QuestionId } from "./attempt";
import { CasePicker, casePickerFrame } from "./CasePicker";
import { Feedback, feedbackFrame } from "./Feedback";
import { InstructionForm, instructionFrame } from "./InstructionForm";
import { ResultReview, resultReviewFrame } from "./ResultReview";
import { T } from "./texts";

type Phase = "tria" | "escriu" | "revisa" | "retro";

// Taller de pilotatge (/taller): the person picks a task with a synthetic document, writes
// the instruction for the copilot, a real model applies it (demo mode: a prepared
// example, labelled as such), the person reviews the result with a guided list
// and gets deterministic, qualitative feedback on the instruction. No marks.
// Each phase is a file with its content and its frame for the screen's one Panel; the case, the
// draft and the attempts live here.
export default function WorkshopScreen() {
  const { update, earn } = useStore();
  const lang = useLang();
  const t = useT(T);
  const status = useCopilotStatus();
  const router = useLocalRouter();
  const [isco, setIsco] = useState<string | null>(null);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("tria");
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  // Only the latest request may fill the page (the person can go back while it loads).
  const req = useRef(0);

  useEffect(() => {
    // ?isco=4110 puts the cases of that family first; ?cas=w-acta opens one directly.
    const q = new URLSearchParams(window.location.search);
    const code = q.get("isco");
    if (code && /^\d{1,4}$/.test(code)) setIsco(code);
    const c = q.get("cas");
    if (c && workshopCase(c, lang)) {
      setCaseId(c);
      setPhase("escriu");
    }
  }, [lang]);

  const c = caseId ? workshopCase(caseId, lang) : undefined;
  const cases = useMemo(() => casesFor(isco, lang), [isco, lang]);
  const preview = useMemo(() => redact(draft.slice(0, MAX_INSTRUCTION), lang), [draft, lang]);
  const current = attempts.at(-1);
  const live = !!status?.enabled;

  const pick = (id: string) => {
    req.current++;
    setCaseId(id);
    setAttempts([]);
    setDraft("");
    setLoading(false);
    setPhase("escriu");
  };

  const send = async () => {
    if (!c) return;
    const id = ++req.current;
    const instruction = preview.text.trim();
    setLoading(true);
    // Demo mode: nothing leaves the device, the prepared example of the case (in the page's
    // language) is shown here. askCopilot adds the page's language to the request.
    const res = live
      ? await askCopilot("workshop", { caseId: c.id, instruction })
      : { data: { result: c.demo.join("\n"), offTopic: false, prepared: "demo" as const }, simulated: true, model: null, generatedAt: new Date().toISOString() };
    if (id !== req.current) return;
    setAttempts((a) => [
      ...a,
      {
        instruction,
        hidden: preview.count,
        result: res.data.result,
        offTopic: !!res.data.offTopic,
        prepared: res.simulated ? (res.data.prepared ?? "demo") : undefined,
        meta: { model: res.model, simulated: res.simulated, at: res.generatedAt },
        answers: {},
      },
    ]);
    setLoading(false);
    setPhase("revisa");
  };

  const answer = (q: QuestionId, a: ReviewAnswer) => setAttempts((all) => all.map((x, i) => (i === all.length - 1 ? { ...x, answers: { ...x.answers, [q]: a } } : x)));

  const rewrite = () => {
    setDraft(current?.instruction ?? draft);
    setPhase("escriu");
  };

  const save = () => {
    // The logbook date is saved as dd/mm/yyyy in every language.
    const date = shortDate();
    track("workshop_done", attempts.length > 1 ? "reescrit" : "un-intent");
    update((s) => ({ log: [...s.log, { date, flightId: WORKSHOP_ID, min: WORKSHOP_MIN, ai: attempts.some((a) => !a.meta.simulated) }] }));
    earn(WORKSHOP_ID);
    router.push("/passaport?tab=quadern");
  };

  // One Panel for every phase (see PanelFrame): each phase gives its frame and its content.
  let frame: PanelFrame;
  let body: ReactNode;
  if (phase === "tria" || !c) {
    frame = casePickerFrame(t);
    body = <CasePicker cases={cases} onPick={pick} />;
  } else if (phase === "escriu") {
    frame = instructionFrame(t, {
      c,
      rewrite: !!current,
      canSend: !!status && preview.text.trim().length >= MIN_INSTRUCTION && !(live && !consent),
      loading,
      onBack: () => {
        req.current++;
        setLoading(false);
        setPhase(attempts.length ? "revisa" : "tria");
      },
      onSend: send,
    });
    body = (
      <InstructionForm c={c} last={current?.instruction ?? null} draft={draft} onDraft={setDraft} preview={preview} consent={consent} onConsent={setConsent} loading={loading} />
    );
  } else if (!current) {
    return null;
  } else if (phase === "revisa") {
    frame = resultReviewFrame(t, { c, attempt: current, questions: reviewQuestions(lang).length, onRewrite: rewrite, onFeedback: () => setPhase("retro") });
    body = <ResultReview c={c} attempt={current} onAnswer={answer} />;
  } else {
    frame = feedbackFrame(t, { c, onRewrite: rewrite, onSave: save });
    body = <Feedback c={c} attempts={attempts} onAnother={() => setPhase("tria")} />;
  }
  return <Panel {...frame}>{body}</Panel>;
}
