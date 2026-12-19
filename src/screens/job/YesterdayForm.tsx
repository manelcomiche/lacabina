"use client";

import { useMemo } from "react";
import { Thermometer } from "@/components/questionnaires";
import { SafetyCommitments } from "@/components/SafetyCommitments";
import { Copilot, PlaneGlyph } from "@/components/ui";
import { useCopilotStatus } from "@/lib/copilot-client";
import { useLang, useT } from "@/lib/lang-context";
import type { OccupationDetail } from "@/lib/occupations";
import { redact } from "@/lib/pii";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import type { PanelFrame } from "../panel-frame";
import { appendLine, taskIdeas, yesterdayExample, type TaskIdea } from "./task-ideas";
import { T, YESTERDAY, type Texts } from "./texts";

const IDEAS_SHOWN = 6;
/** The copilot needs a few words to find tasks in. */
export const MIN_YESTERDAY = 15;

type FrameArgs = {
  /** The text can be sent: long enough, consent given, and the occupation's tasks loaded. */
  canPropose: boolean;
  /** The list needs the occupation's tasks (general mode). */
  canPick: boolean;
  loading: boolean;
  onPickFromList: () => void;
  onPropose: () => void;
};

/** The frame of «Què vas fer ahir a la feina?»: choose from a list instead, or ask the copilot for tasks. */
export function yesterdayFrame(t: Texts, { canPropose, canPick, loading, onPickFromList, onPropose }: FrameArgs): PanelFrame {
  return {
    title: t.writeTitle,
    lede: t.writeLede,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onPickFromList} disabled={!canPick}>
          <span className="lbl-l">{t.fromList}</span>
          <span className="lbl-s">{t.fromListShort}</span>
        </button>
        <button type="button" className="btn orange" onClick={onPropose} disabled={!canPropose || loading} aria-describedby="write-need">
          {loading ? t.reading : t.suggestTasks} <PlaneGlyph size={15} />
        </button>
      </>
    ),
  };
}

type Props = {
  /** The occupation's ISCO code in the general mode (any occupation but the pilot), else null. */
  isco: string | null;
  detail: OccupationDetail | null;
  consent: boolean;
  onConsent: (on: boolean) => void;
  /** The three commitments were read (stored when the person agrees or goes to the list). */
  onCommitmentsSeen: () => void;
  /** The "more ideas" buttons are all shown (kept by the screen, so it survives a look at the list). */
  allIdeas: boolean;
  onAllIdeas: () => void;
  loading: boolean;
};

/**
 * «Què vas fer ahir a la feina?»: the person writes their day, sees exactly what will leave the
 * device (personal data hidden), reads the three commitments and agrees before the copilot reads it.
 */
export function YesterdayForm({ isco, detail, consent, onConsent, onCommitmentsSeen, allIdeas, onAllIdeas, loading }: Props) {
  const { yesterday, set } = useStore();
  const status = useCopilotStatus();
  const lang = useLang();
  const t = useT(T);
  const { EXAMPLE_CHIPS } = useData();
  const general = !!isco;
  // The pilot (ISCO 4110) keeps its reviewed, everyday phrases; any other occupation gets its ILO tasks.
  const ideas = useMemo<TaskIdea[]>(
    () => (general ? taskIdeas(detail?.tasks, lang) : EXAMPLE_CHIPS.map((c) => ({ id: c, label: c, sentence: c }))),
    [general, detail, lang, EXAMPLE_CHIPS],
  );
  const preview = useMemo(() => redact(yesterday, lang), [yesterday, lang]);
  const consentText = !status ? t.checkingCopilot : status.enabled ? t.consentLive : t.consentDemo;

  return (
    <>
      <Thermometer moment="before" />
      <label htmlFor="ahir" className="field-label">
        {t.writeLabel}
      </label>
      <p className="muted small" id="ahir-ajuda">
        {t.writeHelp}
      </p>
      {/* No placeholder: a grey example inside the box read as text already written (owner, 13/12/2026). */}
      <textarea id="ahir" className="job-yesterday" aria-describedby="ahir-ajuda ahir-exemple" rows={5} value={yesterday} onChange={(e) => set("yesterday", e.target.value)} />
      <p className="muted small job-example" id="ahir-exemple">
        {general ? yesterdayExample(detail?.tasks, lang) : YESTERDAY[lang].pilot}
      </p>
      {ideas.length > 0 && (
        <>
          <p className="muted small job-ideas-help" id="idees-ajuda">
            {t.ideasHelp}
          </p>
          <div className="chips" role="group" aria-label={t.ideas} aria-describedby="idees-ajuda">
            {(allIdeas || ideas.length <= IDEAS_SHOWN + 2 ? ideas : ideas.slice(0, IDEAS_SHOWN)).map((c) => {
              const added = yesterday.includes(c.sentence);
              return (
                <button key={c.id} type="button" className="chip" aria-pressed={added} disabled={added} onClick={() => set("yesterday", appendLine(yesterday, c.sentence))}>
                  {added ? "✓" : "+"} {c.label}
                </button>
              );
            })}
            {!allIdeas && ideas.length > IDEAS_SHOWN + 2 && (
              <button type="button" className="chip chip-more" onClick={onAllIdeas}>
                {t.moreIdeas(ideas.length - IDEAS_SHOWN)}
              </button>
            )}
          </div>
        </>
      )}
      {yesterday.trim() && (
        <div className="preview" aria-live="polite">
          <b>{t.previewHead(preview.count)}</b>
          {"\n"}
          {preview.text.split(/(\[[A-ZÀÈÉÍÒÓÚ_]+\])/).map((part, i) => (/^\[[A-ZÀÈÉÍÒÓÚ_]+\]$/.test(part) ? <mark key={i}>{part}</mark> : part))}
        </div>
      )}
      <SafetyCommitments />
      <label className="consent">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            onConsent(e.target.checked);
            if (e.target.checked) onCommitmentsSeen();
          }}
          disabled={!status}
        />
        <span>{consentText}</span>
      </label>
      {isco && status?.enabled && <p className="muted small">{t.iscoSent(isco)}</p>}
      <p id="write-need" className="muted small need" aria-live="polite">
        {yesterday.trim().length < MIN_YESTERDAY ? t.needMore : !consent ? t.needConsent : t.needReady}
      </p>
      {loading && <Copilot loading />}
    </>
  );
}
