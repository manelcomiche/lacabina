"use client";

import styles from "@/components/occupation.module.css";
import { Dial } from "@/components/ui";
import type { CatalogTask, Level } from "@/lib/data";
import { fmtNum } from "@/lib/i18n";
import { eloLabels, iloBands, iloLevel, sourceName, SOURCES } from "@/lib/instruments";
import { useLang, useT } from "@/lib/lang-context";
import { occupationName, taskText, type OccupationDetail, type OccupationTask } from "@/lib/occupations";
import { useData } from "@/lib/use-data";
import s from "./cockpit.module.css";
import { T } from "./texts";

type Props = {
  /** The task's text in the page's language. */
  text: string;
  level: Level | null;
  score: number | null;
  /** Its 4110 catalogue entry (with the crosswalk to the ILO and O*NET), in the pilot mode. */
  cat: CatalogTask | null;
  /** Its ILO task, in the general mode. */
  ilo: OccupationTask | null;
  detail: OccupationDetail | null;
};

/** «D'on surt»: the published readings behind a task's level, one tap away and never removed. */
export function TaskSources({ text, level, score, cat, ilo, detail }: Props) {
  const lang = useLang();
  const t = useT(T);
  const { LEVELS } = useData();
  const bands = iloBands(lang);
  const sources = cat ? [...new Set(cat.readings.map((r) => r.source))].join(t.and) : ilo ? `${sourceName("ilo", lang)} (${SOURCES.ilo.year})` : null;
  return (
    <details className="ref">
      <summary>
        {t.whereOne}
        <span className="sr-only">: {sources}</span>
      </summary>
      <div className="ref-body">
        <Dial level={level} score={score} size={74} label={text} />
        <div>
          {cat && cat.readings.length > 0 && (
            <ul className="readings">
              {cat.readings.map((r) => (
                <li key={r.id}>
                  <b>{r.source}</b> · {r.date} · {r.value} ({r.meaning})
                </li>
              ))}
            </ul>
          )}
          {ilo && (
            <ul className="readings">
              <li>
                <b>{sourceName("ilo", lang)}</b> · {SOURCES.ilo.year} · {fmtNum(ilo.score, lang)} ({t.band(bands[iloLevel(ilo.score)].name)})
              </li>
            </ul>
          )}
          {level && <p className="muted small">{LEVELS[level].band}</p>}
        </div>
      </div>
      {cat && (cat.ilo || cat.onet) && <Crosswalk cat={cat} />}
      {ilo && detail && <IloSource task={ilo} occupation={detail} />}
    </details>
  );
}

/** Pilot mode: the ILO and O*NET tasks a catalogue task was matched to by hand. */
function Crosswalk({ cat }: { cat: CatalogTask }) {
  const lang = useLang();
  const t = useT(T);
  return (
    <>
      <p className="small">
        <b>{t.compared}</b>
      </p>
      <table>
        <tbody>
          {cat.ilo && (
            <tr>
              <td>
                <b>{t.iloName}</b> ·{" "}
                {t.iloLine(
                  cat.ilo.isco,
                  lang === "en" ? cat.ilo.occupationEn : cat.ilo.occupationCa,
                  cat.ilo.task,
                  lang === "en" ? cat.ilo.en : cat.ilo.ca,
                  fmtNum(cat.ilo.score, lang),
                )}{" "}
                {t.iloBandsNote}
              </td>
            </tr>
          )}
          {cat.onet && (
            <tr>
              <td>
                <b>Eloundou et al.</b> ·{" "}
                {t.onetLine(
                  cat.onet.soc,
                  lang === "en" ? cat.onet.occupationEn : cat.onet.occupationCa,
                  lang === "en" ? cat.onet.en : cat.onet.ca,
                  cat.onet.gpt4,
                  cat.onet.human,
                )}{" "}
                {(["E0", "E1", "E2"] as const).map((k) => `${k}: ${eloLabels(lang)[k].name}`).join(" · ")}.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <p className={`muted small ${s.refLine}`}>{t.crosswalkNote}</p>
    </>
  );
}

/** General mode: the ILO source text (and, in Catalan, the translation note). */
function IloSource({ task, occupation }: { task: OccupationTask; occupation: OccupationDetail }) {
  const lang = useLang();
  const t = useT(T);
  return (
    <div className={styles.source}>
      <p className={s.refLine}>
        <b>{t.iloName}</b> · {t.sourceLine(occupation.code, occupationName(occupation, lang), task.n, taskText(task, lang), fmtNum(task.score, lang), t.method[task.method])}
      </p>
      {/* In English the task above already is the ILO's original text. */}
      {lang === "ca" && (
        <>
          <p className={s.refLine}>{t.originalText}</p>
          <blockquote lang="en">{task.en}</blockquote>
        </>
      )}
      <p className={`muted small ${s.refFoot}`}>{t.translationNote(SOURCES.ilo.citation)}</p>
    </div>
  );
}
