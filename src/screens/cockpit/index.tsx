"use client";

import { useState } from "react";
import Link from "@/components/LocalLink";
import { BackLink, EmptyState, Panel, PlaneGlyph } from "@/components/ui";
import { askCopilot, useCopilotStatus } from "@/lib/copilot-client";
import { occContext } from "@/lib/copilot";
import { nextAfterFor, prevBefore } from "@/lib/journey";
import { useLang, useLocalRouter, useT } from "@/lib/lang-context";
import { generalIsco } from "@/lib/occupation-journey";
import { taskLabel, useStore, type UserTask } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { useOccupationDetail } from "@/lib/use-occupation";
import { InstrumentPanel } from "./InstrumentPanel";
import { OccupationReport, PilotReport } from "./OccupationReport";
import { iloTaskOf } from "./readings";
import { TaskCard } from "./TaskCard";
import { T } from "./texts";

// Step «Cabina» (/lectura), the cabin in plain language first: one card per task with what the AI
// can do there and what is still yours. Scores, codes, sources and dates are one tap away in
// «D'on surt», never removed. Every level comes from the published sources (lib/instruments.ts);
// nothing is averaged.
export default function CockpitScreen() {
  const { tasks, explanations, update, earn, occupation } = useStore();
  const router = useLocalRouter();
  const lang = useLang();
  const t = useT(T);
  const { CATALOG_BY_ID } = useData();
  const status = useCopilotStatus();
  const isco = generalIsco(occupation);
  const occ = useOccupationDetail(isco);
  const detail = occ.status === "ready" ? occ.detail : null;
  const kept = tasks.filter((x) => x.kept);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const explain = async (task: UserTask) => {
    setLoadingId(task.id);
    const text = taskLabel(task, lang, detail);
    const g = iloTaskOf(task, detail);
    const res =
      g && detail
        ? await askCopilot("explain", { taskId: g.id, text, isco: detail.code }, { taskId: g.id, text, isco: detail.code, occ: occContext(detail) })
        : await askCopilot("explain", { taskId: task.catalogId ?? task.id, text });
    update((s) => ({ explanations: { ...s.explanations, [task.id]: { text: res.data.explanation, model: res.model, simulated: res.simulated, at: res.generatedAt } } }));
    setLoadingId((l) => (l === task.id ? null : l));
  };

  // Leaving the cabin forward (to the competences, the next step) earns its stamp.
  const go = (href: string) => {
    earn("cabina");
    router.push(href);
  };

  const next = nextAfterFor("/lectura", lang)!;
  const waiting = !!isco && occ.status === "loading";

  return (
    <Panel
      title={t.title}
      lede={t.lede}
      className="wide"
      foot={
        <>
          <BackLink href={prevBefore("/lectura")} />
          <button type="button" className="btn orange" onClick={() => go(next.path)} disabled={!kept.length || waiting}>
            {next.label} <PlaneGlyph size={15} />
          </button>
        </>
      }
    >
      {!kept.length ? (
        <EmptyState title={t.noTasks} href="/punt-de-partida" cta={t.toTasks} />
      ) : waiting ? (
        <p className="muted" role="status">
          {t.loadingReadings}
        </p>
      ) : (
        <>
          {isco && occ.status === "error" && (
            <p className="note" role="alert">
              {t.readingsFailed}
            </p>
          )}

          <InstrumentPanel tasks={kept} detail={detail} />

          <ol className="task-cards">
            {kept.map((x) => (
              <TaskCard
                key={x.id}
                id={x.id}
                text={taskLabel(x, lang, detail)}
                cat={x.catalogId ? CATALOG_BY_ID[x.catalogId] : null}
                ilo={iloTaskOf(x, detail)}
                detail={detail}
                exp={explanations[x.id]}
                loading={loadingId === x.id}
                canExplain={!isco || !!detail}
                copilotOn={!!status?.enabled}
                onExplain={() => explain(x)}
              />
            ))}
          </ol>

          <details className="disclosure">
            <summary>{t.whereFrom}</summary>
            {isco && detail ? <OccupationReport o={detail} /> : !isco && <PilotReport />}
            {isco ? (
              <p>
                <b>{t.whyIlo}</b>
                {t.whyIloText}
              </p>
            ) : (
              <p>{t.pilotCrosswalk}</p>
            )}
            <p>
              <Link href="/transparencia-ia">{t.howAi}</Link>
            </p>
          </details>

          <p className="note">
            <b>{t.toolsQ}</b>
            {t.toolsText}
            <Link href="/eines-ia">{t.toolsLink}</Link>
          </p>

          {!isco && (
            <div className="note teal">
              <b>{t.market}</b>
              {t.marketText}
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
