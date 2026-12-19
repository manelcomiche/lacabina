"use client";

import { useState } from "react";
import Link from "@/components/LocalLink";
import { fmtDate } from "@/components/ResourceList";
import { NextLink, Panel } from "@/components/ui";
import { aiTasks, TOOLS_VERIFIED, toolsFor, type TaskId } from "@/lib/ai-tools";
import { useLang, useT } from "@/lib/lang-context";
import styles from "./ai-tools.module.css";
import { T } from "./texts";
import { ToolGroup } from "./ToolGroup";

// «Quina IA faig servir?» (lib/ai-tools.ts): pick what you want to do, see which tools do it.
// Order is fixed and explained on the page: the suite you may already have at work, then general
// assistants alphabetically, then tools made for that one job. No ranking, no tracking.
// The records keep their facts once and their texts in both languages (data/eines-ia.json, `en`),
// so /en/ai-tools is this same screen with the same order and rules.
export default function AiToolsScreen() {
  const t = useT(T);
  const lang = useLang();
  const tasks = aiTasks(lang);
  const [taskId, setTaskId] = useState<TaskId>(tasks[0].id);
  const task = tasks.find((x) => x.id === taskId)!;
  const { work, general, specific } = toolsFor(taskId, lang);

  return (
    <Panel
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
      foot={
        <>
          <Link className="btn ghost small" href="/recursos">
            {t.resources}
          </Link>
          <NextLink href="/">{t.home}</NextLink>
        </>
      }
    >
      <h2 className={styles.h2}>{t.what}</h2>
      <div className={styles.tasks} role="group" aria-label={t.what}>
        {tasks.map((x) => (
          <button key={x.id} type="button" className="pill-toggle" aria-pressed={x.id === taskId} onClick={() => setTaskId(x.id)}>
            {x.label}
          </button>
        ))}
      </div>

      <section className={styles.rules} aria-labelledby="eines-abans">
        <h2 id="eines-abans">{t.rulesTitle}</h2>
        <ol>
          {t.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </section>

      <section className={styles.answer} aria-labelledby="eines-tasca">
        <h2 id="eines-tasca" className={styles.h2}>
          {task.label}
        </h2>
        <p className={styles.want}>{task.want}</p>
        <p className={styles.tip}>
          <b>{t.careful}</b> {task.tip}
        </p>
        <ToolGroup title={t.workTitle} note={t.workNote} tools={work} task={taskId} />
        <ToolGroup title={t.generalTitle} tools={general} task={taskId} />
        <ToolGroup title={t.specificTitle} tools={specific} task={taskId} />
      </section>

      <div className="note teal">
        <b>{t.notRec}</b>
        {t.notRecText}
      </div>
      <p className={styles.source}>
        {t.checked(fmtDate(TOOLS_VERIFIED))}
        <Link href="/recursos">{t.resourcesLink}</Link>
        {t.checkedEnd}
      </p>
    </Panel>
  );
}
