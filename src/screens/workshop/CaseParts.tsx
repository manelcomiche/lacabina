"use client";

import { AiMetaLine } from "@/components/ui";
import { useT } from "@/lib/lang-context";
import { modelAttr } from "@/lib/store";
import type { WorkshopCase } from "@/lib/workshop";
import type { Attempt } from "./attempt";
import styles from "./workshop.module.css";
import { T } from "./texts";

/** The task and its made-up document (the source of truth), open until the first attempt. */
export function CaseBrief({ c, open }: { c: WorkshopCase; open: boolean }) {
  const t = useT(T);
  return (
    <>
      <div className="strip">
        <span className="strip-k">
          {t.brief} · {c.family}
        </span>
        <b>{c.goal}</b>
      </div>
      <details className={`notes ${styles.notes}`} open={open}>
        <summary>
          {c.docTitle} · {t.madeUpDoc}
        </summary>
        <ul>
          {c.doc.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </details>
    </>
  );
}

/** Why a prepared example is on screen instead of the model's answer. */
export function PreparedNote({ kind }: { kind: "demo" | "rebutjada" }) {
  const t = useT(T);
  return (
    <div className="note ink" role="note">
      {kind === "demo" ? (
        <>
          <b>{t.demoHead}</b> {t.demoBody}
        </>
      ) : (
        <>
          <b>{t.rejectedHead}</b> {t.rejectedBody}
        </>
      )}
    </div>
  );
}

/** The result as a document, labelled as AI-generated or as a prepared example. */
export function ResultDoc({ c, attempt }: { c: WorkshopCase; attempt: Attempt }) {
  const t = useT(T);
  const { meta, prepared } = attempt;
  return (
    <>
      <div className="doc" role="group" aria-label={prepared ? t.prepared : t.aiResult} data-generat-per-ia={!meta.simulated} data-model={modelAttr(meta)}>
        <span className="tag ia ai-tag">{prepared ? t.prepared : t.aiTag}</span>
        <p className="doc-title">{c.title}</p>
        <p className={styles.result}>{attempt.result}</p>
      </div>
      <AiMetaLine meta={meta} />
    </>
  );
}
