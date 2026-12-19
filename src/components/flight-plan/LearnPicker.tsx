"use client";

import { useMemo, useState } from "react";
import { useToday } from "@/hooks/useToday";
import { learnOptions, resolveStep, topicsOf, type PlanOption } from "@/lib/flight-plan";
import { useLang, useT } from "@/lib/lang-context";
import { resourceLabels, type Topic } from "@/lib/resources";
import Link from "../LocalLink";
import styles from "./FlightPlan.module.css";
import { Options } from "./Options";
import { T } from "./texts";
import { usePlanSkills } from "./usePlanSkills";

const topicCollators = {
  ca: new Intl.Collator("ca", { sensitivity: "base" }),
  en: new Intl.Collator("en", { sensitivity: "base" }),
};

/**
 * "Aprendre": public courses and accreditations for the occupation, matched against the skills
 * the person is missing (usePlanSkills). A long list is narrowed by a topic the person picks.
 */
export function LearnPicker({ isco, current, onPick }: { isco: string; current: string | null; onPick: (o: PlanOption) => void }) {
  const t = useT(T);
  const lang = useLang();
  const topicLabel = resourceLabels(lang).topic;
  const skills = usePlanSkills();
  const on = useToday();
  const [topic, setTopic] = useState<Topic | "tots" | null>(null);
  const { list, bySkills } = useMemo(() => learnOptions({ isco, skills: skills.list, on }), [isco, skills.list, on]);
  const topics = useMemo(() => topicsOf(list).sort((a, b) => topicCollators[lang].compare(topicLabel[a], topicLabel[b])), [list, lang, topicLabel]);
  // A list of up to six is short enough to show whole; a longer one is narrowed by a topic the person picks.
  const needsTopic = list.length > 6;
  const shown = !needsTopic || topic === "tots" ? list : topic ? list.filter((r) => r.topics.includes(topic)) : [];
  const options = shown.map((r) => resolveStep("aprendre", r.id, isco, lang)!).filter(Boolean);

  if (!skills.ready)
    return (
      <p className={styles.small} role="status">
        {t.searching}
      </p>
    );

  const some = skills.shown.slice(0, 4);
  return (
    <>
      <p className={styles.small}>
        {bySkills ? (
          <>
            {t.bySkills} {skills.from === "ruta" ? t.fromRoute : t.fromOccupation}: <i>{some.join(", ")}</i>
            {skills.shown.length > some.length ? t.andMore(skills.shown.length - some.length) : ""}.
          </>
        ) : (
          <>
            {t.allLearning}
            {skills.list.length ? t.noneMatch : ""}
          </>
        )}
      </p>
      {needsTopic && (
        <fieldset className={styles.topics}>
          <legend className={styles.label}>{t.topicLegend(list.length)}</legend>
          <div className={`chips ${styles.topicChips}`}>
            {topics.map((x) => (
              <button key={x} type="button" className="chip" aria-pressed={topic === x} onClick={() => setTopic(topic === x ? null : x)}>
                {topicLabel[x]} ({list.filter((r) => r.topics.includes(x)).length})
              </button>
            ))}
            <button type="button" className="chip" aria-pressed={topic === "tots"} onClick={() => setTopic(topic === "tots" ? null : "tots")}>
              {t.all(list.length)}
            </button>
          </div>
        </fieldset>
      )}
      {(!needsTopic || topic) && <Options list={options} current={current} onPick={onPick} />}
      <p className={styles.small}>
        <Link href="/recursos">{t.allResources}</Link>
      </p>
    </>
  );
}
