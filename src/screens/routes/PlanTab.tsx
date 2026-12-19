"use client";

import Link from "@/components/LocalLink";
import { useT } from "@/lib/lang-context";
import { missionDone, useStore } from "@/lib/store";
import type { BoardRoute } from "./board-routes";
import { T } from "./texts";

/** «Pla de vol»: the route's missions, ticked by the person (or by flying them), with no points or deadlines. */
export function PlanTab({ r, done }: { r: BoardRoute; done: number }) {
  const store = useStore();
  const t = useT(T);
  const mark = (missionId: string) =>
    store.update((st) => {
      const cur = st.missions[r.id] ?? [];
      return { missions: { ...st.missions, [r.id]: cur.includes(missionId) ? cur.filter((m) => m !== missionId) : [...cur, missionId] } };
    });
  return (
    <>
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={r.missions.length}
        aria-valuenow={done}
        aria-label={t.missionsDone}
        aria-valuetext={t.missionsOf(done, r.missions.length)}
      >
        <i style={{ width: `${(done / r.missions.length) * 100}%` }} />
      </div>
      <ul className="missions">
        {r.missions.map((m) => {
          const ok = missionDone(store, r, m.id);
          return (
            <li key={m.id} className={`mission${ok ? " done" : ""}`}>
              {/* Flight missions are marked by flying them, so their dot cannot be toggled. */}
              <button
                type="button"
                className="dot"
                onClick={() => !m.flight && mark(m.id)}
                aria-pressed={ok}
                aria-disabled={m.flight ? true : undefined}
                aria-label={`${ok ? t.done : t.markDone}: ${m.text}`}
              >
                {ok ? "✓" : ""}
              </button>
              <span className="t">{m.text}</span>
              {m.flight ? (
                <Link className="btn tiny" href={`/vol?f=${m.flight}`} aria-label={`${t.fly}: ${m.text}`}>
                  {t.fly}
                </Link>
              ) : m.href ? (
                <a className="btn tiny ghost" href={m.href} target="_blank" rel="noreferrer" onClick={() => !ok && mark(m.id)} aria-label={t.openNew(m.text)}>
                  {t.open}
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="muted small">{t.paceNote}</p>
    </>
  );
}
