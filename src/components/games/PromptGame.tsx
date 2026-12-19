"use client";

import { useMemo, useState } from "react";
import type { FamilyId } from "@/lib/flights";
import { drawPromptRounds, promptChecklist } from "@/lib/games";
import { useLang, useT } from "@/lib/lang-context";
import { Icon } from "../ui";
import styles from "./games.module.css";
import { T } from "./texts";

/** "Instruccions de vol": pick the best instruction for each situation, then take away the checklist card. */
export function PromptGame({ family, onFinish }: { family: FamilyId | null; onFinish: () => void }) {
  const t = useT(T);
  const lang = useLang();
  const checklist = promptChecklist(lang);
  const [rounds, setRounds] = useState(() => drawPromptRounds(family, Math.random, lang));
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const r = rounds[Math.min(round, rounds.length - 1)];
  const finished = round >= rounds.length;
  const best = useMemo(() => r.options.findIndex((o) => o.best), [r]);

  if (finished)
    return (
      <div className="game fade-in">
        <h2 className={styles.title}>{t.yourCard}</h2>
        <p className="small muted">{t.useCard}</p>
        <ol className="card-list">
          {checklist.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
        <div className="row">
          <button
            type="button"
            className="btn small ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(checklist.map((c, i) => `${i + 1}. ${c}`).join("\n"));
                setCopy("copied");
              } catch {
                setCopy("failed");
              }
            }}
          >
            <Icon name={copy === "copied" ? "check" : "copy"} size={14} /> {copy === "copied" ? t.copied : copy === "failed" ? t.copyFailed : t.copyCard}
          </button>
          <span className="sr-only" role="status">
            {copy === "copied" ? t.copiedSr : copy === "failed" ? t.copyFailedSr : ""}
          </span>
          <button
            type="button"
            className="btn small ghost"
            onClick={() => {
              setRounds(drawPromptRounds(family, Math.random, lang));
              setRound(0);
              setPick(null);
              setCopy("idle");
            }}
          >
            {t.otherSituations}
          </button>
          <button type="button" className="btn small orange" onClick={onFinish}>
            {t.done}
          </button>
        </div>
      </div>
    );

  return (
    <div className="game">
      <div className="strip">
        <span className="strip-k">{t.situationOf(round + 1, rounds.length)}</span>
        <b>{r.task}</b>
      </div>
      <p className={`small muted ${styles.question}`}>
        {t.whichPrompt}
      </p>
      <div className="stack">
        {r.options.map((o, k) => {
          let cls = "prompt-opt";
          if (pick !== null) cls += k === best ? " best" : k === pick ? " weak" : " dim";
          return (
            <button key={k} type="button" className={cls} disabled={pick !== null} onClick={() => setPick(k)}>
              <span className="mono q">{t.quote}</span>
              <span>{o.text}</span>
              {pick !== null && (k === best || k === pick) && <small>{o.why}</small>}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <button
          type="button"
          className={`btn small ${styles.actions}`}
          onClick={() => {
            setRound(round + 1);
            setPick(null);
          }}
        >
          {round + 1 < rounds.length ? t.nextSituation : t.seeCard}
        </button>
      )}
    </div>
  );
}
