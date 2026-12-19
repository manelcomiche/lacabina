"use client";

import { OccupationPicker } from "@/components/OccupationPicker";
import { PlaneGlyph } from "@/components/ui";
import { useT } from "@/lib/lang-context";
import type { OccupationSummary } from "@/lib/occupations";
import { useStore } from "@/lib/store";
import type { PanelFrame } from "../panel-frame";
import { T, type Texts } from "./texts";

type Choose = (o: OccupationSummary | null) => void;

/** The frame of «Quina és la teva feina?»: go on with the office tasks of the pilot, or with the occupation chosen. */
export function jobQuestionFrame(t: Texts, { occupation, onChoose, onContinue }: { occupation: string | null; onChoose: Choose; onContinue: () => void }): PanelFrame {
  return {
    title: t.jobTitle,
    lede: t.jobLede,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={() => onChoose(null)}>
          {/* One flex item: the button's gap would otherwise split «No la trobo» from the rest. */}
          <span>
            {t.skip}
            <span className="hide-xs">{t.skipRest}</span>
          </span>
        </button>
        {occupation && (
          <button type="button" className="btn orange" onClick={onContinue}>
            {t.continue} <PlaneGlyph size={15} />
          </button>
        )}
      </>
    ),
  };
}

/** «Quina és la teva feina?»: search the occupation (changing it clears what depended on it). */
export function JobQuestion({ onChoose }: { onChoose: Choose }) {
  const { occupation, tasks } = useStore();
  const t = useT(T);
  return (
    <>
      <OccupationPicker value={occupation} onChoose={onChoose} label={t.searchLabel} />
      {tasks.length > 0 && <p className="note small job-warning">{t.changeWarning}</p>}
      <details className="disclosure job-not-found">
        <summary>{t.notFoundQ}</summary>
        <p>{t.notFoundA}</p>
        <p>{t.notFoundIsco}</p>
      </details>
    </>
  );
}
