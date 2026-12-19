"use client";

import { AiMetaLine, Icon, PlaneGlyph } from "@/components/ui";
import { useLang, useT } from "@/lib/lang-context";
import { modelAttr } from "@/lib/store";
import { checkResult, reviewInstruction, WORKSHOP_MIN, type WorkshopCase } from "@/lib/workshop";
import type { PanelFrame } from "../panel-frame";
import type { Attempt } from "./attempt";
import { T, type Texts } from "./texts";
import styles from "./workshop.module.css";

/** The automatic check of a model's result (no AI): key facts missing, figures not in the document, things to avoid. */
function AutoCheck({ auto }: { auto: ReturnType<typeof checkResult> }) {
  const t = useT(T);
  const clean = !auto.missing.length && !auto.added.length && !auto.avoid.length;
  if (clean) return <b>{t.clean}</b>;
  return (
    <ul className={styles.auto}>
      {auto.missing.length > 0 && (
        <li>
          {t.missing} <b>{auto.missing.join("; ")}</b>. {t.missingTail}
        </li>
      )}
      {auto.added.length > 0 && (
        <li>
          {t.added} <b>{auto.added.join(", ")}</b>.
        </li>
      )}
      {auto.avoid.map((a) => (
        <li key={a}>{a}</li>
      ))}
    </ul>
  );
}

/** The frame of the feedback: rewrite and compare, or log the workshop in the logbook. */
export function feedbackFrame(t: Texts, { c, onRewrite, onSave }: { c: WorkshopCase; onRewrite: () => void; onSave: () => void }): PanelFrame {
  return {
    eyebrow: t.eyebrow(c.title),
    title: t.feedbackTitle,
    lede: t.feedbackLede,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onRewrite}>
          {t.rewriteCompare}
        </button>
        <button type="button" className="btn orange" onClick={onSave}>
          {t.log(WORKSHOP_MIN)} <PlaneGlyph size={15} />
        </button>
      </>
    ),
  };
}

type Props = {
  c: WorkshopCase;
  /** Every attempt at this case; the last one is the one on screen, compared with the one before. */
  attempts: Attempt[];
  onAnother: () => void;
};

/** 4. Feedback: the instruction point by point (deterministic, no marks), the comparison with the previous try, and the automatic check. */
export function Feedback({ c, attempts, onAnother }: Props) {
  const lang = useLang();
  const t = useT(T);
  const current = attempts[attempts.length - 1];
  const previous = attempts.length > 1 ? attempts[attempts.length - 2] : undefined;
  const checks = reviewInstruction(c, current.instruction, { hidden: current.hidden, reviewed: true }, lang);
  const auto = checkResult(c, current.instruction, current.result, lang);
  const before = previous ? reviewInstruction(c, previous.instruction, { hidden: previous.hidden }, lang) : null;
  const gained = before ? checks.filter((x, i) => x.id !== "review" && x.present && !before[i].present) : [];
  const lost = before ? checks.filter((x, i) => x.id !== "review" && !x.present && before[i].present) : [];

  return (
    <>
      <p className="section-label">{t.instruction}</p>
      <p className={styles.instruction}>{current.instruction}</p>
      <ul className={styles.checks}>
        {checks.map((x) => (
          <li key={x.id} className={`${styles.check} ${x.present ? styles.present : ""}`}>
            <span className={styles.icon} aria-hidden="true">
              <Icon name={x.present ? "check" : "spark"} size={13} />
            </span>
            <span>
              <b>{x.label}</b>
              <span className={styles.status}>{x.present ? (x.id === "review" ? t.statusDone : t.statusPresent) : x.id === "review" ? t.statusYours : t.statusIdea}</span>
              <p>{x.note}</p>
            </span>
          </li>
        ))}
      </ul>

      {previous && before && (
        <>
          <p className="section-label">{t.beforeNow}</p>
          <p className={`small ${styles.flush}`}>
            {gained.length ? (
              <>
                {t.gained} <b>{gained.map((x) => x.label.split(":")[0].toLowerCase()).join(", ")}</b>.{" "}
              </>
            ) : lost.length ? null : (
              t.same
            )}
            {lost.length ? (
              <>
                {t.lost} <b>{lost.map((x) => x.label.split(":")[0].toLowerCase()).join(", ")}</b>.
              </>
            ) : null}
          </p>
          <div className={styles.compare}>
            {[
              { a: previous, label: t.attempt(attempts.length - 1) },
              { a: current, label: t.attemptNow(attempts.length) },
            ].map(({ a, label }) => (
              <div key={label}>
                <h3>{label}</h3>
                <p className={styles.instruction}>{a.instruction}</p>
                <p className={styles.result} data-generat-per-ia={!a.meta.simulated} data-model={modelAttr(a.meta)}>
                  {a.offTopic ? t.offTopicShort : a.result}
                </p>
                <AiMetaLine meta={a.meta} />
              </div>
            ))}
          </div>
          {(previous.prepared || current.prepared) && <p className="muted small">{t.preparedCompare}</p>}
        </>
      )}

      <p className="section-label">{t.autoTitle}</p>
      <div className="note">
        {current.prepared && (
          <>
            <b>{t.plantedSlips}</b>
            <ul className={styles.auto}>
              {c.demoSlips.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        )}
        {!current.prepared && <AutoCheck auto={auto} />}
        <p className={`small muted ${styles.autoScope}`}>{t.autoScope}</p>
      </div>

      <div className="tip">
        <Icon name="spark" size={18} />
        <span>
          <b>{t.whyTitle}</b> {t.whyText}
        </span>
      </div>
      <p className={`small ${styles.another}`}>
        <button type="button" className="btn ghost small" onClick={onAnother}>
          {t.another}
        </button>
      </p>
    </>
  );
}
