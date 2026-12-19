"use client";

import { PlaneGlyph } from "@/components/ui";
import { useLang, useT } from "@/lib/lang-context";
import { taskText, type OccupationDetail } from "@/lib/occupations";
import { useData } from "@/lib/use-data";
import type { PanelFrame } from "../panel-frame";
import { T, type Texts } from "./texts";

/** The frame of the list: back to writing, or on with the tasks ticked. */
export function taskPickerFrame(t: Texts, { general, picked, onBack, onConfirm }: { general: boolean; picked: number; onBack: () => void; onConfirm: () => void }): PanelFrame {
  return {
    title: t.pickTitle,
    lede: general ? t.pickLedeGeneral : t.pickLede,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onBack}>
          {t.writeIt}
        </button>
        <button type="button" className="btn orange" disabled={!picked} onClick={onConfirm}>
          {picked ? t.continueWith(picked) : t.tickOne} <PlaneGlyph size={15} />
        </button>
      </>
    ),
  };
}

type Props = {
  /** The occupation's atlas entry in the general mode; null for the pilot's catalogue. */
  detail: OccupationDetail | null;
  general: boolean;
  picked: string[];
  onPick: (ids: string[]) => void;
};

/** The tasks as a list to tick, with no writing and no AI: the ILO's for the occupation, or the pilot's catalogue. */
export function TaskPicker({ detail, general, picked, onPick }: Props) {
  const lang = useLang();
  const t = useT(T);
  const { TASK_CATALOG } = useData();
  const toggle = (id: string) => onPick(picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id]);
  const options = general ? (detail?.tasks ?? []).map((x) => ({ id: x.id, text: taskText(x, lang) })) : TASK_CATALOG;
  return (
    <>
      <div className="catalog">
        {options.map((x) => (
          <button key={x.id} type="button" className="pill-toggle" aria-pressed={picked.includes(x.id)} onClick={() => toggle(x.id)}>
            {x.text}
          </button>
        ))}
      </div>
      {general && <p className="muted small">{t.iloTranslated}</p>}
    </>
  );
}
