"use client";

import { Dial } from "@/components/ui";
import type { Level } from "@/lib/data";
import { iloLevel } from "@/lib/instruments";
import { useLang, useT } from "@/lib/lang-context";
import { shortLabel } from "@/lib/occupation-journey";
import type { OccupationDetail } from "@/lib/occupations";
import { taskLabel, type UserTask } from "@/lib/store";
import { useData } from "@/lib/use-data";
import s from "./cockpit.module.css";
import { iloTaskOf, LEVEL_ORDER, levelOf } from "./readings";
import { T } from "./texts";

/** Selecting a dial brings its card into view, puts focus on its heading and rings it briefly. */
function goToCard(id: string) {
  const card = document.getElementById(`tasca-${id}`);
  if (!card) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "0";
  card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  card.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  card.setAttribute("data-flash", "");
  window.setTimeout(() => card.removeAttribute("data-flash"), 1600);
}

/**
 * The summary at the top of the cabin: one dial per task (label, level and published score) and
 * how many tasks sit at each level. Tasks are counted, never averaged.
 */
export function InstrumentPanel({ tasks, detail }: { tasks: UserTask[]; detail: OccupationDetail | null }) {
  const lang = useLang();
  const t = useT(T);
  const { CATALOG_BY_ID, LEVELS } = useData();

  const gaugeOf = (x: UserTask): { level: Level | null; score: number | null; label: string } => {
    if (x.catalogId) {
      const c = CATALOG_BY_ID[x.catalogId];
      return { level: c.level, score: c.score, label: c.short };
    }
    const g = iloTaskOf(x, detail);
    return g ? { level: iloLevel(g.score), score: g.score, label: shortLabel(taskLabel(x, lang, detail), lang) } : { level: null, score: null, label: t.yours };
  };
  const counts = LEVEL_ORDER.map((l) => ({ l, n: tasks.filter((x) => levelOf(x, detail, CATALOG_BY_ID) === l).length }));
  const unread = tasks.filter((x) => levelOf(x, detail, CATALOG_BY_ID) === null).length;

  return (
    <section className={s.summary} aria-labelledby="resum-h">
      <h2 id="resum-h">{t.yourTasks(tasks.length)}</h2>
      <div className={s.ipanel}>
        <ul className={s.gauges} aria-label={t.gaugesAria}>
          {tasks.map((x) => {
            const g = gaugeOf(x);
            const lv = g.level ? LEVELS[g.level].short : t.noReading;
            return (
              <li key={x.id}>
                <button type="button" className={s.gauge} onClick={() => goToCard(x.id)} aria-label={t.gaugeAria(g.label, lv, taskLabel(x, lang, detail))}>
                  <span aria-hidden="true">
                    <Dial level={g.level} score={g.score} size={58} dark />
                  </span>
                  <span className={s.gLabel}>{g.label}</span>
                  <span className={s.gLevel}>{lv}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <ul className={s.legend} aria-label={t.legendAria}>
          {counts.map(({ l, n }) => (
            <li key={l} data-zero={n === 0 ? "" : undefined}>
              <i style={{ background: LEVELS[l].color }} aria-hidden="true" />
              {LEVELS[l].short}: <b>{n}</b>
            </li>
          ))}
          {unread > 0 && (
            <li>
              <i className={s.none} aria-hidden="true" />
              {t.unread} <b>{unread}</b>
            </li>
          )}
        </ul>
      </div>
      <p className="muted small">{t.countNote}</p>
    </section>
  );
}
