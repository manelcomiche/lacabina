"use client";

import { useId, useState } from "react";
import { ResourceCard } from "@/components/ResourceList";
import { useToday } from "@/hooks/useToday";
import { useLang, useT } from "@/lib/lang-context";
import { activeResources, availableIn, resourceLabels, TOPIC_LABEL, type Resource, type Topic } from "@/lib/resources";
import styles from "./resources.module.css";
import { T } from "./texts";

type Mode = "" | "en-linia" | "presencial";

const TOPICS = Object.keys(TOPIC_LABEL) as Topic[];

function matchesMode(r: Resource, mode: Mode): boolean {
  if (!mode) return true;
  return r.modality === mode || r.modality === "mixta";
}

type Props = {
  /** The person's municipality ("" when none): "hide the local resources of other towns" needs it. */
  municipality: string;
  nearOnly: boolean;
  onNearOnly: (on: boolean) => void;
};

/** The verified catalogue of public resources, with filters (topic, format, free, near), in alphabetical order. */
export function Catalogue({ municipality, nearOnly, onNearOnly }: Props) {
  const ids = useId();
  const on = useToday();
  const lang = useLang();
  const t = useT(T);
  const topicLabel = resourceLabels(lang).topic;
  const [topics, setTopics] = useState<Topic[]>([]);
  const [mode, setMode] = useState<Mode>("");
  const [free, setFree] = useState(false);

  const toggleTopic = (tp: Topic) => setTopics((cur) => (cur.includes(tp) ? cur.filter((x) => x !== tp) : [...cur, tp]));
  const clear = () => {
    setTopics([]);
    setMode("");
    setFree(false);
    onNearOnly(false);
  };

  const all = activeResources(on);
  const list = all.filter(
    (r) =>
      (!topics.length || r.topics.some((tp) => topics.includes(tp))) &&
      matchesMode(r, mode) &&
      (!free || r.cost === "gratuit") &&
      (!nearOnly || availableIn(r, municipality)),
  );
  const filtered = topics.length > 0 || mode !== "" || free || nearOnly;

  return (
    <>
      <div className={styles.filters}>
        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>{t.topic}</legend>
          <div className={`chips ${styles.topics}`}>
            {TOPICS.map((tp) => (
              <button key={tp} type="button" className="chip" aria-pressed={topics.includes(tp)} onClick={() => toggleTopic(tp)}>
                {topicLabel[tp]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className={styles.row}>
          <div>
            <label htmlFor={`${ids}-mode`} className={styles.label}>
              {t.modality}
            </label>
            <select id={`${ids}-mode`} className={styles.select} value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="">{t.modeAll}</option>
              <option value="en-linia">{t.modeOnline}</option>
              <option value="presencial">{t.modeInPerson}</option>
            </select>
          </div>
          <div className={styles.checks}>
            <label className={`consent ${styles.check}`}>
              <input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} />
              {t.freeOnly}
            </label>
            <label className={`consent ${styles.check}`}>
              <input type="checkbox" checked={nearOnly} disabled={!municipality} onChange={(e) => onNearOnly(e.target.checked)} />
              {t.nearOnly}
              {municipality ? "" : t.pickFirst}
            </label>
          </div>
        </div>
      </div>

      <div className={styles.count}>
        <p className={`small ${styles.countText}`} aria-live="polite">
          <b>{list.length}</b>
          {t.countOf(all.length)}
        </p>
        {filtered && (
          <button type="button" className="btn tiny ghost" onClick={clear}>
            {t.clear}
          </button>
        )}
      </div>

      {list.length > 0 ? (
        <ul className={styles.list}>
          {list.map((r) => (
            <li key={r.id}>
              <ResourceCard r={r} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="small">{t.none}</p>
      )}
    </>
  );
}
