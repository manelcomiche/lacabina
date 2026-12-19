"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/lang-context";
import styles from "./routes.module.css";
import { BOARD } from "./texts";

/** One row of the board: a hand-made route of ISCO 4110 or an automatic one, already in alphabetical order. */
type BoardEntry = {
  id: string;
  name: string;
  /** Flight number, e.g. "LCB4229" or "LCBCIU". */
  flap: string;
  /** Four-digit ISCO-08 code of the destination occupation. */
  isco: string;
  /** Every mission of its flight plan done. */
  complete: boolean;
};

/** Departure time of the row: 09:10, 09:35, 10:00… Decoration, like the flight number. */
function time(i: number) {
  const m = 9 * 60 + 10 + i * 25;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

const FLAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Split-flap letters that settle once (about a second), and not at all with reduced motion. Decorative: hidden from assistive technology. */
function SplitFlap({ text, delay = 0 }: { text: string; delay?: number }) {
  // A new text starts a new animation (and, with reduced motion, simply shows the new text).
  return <Flap key={text} text={text} delay={delay} />;
}

function Flap({ text, delay }: { text: string; delay: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "0") return;
    let frame = 0;
    const total = 14;
    let id: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      id = setInterval(() => {
        frame++;
        setShown(
          text
            .split("")
            .map((c, i) => (c === " " || c === ":" || frame > total * (i / text.length) + 4 ? c : FLAP[(frame * 7 + i * 13) % FLAP.length]))
            .join(""),
        );
        if (frame > total + 6) {
          clearInterval(id);
          setShown(text);
        }
      }, 45);
    }, delay);
    return () => {
      clearTimeout(start);
      if (id) clearInterval(id);
    };
  }, [text, delay]);
  return <span className={styles.flap}>{shown}</span>;
}

/**
 * The departures board of /rutes: the list of routes, and the accessible equivalent of the 3D city
 * map (which is hidden from assistive technology). Each row is a toggle button; the order is
 * alphabetical and no route is recommended over another.
 */
export function DeparturesBoard({ entries, selected, onChoose }: { entries: BoardEntry[]; selected: string | null; onChoose: (id: string) => void }) {
  const t = useT(BOARD);
  return (
    <div className={styles.board}>
      <div className={styles.head} aria-hidden="true">
        <span>{t.time}</span>
        <span>{t.destination}</span>
        <span>{t.status}</span>
      </div>
      <div className={styles.rows} role="group" aria-label={t.board}>
        {entries.map((x, i) => {
          const on = selected === x.id;
          const d = Math.min(i, 8) * 110;
          return (
            <button key={x.id} type="button" className={styles.row} aria-pressed={on} data-route={x.id} onClick={() => onChoose(x.id)}>
              <span className={styles.time} aria-hidden="true">
                <SplitFlap text={time(i)} delay={d} />
              </span>
              <span className={styles.main}>
                <span className={styles.dst}>{x.name}</span>
                <span className={styles.meta}>
                  <span aria-hidden="true">
                    <SplitFlap text={x.flap} delay={d + 60} /> ·{" "}
                  </span>
                  ISCO {x.isco}
                </span>
              </span>
              <span className={`${styles.st}${on ? ` ${styles.go}` : ""}${x.complete ? ` ${styles.done}` : ""}`} aria-hidden="true">
                {x.complete ? t.complete : on ? t.boarding : t.scheduled}
              </span>
              {x.complete && <span className="sr-only">{t.completeSr}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
