"use client";

import type { PlanOption } from "@/lib/flight-plan";
import { useT } from "@/lib/lang-context";
import styles from "./FlightPlan.module.css";
import { T } from "./texts";

/** A short alphabetical list: each option can be opened to look at it, and picked. */
export function Options({ list, current, onPick }: { list: PlanOption[]; current: string | null; onPick: (o: PlanOption) => void }) {
  const t = useT(T);
  if (!list.length) return <p className={styles.small}>{t.noOptions}</p>;
  return (
    <ul className={styles.options}>
      {list.map((o) => (
        <li key={o.id} className={styles.option}>
          <div className={styles.optionText}>
            <p className={styles.optionTitle}>{o.title}</p>
            <p className={styles.detail}>{o.detail}</p>
          </div>
          <div className={styles.optionActions}>
            {o.external ? (
              <a className="btn tiny ghost" href={o.href} target="_blank" rel="noreferrer" aria-label={t.look(o.title)}>
                {t.lookIt}
              </a>
            ) : null}
            <button type="button" className="btn tiny" onClick={() => onPick(o)} aria-pressed={current === o.id} aria-label={t.choose(o.title)}>
              {current === o.id ? t.chosen : t.pick}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
