"use client";

import { Copilot, PlaneGlyph } from "@/components/ui";
import { useCopilotStatus } from "@/lib/copilot-client";
import { promptChecklist } from "@/lib/games";
import { useLang, useT } from "@/lib/lang-context";
import { MAX_INSTRUCTION, type WorkshopCase } from "@/lib/workshop";
import type { PanelFrame } from "../panel-frame";
import { CaseBrief } from "./CaseParts";
import { T, type Texts } from "./texts";
import styles from "./workshop.module.css";

/** A marker the personal-data filter left in the text, e.g. "[NOM]". */
const MARKER = /(\[[A-ZÀÈÉÍÒÓÚ]+\])/;

type FrameArgs = {
  c: WorkshopCase;
  rewrite: boolean;
  /** The instruction can be sent: long enough, the copilot's state known, and consent given when it is live. */
  canSend: boolean;
  loading: boolean;
  onBack: () => void;
  onSend: () => void;
};

/** The frame of the instruction: back to the result (or the cases), or send it. */
export function instructionFrame(t: Texts, { c, rewrite, canSend, loading, onBack, onSend }: FrameArgs): PanelFrame {
  return {
    eyebrow: t.eyebrow(c.title),
    title: rewrite ? t.rewriteTitle : t.writeTitle,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onBack}>
          ← {rewrite ? t.backResult : t.backCases}
        </button>
        <button type="button" className="btn orange" onClick={onSend} disabled={loading || !canSend}>
          {loading ? t.working : t.send} <PlaneGlyph size={15} />
        </button>
      </>
    ),
  };
}

type Props = {
  c: WorkshopCase;
  /** The last attempt's instruction, when this is a rewrite. */
  last: string | null;
  draft: string;
  onDraft: (text: string) => void;
  /** What will leave the device: the draft through the personal-data filter. */
  preview: { text: string; count: number };
  consent: boolean;
  onConsent: (on: boolean) => void;
  loading: boolean;
};

/** 2. Write the instruction: the case, the previous try, the text that will be sent and the consent. */
export function InstructionForm({ c, last, draft, onDraft, preview, consent, onConsent, loading }: Props) {
  const status = useCopilotStatus();
  const lang = useLang();
  const t = useT(T);
  const live = !!status?.enabled;
  const rewrite = last !== null;
  return (
    <>
      <CaseBrief c={c} open={!rewrite} />
      {rewrite ? (
        <div className="note teal">
          <b>{t.previous}</b>
          <p className={styles.instruction}>{last}</p>
        </div>
      ) : null}
      <label htmlFor="instruccio" className={`section-label ${styles.label}`}>
        {t.label}
      </label>
      <textarea
        id="instruccio"
        rows={5}
        maxLength={MAX_INSTRUCTION}
        value={draft}
        placeholder={t.placeholder}
        aria-describedby="instruccio-ajuda"
        onChange={(e) => onDraft(e.target.value)}
      />
      <span className={styles.counter} id="instruccio-ajuda">
        {draft.length}/{MAX_INSTRUCTION} {t.counter}
      </span>
      <details className={`notes ${styles.notes}`}>
        <summary>{t.goodInstruction}</summary>
        <ul>
          {promptChecklist(lang)
            .slice(0, 4)
            .map((x) => (
              <li key={x}>{x}</li>
            ))}
        </ul>
      </details>
      {draft.trim() && (
        <div className="preview" aria-live="polite">
          <b>{t.leaves(preview.count)}</b>
          {"\n"}
          {preview.text.split(MARKER).map((part, i) => (MARKER.test(part) ? <mark key={i}>{part}</mark> : part))}
        </div>
      )}
      {live ? (
        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(e) => onConsent(e.target.checked)} />
          <span>{t.consent}</span>
        </label>
      ) : (
        <p className="muted small">{status ? t.demoMode : t.checking}</p>
      )}
      {loading && <Copilot loading />}
    </>
  );
}
