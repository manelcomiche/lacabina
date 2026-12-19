"use client";

import { AiMetaLine, Copilot, Icon, PlaneGlyph, StepEyebrow } from "@/components/ui";
import type { FlightId, FlightLine } from "@/lib/data";
import { plantedError, type Flight } from "@/lib/flights";
import { useLang, useT } from "@/lib/lang-context";
import { modelAttr, type AiMeta } from "@/lib/store";
import { useData } from "@/lib/use-data";
import type { PanelFrame } from "../panel-frame";
import styles from "./simulator.module.css";
import { T, type Texts } from "./texts";

/** The frame of the flight: change flight or finish (draft); another try or save it (debrief). */
export function flightReviewFrame(
  t: Texts,
  { phase, flight, marked, onChangeFlight, onFinish, onRetry, onSave }: { phase: "draft" | "debrief"; flight: Flight; marked: number; onChangeFlight: () => void; onFinish: () => void; onRetry: () => void; onSave: () => void },
): PanelFrame {
  const debrief = phase === "debrief";
  return {
    eyebrow: <StepEyebrow path="/vol" extra={flight.title} />,
    title: debrief ? t.debriefTitle : t.draftTitle,
    className: "wide",
    foot: debrief ? (
      <>
        <button type="button" className="btn ghost small" onClick={onRetry}>
          <span className="lbl-l">{t.anotherTry}</span>
          <span className="lbl-s">{t.repeat}</span>
        </button>
        <button type="button" className="btn orange" onClick={onSave}>
          {t.saveToPassport} <PlaneGlyph size={15} />
        </button>
      </>
    ) : (
      <>
        <button type="button" className="btn ghost small" onClick={onChangeFlight}>
          <span aria-hidden="true">←</span> <span className="lbl-l">{t.changeFlight}</span>
          <span className="lbl-s">{t.changeShort}</span>
        </button>
        <button type="button" className="btn orange" onClick={onFinish}>
          {t.finished(marked)}
        </button>
      </>
    ),
  };
}

type Props = {
  /** `draft`: the person marks the lines that do not match the notes; `debrief`: what each line was. */
  phase: "draft" | "debrief";
  flight: Flight;
  flightId: FlightId;
  lines: FlightLine[];
  meta: AiMeta | null;
  /** The lines the person marked. */
  flags: Set<number>;
  onFlip: (line: number) => void;
  /** Minutes to log, chosen in the debrief. */
  minutes: number;
  onMinutes: (min: number) => void;
};

/** The copilot's document next to the notes (the source of truth): first to review, then reviewed together. */
export function FlightReview({ phase, flight, flightId, lines, meta, flags, onFlip, minutes, onMinutes }: Props) {
  const t = useT(T);
  const lang = useLang();
  const { FLIGHT_LENGTHS: lengths } = useData();
  const debrief = phase === "debrief";
  return (
    <>
      {debrief ? (
        <Copilot meta={meta}>
          {t.debrief(lines.filter((l) => l.error).length)}
          <b>{t.debriefBold}</b>
          {t.debriefRest}
        </Copilot>
      ) : (
        <p className="vol-instr">
          {flight.brief} <b>{t.tapLines}</b>
        </p>
      )}

      <div className="vol-grid">
        <details className="notes" open={debrief ? undefined : true}>
          <summary>
            {flight.notesTitle} · {t.sourceOfTruth}
          </summary>
          <ul>
            {flight.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </details>

        <div className="doc" role="group" aria-label={t.aiDoc} data-generat-per-ia={meta ? !meta.simulated : undefined} data-model={modelAttr(meta)}>
          <span className="tag ia ai-tag">{meta?.simulated ? t.aiDemo : t.aiGenerated}</span>
          <p className="doc-title">{flight.draftTitle}</p>
          {lines.map((l, i) => {
            const flagged = flags.has(i);
            let cls = flagged ? "flag" : "";
            if (debrief) cls = l.error ? (flagged ? "ok-flag" : "missed") : flagged ? "flag" : "";
            const planted = debrief && l.error ? plantedError(flightId, i, l.error, lang) : null;
            return (
              <div key={i}>
                <button type="button" className={`line ${cls}`} onClick={() => onFlip(i)} aria-pressed={flagged}>
                  {l.text}
                </button>
                {debrief && l.error && (
                  <span className="explain">
                    {flagged ? t.spotted : t.missed}
                    {l.error}
                    {planted && (
                      <span className={styles.depth}>
                        <span>
                          <b>{t.matters}</b> {planted.matters}
                        </span>
                        <span>
                          <b>{t.yours}</b> {planted.yours}
                        </span>
                      </span>
                    )}
                  </span>
                )}
                {debrief && !l.error && flagged && <span className="explain">{t.wasRight}</span>}
              </div>
            );
          })}
        </div>
      </div>
      <AiMetaLine meta={meta} />

      {debrief && (
        <>
          <div className="tip">
            <Icon name="spark" size={18} />
            <span>
              <b>{t.askBetter}</b> {flight.tip}
            </span>
          </div>
          <h2 className="section-label" id="temps-h">
            {t.timeSpent}
          </h2>
          <div className="timer" role="group" aria-labelledby="temps-h">
            {lengths.map((f) => (
              <button key={f.min} type="button" aria-pressed={minutes === f.min} onClick={() => onMinutes(f.min)}>
                <b>{t.about(f.label)}</b>
              </button>
            ))}
          </div>
          <p className="muted small">{t.logNote}</p>
        </>
      )}
    </>
  );
}
