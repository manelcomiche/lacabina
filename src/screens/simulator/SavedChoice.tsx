"use client";

import { Stamp } from "@/components/metaphors";
import { Icon, StepEyebrow } from "@/components/ui";
import type { Flight } from "@/lib/flights";
import type { GameId } from "@/lib/games";
import { EXERCISE_TIME } from "@/lib/journey";
import { useLocalRouter, useT } from "@/lib/lang-context";
import type { PanelFrame } from "../panel-frame";
import styles from "./simulator.module.css";
import { T, type Texts } from "./texts";

/** The frame after saving: which practice it was, and how many minutes went to the logbook. */
export function savedFrame(t: Texts, { flight, game, minutes }: { flight: Flight; game: { title: string } | null; minutes: number }): PanelFrame {
  return {
    eyebrow: game ? (
      <>
        <span className="step-opt">{t.optional}</span> {game.title}
      </>
    ) : (
      <StepEyebrow path="/vol" extra={flight.title} />
    ),
    title: t.savedTitle,
    lede: t.savedLede(minutes),
    className: "wide",
  };
}

type Props = {
  /** What was just saved: the practice flight ("revisio") or one of the exercises. */
  saved: "revisio" | GameId;
  /** The practice flight on screen (its stamp, when that is what was saved). */
  flight: Flight;
  /** Practice flights of the family not done yet. */
  pending: number;
  onAnotherFlight: () => void;
  onAnotherExercise: () => void;
};

/** After saving to the passport: the stamp, then another task (or exercise) or the passport. */
export function SavedChoice({ saved, flight, pending, onAnotherFlight, onAnotherExercise }: Props) {
  const t = useT(T);
  const router = useLocalRouter();
  const isFlight = saved === "revisio";
  return (
    <>
      <div className={styles.savedStamp} aria-hidden="true">
        <Stamp id={isFlight ? flight.stamp : saved} size={88} animate />
      </div>
      <div className="hub" role="group" aria-label={t.whatNow}>
        {isFlight ? (
          <button type="button" className="cart" onClick={onAnotherFlight}>
            <span className="ico">
              <Icon name="search" size={18} />
            </span>
            <b>{t.anotherTask}</b>
            <small>{pending ? t.pendingTasks(pending) : t.noPending}</small>
            <span className="meta">{t.about(EXERCISE_TIME.revisio)}</span>
          </button>
        ) : (
          <button type="button" className="cart" onClick={onAnotherExercise}>
            <span className="ico">
              <Icon name="spark" size={18} />
            </span>
            <b>{t.anotherExercise}</b>
            <small>{t.anotherExerciseText}</small>
            <span className="meta">{t.optional}</span>
          </button>
        )}
        <button type="button" className="cart" onClick={() => router.push(isFlight ? "/passaport" : "/passaport?tab=quadern")}>
          <span className="ico">
            <Icon name="passport" size={18} />
          </span>
          <b>{t.seePassport}</b>
          <small>{t.seePassportText}</small>
          <span className="meta">{isFlight ? t.lastStep : t.logbook}</span>
        </button>
      </div>
      {isFlight && (
        <p className="small">
          <button type="button" className="link-btn" onClick={onAnotherExercise}>
            {t.moreExercisesLink} <Icon name="chevR" size={14} />
          </button>
        </p>
      )}
    </>
  );
}
