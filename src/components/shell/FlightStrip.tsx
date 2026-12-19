"use client";

import { useEffect, useRef, useState } from "react";
import { messages } from "@/lib/i18n";
import { mainIndex, mainSteps, stepLabelFor, type JourneyProgress } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import Link from "../LocalLink";
import { PlaneGlyph } from "../ui";
import styles from "./FlightStrip.module.css";

const T = messages({
  ca: {
    mainPath: "Recorregut principal",
    stepAria: (n: number, of: number, name: string, done: boolean) => `Pas ${n} de ${of}: ${name}${done ? " (fet)" : ""}`,
    optional: "Opcional:",
    step: (n: number, of: number) => `Pas ${n} de ${of} · `,
  },
  en: {
    mainPath: "Main journey",
    stepAria: (n: number, of: number, name: string, done: boolean) => `Step ${n} of ${of}: ${name}${done ? " (done)" : ""}`,
    optional: "Optional:",
    step: (n: number, of: number) => `Step ${n} of ${of} · `,
  },
});

const Check = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5 10 17 19 7" />
  </svg>
);

/**
 * The flight path in the header: the plane travels along the main steps of the journey, for any
 * number of steps. Where every name fits under its waypoint, each waypoint is a link. Where they
 * do not (phones, narrow windows, short screens) it becomes a compact instrument: dots and the
 * plane, hidden from assistive technology, and the current step in words; the steps are then
 * reached from the menu, so there are no small targets. On an optional page the track keeps the
 * steps done and the plane goes to a detour marker.
 */
export function FlightStrip({ path, progress }: { path: string; progress: JourneyProgress }) {
  // `path` is the Catalan (canonical) path of the page; the step names follow the page language.
  const t = useT(T);
  const lang = useLang();
  const steps = mainSteps(lang);
  const n = steps.length;
  const idx = mainIndex(path);
  const step = stepLabelFor(path, lang);
  const done = steps.map((m) => m.done(progress));
  const lastDone = done.lastIndexOf(true);
  const detour = idx < 0 && step?.kind === "optional" ? step.name : null;
  // The plane approaches the current step; on a detour, the track shows the steps done so far.
  const at = idx >= 0 ? idx : Math.max(0, lastDone);
  const p = n > 1 ? at / (n - 1) : 0;
  const flown = idx >= 0 || lastDone >= 0 ? p : 0;
  const vars = { "--n": n, "--p": p, "--f": flown } as React.CSSProperties;

  // Full mode only where every name fits in its column (measured, so it works for any number of
  // steps, long names and large text). The full track stays laid out while hidden, to measure it.
  const ref = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const names = [...root.querySelectorAll<HTMLElement>("[data-name]")];
    const check = () => setFits(names.every((el) => el.scrollWidth <= el.clientWidth + 1));
    // The names change height with the text size: observing them catches «Text gran» too.
    const ro = new ResizeObserver(check);
    ro.observe(root);
    names.forEach((el) => ro.observe(el));
    document.fonts?.ready.then(check).catch(() => {});
    check();
    return () => ro.disconnect();
  }, [path, n, detour]);

  return (
    <div className={styles.strip} ref={ref} data-mode={fits ? "full" : "compact"} style={vars}>
      <nav className={styles.full} aria-label={t.mainPath}>
        <div className={styles.route}>
          <span className={styles.rail} aria-hidden="true" />
          <span className={styles.flown} aria-hidden="true" />
          {!detour && (
            <span className={styles.plane} aria-hidden="true">
              <PlaneGlyph size={20} />
            </span>
          )}
          <ol className={styles.wps}>
            {steps.map((m, i) => {
              const state = i === idx ? "now" : done[i] ? "done" : "todo";
              return (
                <li key={m.path} className={styles.wp} data-s={state}>
                  <Link
                    href={m.path}
                    className={styles.wpLink}
                    aria-current={i === idx ? "step" : undefined}
                    aria-label={t.stepAria(i + 1, n, m.short, done[i])}
                  >
                    <span className={styles.mark} aria-hidden="true">
                      <span className={styles.dot} data-done={done[i] ? "1" : undefined}>
                        {done[i] ? <Check /> : i + 1}
                      </span>
                    </span>
                    <span className={styles.name} data-name="">
                      {m.short}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
        {detour && (
          <p className={styles.detour}>
            <span className={styles.detourPlane} aria-hidden="true">
              <PlaneGlyph size={16} />
            </span>
            <span className={styles.detourText}>
              <small>{t.optional}</small> {detour}
            </span>
          </p>
        )}
      </nav>

      <div className={styles.compact}>
        <span className={styles.mini} aria-hidden="true">
          <span className={styles.miniRail} />
          <span className={styles.miniFlown} />
          {steps.map((m, i) => (
            <span
              key={m.path}
              className={styles.miniDot}
              data-s={i === idx ? "now" : done[i] ? "done" : "todo"}
              style={{ left: `${n > 1 ? (i / (n - 1)) * 100 : 0}%` }}
            />
          ))}
          {!detour && (
            <span className={styles.miniPlane}>
              <PlaneGlyph size={15} />
            </span>
          )}
        </span>
        <p className={styles.now}>
          {detour ? (
            <>
              <span className={styles.detourPlane} aria-hidden="true">
                <PlaneGlyph size={13} />
              </span>{" "}
              {t.optional} <b>{detour}</b>
            </>
          ) : idx >= 0 ? (
            <>
              {t.step(idx + 1, n)}
              <b>{steps[idx].short}</b>
            </>
          ) : null}
        </p>
      </div>
    </div>
  );
}
