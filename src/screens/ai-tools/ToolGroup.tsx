"use client";

import { Icon } from "@/components/ui";
import { toolText, type AiTool, type TaskId } from "@/lib/ai-tools";
import { useLang, useT } from "@/lib/lang-context";
import styles from "./ai-tools.module.css";
import { T } from "./texts";

/** One tool for the chosen task: who makes it, how it does the task, and the facts checked on its website. */
function ToolCard({ tool, task }: { tool: AiTool; task: TaskId }) {
  const t = useT(T);
  const x = toolText(tool, useLang());
  return (
    <article className={styles.card}>
      <h4 className={styles.title}>
        <a href={tool.url} target="_blank" rel="noreferrer">
          {x.name}
          <span className="sr-only">{t.newTab}</span>
          <Icon name="link" size={14} />
        </a>
      </h4>
      <p className={styles.company}>{t.by(x.company)}</p>
      {x.how?.[task] && <p className={styles.how}>{x.how[task]}</p>}
      <dl className={styles.facts}>
        <div>
          <dt>{t.price}</dt>
          <dd>{x.freeNote}</dd>
        </div>
        <div>
          <dt>{t.account}</dt>
          <dd>{x.account}</dd>
        </div>
        <div>
          <dt>{t.catalan}</dt>
          <dd>{x.catalan}</dd>
        </div>
        {x.minAge && (
          <div>
            <dt>{t.minAge}</dt>
            <dd>{x.minAge}</dd>
          </div>
        )}
        {x.privacy && (
          <div>
            <dt>{t.privacy}</dt>
            <dd>{x.privacy}</dd>
          </div>
        )}
        {x.workNote && (
          <div>
            <dt>{t.atWork}</dt>
            <dd>{x.workNote}</dd>
          </div>
        )}
      </dl>
    </article>
  );
}

/** A group of tools (at work, general, made for the task); nothing when the group is empty. */
export function ToolGroup({ title, note, tools, task }: { title: string; note?: string; tools: AiTool[]; task: TaskId }) {
  if (!tools.length) return null;
  return (
    <section className={styles.group}>
      <h3>{title}</h3>
      {note && <p className={styles.groupNote}>{note}</p>}
      <div className={styles.cards}>
        {tools.map((x) => (
          <ToolCard key={x.id} tool={x} task={task} />
        ))}
      </div>
    </section>
  );
}
