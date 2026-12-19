"use client";

import { PromptGame, SecurityGame, TowerGame } from "@/components/games";
import type { FamilyId } from "@/lib/flights";
import type { gameByIdFor, GameId } from "@/lib/games";
import { EXERCISE_TIME } from "@/lib/journey";
import type { PanelFrame } from "../panel-frame";
import type { Texts } from "./texts";

/** The frame of an exercise: its name and time, and the way back to the list. */
export function gameFrame(t: Texts, { game, onBack }: { game: ReturnType<typeof gameByIdFor>[GameId]; onBack: () => void }): PanelFrame {
  return {
    eyebrow: (
      <>
        <span className="step-opt">{t.optional}</span> {game.title} · {EXERCISE_TIME[game.id]}
      </>
    ),
    title: game.tagline,
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onBack}>
          <span aria-hidden="true">←</span> {t.exercises}
        </button>
        <span className="foot-note">{t.noMark}</span>
      </>
    ),
  };
}

/** One of the optional exercises (data, tower, instructions), for the family of occupations chosen. */
export function Game({ game, family, onFinish }: { game: GameId; family: FamilyId; onFinish: (g: GameId) => void }) {
  return (
    <>
      {game === "g-seguretat" && <SecurityGame onFinish={() => onFinish("g-seguretat")} />}
      {game === "g-torre" && <TowerGame key={family} family={family} onFinish={() => onFinish("g-torre")} />}
      {game === "g-instruccions" && <PromptGame key={family} family={family} onFinish={() => onFinish("g-instruccions")} />}
    </>
  );
}
