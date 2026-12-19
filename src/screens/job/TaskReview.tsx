"use client";

import { useState } from "react";
import { FlagButton } from "@/components/FlagButton";
import { LuggageTag } from "@/components/metaphors";
import { AiMetaLine, Copilot, Icon, OriginTag, PlaneGlyph } from "@/components/ui";
import { useLang, useT } from "@/lib/lang-context";
import { shortLabel } from "@/lib/occupation-journey";
import type { OccupationDetail } from "@/lib/occupations";
import { taskLabel, useStore, type UserTask } from "@/lib/store";
import { useData } from "@/lib/use-data";
import type { PanelFrame } from "../panel-frame";
import { T, type Texts } from "./texts";

/** The frame of the review: back to the text, or check in with the tasks kept. */
export function taskReviewFrame(t: Texts, { kept, onBack, onCheckIn }: { kept: number; onBack: () => void; onCheckIn: () => void }): PanelFrame {
  return {
    title: t.reviewTitle,
    lede: t.reviewLede,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onBack}>
          <span aria-hidden="true">←</span> {t.again}
        </button>
        <button type="button" className="btn orange" onClick={onCheckIn} disabled={!kept}>
          {kept ? t.continueTasks(kept) : t.keepOne} <PlaneGlyph size={15} />
        </button>
      </>
    ),
  };
}

type Props = {
  detail: OccupationDetail | null;
  general: boolean;
  /** The "add a missing task" field (kept by the screen, so it survives a trip back to the text). */
  draft: string;
  onDraft: (text: string) => void;
};

/**
 * «Aquestes són les teves tasques?»: the list as luggage tags the person keeps or drops, rewords
 * and completes. Correcting the copilot is the first thing learnt here.
 */
export function TaskReview({ detail, general, draft, onDraft }: Props) {
  const { tasks, tasksMeta, set } = useStore();
  const lang = useLang();
  const t = useT(T);
  const { CATALOG_BY_ID } = useData();
  const [editing, setEditing] = useState<string | null>(null);

  const code = (x: UserTask) =>
    x.catalogId ? CATALOG_BY_ID[x.catalogId].short.slice(0, 3).toUpperCase() : x.ilo ? shortLabel(taskLabel(x, lang, detail), lang).slice(0, 3).toUpperCase() : t.ownCode;
  const toggle = (id: string) => set("tasks", tasks.map((x) => (x.id === id ? { ...x, kept: !x.kept } : x)));
  const edit = (id: string, v: string) => set("tasks", tasks.map((x) => (x.id === id ? { ...x, text: v } : x)));
  const add = () => {
    if (!draft.trim()) return;
    set("tasks", [...tasks, { id: `u${Date.now()}`, text: draft.trim(), origin: "persona", kept: true }]);
    onDraft("");
  };

  return (
    <>
      {tasksMeta && (
        <Copilot meta={tasksMeta}>
          {t.copilotRead(general)}
          <b>{t.correctMe}</b>
          {t.correctRest}
        </Copilot>
      )}
      <div className="tags" role="list">
        {tasks.map((x) => {
          const text = taskLabel(x, lang, detail);
          return (
            <div role="listitem" key={x.id}>
              <LuggageTag
                code={code(x)}
                on={x.kept}
                onToggle={() => toggle(x.id)}
                aside={
                  <>
                    <OriginTag origin={x.origin} />
                    {/* Only tasks of the public data (4110 catalogue or ILO) can be flagged; the person's own ones have no public ID. */}
                    {(x.catalogId ?? x.ilo) && <FlagButton kind="task" id={(x.catalogId ?? x.ilo)!} about={t.flagAbout(text)} />}
                  </>
                }
              >
                {editing === x.id ? (
                  <input
                    type="text"
                    autoFocus
                    value={text}
                    onChange={(e) => edit(x.id, e.target.value)}
                    onBlur={() => setEditing(null)}
                    onKeyDown={(e) => e.key === "Enter" && setEditing(null)}
                    aria-label={t.taskText}
                  />
                ) : (
                  <button type="button" className="ltag-text" onClick={() => setEditing(x.id)} title={t.edit}>
                    {text} <Icon name="edit" size={12} />
                  </button>
                )}
              </LuggageTag>
            </div>
          );
        })}
      </div>
      <div className="row job-add">
        <input
          type="text"
          aria-label={t.addPlaceholder}
          placeholder={t.addPlaceholder}
          enterKeyHint="done"
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button type="button" className="btn small" onClick={add} aria-label={t.add}>
          <Icon name="check" size={16} />
        </button>
      </div>
      <AiMetaLine meta={tasksMeta} />
      <p className="muted small job-lesson">{t.firstLesson}</p>
    </>
  );
}
