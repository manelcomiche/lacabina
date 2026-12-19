"use client";

import { useEffect, useState, type ReactNode } from "react";
import { COMMITMENT_IDS } from "@/components/SafetyCommitments";
import { Panel } from "@/components/ui";
import { askCopilot } from "@/lib/copilot-client";
import { occContext } from "@/lib/copilot";
import { useLang, useLocalRouter, useT } from "@/lib/lang-context";
import { track, writeJourney } from "@/lib/metrics";
import { startTasksClock, useChooseOccupation } from "@/lib/occupation-choice";
import { generalIsco } from "@/lib/occupation-journey";
import { taskText, type OccupationSummary } from "@/lib/occupations";
import { redact } from "@/lib/pii";
import { useStore, type UserTask } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { useOccupationDetail } from "@/lib/use-occupation";
import type { PanelFrame } from "../panel-frame";
import { countValidation } from "./count-validation";
import { JobQuestion, jobQuestionFrame } from "./JobQuestion";
import { OccupationLine } from "./OccupationLine";
import { TaskPicker, taskPickerFrame } from "./TaskPicker";
import { TaskReview, taskReviewFrame } from "./TaskReview";
import { T } from "./texts";
import { MIN_YESTERDAY, YesterdayForm, yesterdayFrame } from "./YesterdayForm";

type Phase = "job" | "write" | "review" | "pick";

