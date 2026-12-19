"use client";

import { useState } from "react";
import type { FamilyId } from "@/lib/flights";
import { drawTower, lanesFor, type Lane } from "@/lib/games";
import { useLang, useT } from "@/lib/lang-context";
import { Icon } from "../ui";
import styles from "./games.module.css";
import { T } from "./texts";

const bold = (s: string) => <b>{s}</b>;

/** "Torre de control": send each task to a lane (delegate, do with AI, keep) and compare with the tower. */
export function TowerGame({ family, onFinish }: { family: FamilyId | null; onFinish: () => void }) {
  const t = useT(T);
  const lang = useLang();
  const lanes = lanesFor(lang);
  const [deck, setDeck] = useState(() => drawTower(family, Math.random, lang));
  const [i, setI] = useState(0);
  const [choices, setChoices] = useState<Lane[]>([]);
  const done = choices.length === deck.length;
  const card = deck[Math.min(i, deck.length - 1)];
  const answered = choices.length > i;

  if (done && i >= deck.length) {
    const diff = deck.map((c, k) => ({ ...c, mine: choices[k] })).filter((c) => c.mine !== c.lane);
    const laneLabel = (id: Lane) => lanes.find((l) => l.id === id)?.label ?? "";
    return (
      <div className="game fade-in">
        <h2 className={styles.title}>{t.planReady}</h2>
        <p className="small muted">
          {t.noSingleAnswer} {diff.length ? t.towerDiffers : t.towerSame}
        </p>
        {!!diff.length && (
          <ul className="why-list">
            {diff.map((d) => (
              <li key={d.task} className="extra">
                <b>{d.task}</b> — {t.yoursVsTower(laneLabel(d.mine), laneLabel(d.lane))} {d.why}
              </li>
            ))}
          </ul>
        )}
        <div className="tip">
          <Icon name="spark" size={18} />
          <span>{t.rule(bold)}</span>
        </div>
        <div className={`row ${styles.actions}`}>
          <button
            type="button"
            className="btn small ghost"
            onClick={() => {
              setDeck(drawTower(family, Math.random, lang));
              setChoices([]);
              setI(0);
            }}
          >
            {t.otherTasks}
          </button>
          <button type="button" className="btn small orange" onClick={onFinish}>
            {t.done}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game">
      <div className="tower-progress mono" aria-hidden="true">
        {deck.map((_, k) => (
          <span key={k} className={k < choices.length ? "d" : k === i ? "n" : ""} />
        ))}
      </div>
      <div className="strip" aria-live="polite">
        <span className="strip-k">{t.taskOf(i + 1, deck.length)}</span>
        <b>{card.task}</b>
      </div>
      <div className="lanes">
        {lanes.map((l) => {
          const mine = answered && choices[i] === l.id;
          const tower = answered && card.lane === l.id;
          return (
            <button
              key={l.id}
              type="button"
              className={`lane${mine ? " mine" : ""}${tower ? " tower" : ""}`}
              disabled={answered}
              onClick={() => setChoices([...choices.slice(0, i), l.id])}
            >
              <b>{l.label}</b>
              <small>{l.hint}</small>
              {tower && <span className="lane-tag">{t.tower}</span>}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="fade-in">
          <p className={`small ${styles.verdict}`}>
            <b>{choices[i] === card.lane ? t.agree : t.towerOther}</b> {card.why}
          </p>
          <button type="button" className="btn small" onClick={() => setI(i + 1)}>
            {i + 1 < deck.length ? t.nextTask : t.seeSummary}
          </button>
        </div>
      )}
    </div>
  );
}
