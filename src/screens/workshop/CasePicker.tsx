"use client";

import Link from "@/components/LocalLink";
import { Icon } from "@/components/ui";
import { useCopilotStatus } from "@/lib/copilot-client";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { WORKSHOP_ID, WORKSHOP_MIN, type WorkshopCase } from "@/lib/workshop";
import type { PanelFrame } from "../panel-frame";
import { T, type Texts } from "./texts";
import styles from "./workshop.module.css";

/** The frame of the cases: back to the simulator, and how long it takes. */
export function casePickerFrame(t: Texts): PanelFrame {
  return {
    eyebrow: (
      <>
        <span className="step-opt">{t.optional}</span> {t.pickEyebrow}
      </>
    ),
    title: t.pickTitle,
    lede: t.pickLede,
    foot: (
      <>
        <Link className="btn ghost small" href="/vol">
          {t.simulator}
        </Link>
        <span className="muted small">
          {WORKSHOP_MIN} min · {t.noMark}
        </span>
      </>
    ),
  };
}

/** 1. Pick a task: the cases of the person's family first, each with its made-up document. */
export function CasePicker({ cases, onPick }: { cases: WorkshopCase[]; onPick: (id: string) => void }) {
  const { log } = useStore();
  const status = useCopilotStatus();
  const t = useT(T);
  const done = log.some((l) => l.flightId === WORKSHOP_ID);
  return (
    <>
      <div className={`hub ${styles.cases}`} role="list">
        {cases.map((x) => (
          <div role="listitem" key={x.id}>
            <button type="button" className={`cart ${styles.case}`} onClick={() => onPick(x.id)}>
              <span className="ico">
                <Icon name={x.kind === "data" ? "clipboard" : "edit"} size={18} />
              </span>
              <span className={styles.family}>{x.family}</span>
              <b>{x.title}</b>
              <small>{x.goal}</small>
            </button>
          </div>
        ))}
      </div>
      <div className="note">
        <b>{t.madeUp}</b> {t.filterNote} {status == null ? "" : status.enabled ? t.liveNote : t.demoNote}
      </div>
      {done && <p className={`muted small ${styles.flush}`}>{t.done}</p>}
    </>
  );
}