// Step «La teva feina» (/punt-de-partida): the occupation, then the person's tasks, written in
// their own words for the copilot to find (or ticked from a list), and checked by them as luggage
// tags. The state the phases share (consent, ticks, the field to add a task) lives here, so going
// back and forth between them keeps it.
export default function JobScreen() {
  const { yesterday, tasks, update, earn, ready, occupation, occupationAsked, stamps, checklist, set } = useStore();
  const chooseOccupation = useChooseOccupation();
  const router = useLocalRouter();
  const lang = useLang();
  const t = useT(T);
  const { CATALOG_BY_ID } = useData();
  const [phase, setPhase] = useState<Phase>("write");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [allIdeas, setAllIdeas] = useState(false);

  // General mode: any occupation but ISCO 4110 (lib/occupation-journey.ts).
  const isco = generalIsco(occupation);
  const occ = useOccupationDetail(isco);
  const detail = occ.status === "ready" ? occ.detail : null;
  const general = !!isco;

  useEffect(() => {
    if (!ready) return;
    setPhase(!occupationAsked ? "job" : tasks.length ? "review" : "write");
    // only on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Indicator "time to the validated list": the clock starts when the person first meets the
  // occupation question with no list yet (on the home page, or here if they came straight in).
  useEffect(() => {
    if (ready && phase !== "review") startTasksClock(tasks.length > 0);
  }, [ready, phase, tasks.length]);

  // Anyone arriving here directly (a link, the menu) gets the home page's first stamp too («A bord»).
  useEffect(() => {
    if (ready && !stamps.includes("embarcament")) earn("embarcament");
  }, [ready, stamps, earn]);

  // Choosing (or skipping) the occupation: lib/occupation-choice.ts (shared with the home page).
  const choose = (o: OccupationSummary | null) => {
    const { sameMode, hadTasks } = chooseOccupation(o);
    setPicked([]);
    setPhase(sameMode && hadTasks ? "review" : "write");
  };

  const propose = async () => {
    setLoading(true);
    // What leaves the device: the text with the personal data hidden (the preview the person saw).
    const sent = redact(yesterday, lang).text;
    let proposed: UserTask[];
    let res;
    if (general && detail) {
      res = await askCopilot("tasks", { text: sent, isco: detail.code }, { text: sent, isco: detail.code, occ: occContext(detail) });
      const byId = new Map(detail.tasks.map((x) => [x.id, x]));
      proposed = [
        ...res.data.matches
          .filter((id) => byId.has(id))
          .map((id) => ({ id, text: taskText(byId.get(id)!, lang), origin: "ia" as const, ilo: id, score: byId.get(id)!.score, kept: true })),
        ...res.data.extra.map((text, i) => ({ id: `x${Date.now()}${i}`, text, origin: "ia" as const, kept: true })),
      ];
    } else {
      res = await askCopilot("tasks", { text: sent });
      proposed = [
        ...res.data.matches.filter((id) => CATALOG_BY_ID[id]).map((id) => ({ id, text: CATALOG_BY_ID[id].text, origin: "ia" as const, catalogId: id, kept: true })),
        ...res.data.extra.map((text, i) => ({ id: `x${Date.now()}${i}`, text, origin: "ia" as const, kept: true })),
      ];
    }
    const meta = { model: res.model, simulated: res.simulated, at: res.generatedAt };
    update(() => ({ tasks: proposed, tasksMeta: meta }));
    track("tasks_list", res.simulated ? "demo" : "ia");
    writeJourney((j) => ({ ...j, pending: "copilot", proposed: proposed.map(({ id, text }) => ({ id, text })) }));
    setLoading(false);
    setPhase("review");
  };

  const fromCatalog = () => {
    const chosen: UserTask[] = general
      ? (detail?.tasks ?? []).filter((x) => picked.includes(x.id)).map((x) => ({ id: x.id, text: taskText(x, lang), origin: "persona", ilo: x.id, score: x.score, kept: true }))
      : picked.map((id) => ({ id, text: CATALOG_BY_ID[id].text, origin: "persona", catalogId: id, kept: true }));
    update(() => ({ tasks: chosen, tasksMeta: null }));
    writeJourney((j) => ({ ...j, pending: "cataleg", proposed: undefined }));
    setPhase("review");
  };

  const checkIn = () => {
    countValidation(tasks);
    earn("facturacio");
    router.push("/lectura");
  };

  // The three commitments were read on this screen: stored as the old checklist (compatibility).
  const commitmentsSeen = () => {
    if (COMMITMENT_IDS.some((c) => !checklist.includes(c))) set("checklist", [...COMMITMENT_IDS]);
  };

  // One Panel for every phase (see PanelFrame): each phase gives its frame and its content.
  let frame: PanelFrame;
  let body: ReactNode;
  if (phase === "job") {
    frame = jobQuestionFrame(t, { occupation, onChoose: choose, onContinue: () => setPhase(tasks.length ? "review" : "write") });
    body = <JobQuestion onChoose={choose} />;
  } else if (phase === "pick") {
    frame = taskPickerFrame(t, { general, picked: picked.length, onBack: () => setPhase("write"), onConfirm: fromCatalog });
    body = <TaskPicker detail={detail} general={general} picked={picked} onPick={setPicked} />;
  } else if (phase === "write") {
    // The general mode needs the occupation's tasks loaded before either way on.
    const tasksReady = !(general && !detail);
    frame = yesterdayFrame(t, {
      canPropose: consent && yesterday.trim().length >= MIN_YESTERDAY && tasksReady,
      canPick: tasksReady,
      loading,
      onPickFromList: () => {
        commitmentsSeen();
        setPhase("pick");
      },
      onPropose: propose,
    });
    body = (
      <YesterdayForm
        isco={isco}
        detail={detail}
        consent={consent}
        onConsent={setConsent}
        onCommitmentsSeen={commitmentsSeen}
        allIdeas={allIdeas}
        onAllIdeas={() => setAllIdeas(true)}
        loading={loading}
      />
    );
  } else {
    frame = taskReviewFrame(t, { kept: tasks.filter((x) => x.kept).length, onBack: () => setPhase("write"), onCheckIn: checkIn });
    body = <TaskReview detail={detail} general={general} draft={draft} onDraft={setDraft} />;
  }

  return (
    <Panel {...frame}>
      {phase !== "job" && <OccupationLine occ={occ} onChange={() => setPhase("job")} />}
      {body}
    </Panel>
  );
}
