"use client";

import Link from "@/components/LocalLink";
import { Stamp } from "@/components/metaphors";
import { Icon, NextLink } from "@/components/ui";
import type { Flight, FamilyId } from "@/lib/flights";
import { gamesFor, type GameId } from "@/lib/games";
import type { Lang } from "@/lib/i18n";
import { EXERCISE_TIME, nextAfterFor } from "@/lib/journey";
import { useLang, useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { WORKSHOP_ID } from "@/lib/workshop";
import type { PanelFrame } from "../panel-frame";
import { FamilyPicker } from "./FamilyPicker";
import { T, type Texts } from "./texts";

const GAME_ICON: Record<GameId, "shield" | "tower" | "clipboard"> = { "g-seguretat": "shield", "g-torre": "tower", "g-instruccions": "clipboard" };

/** The frame of «Més exercicis»: back to the practice flight, or on to the next step. */
export function exercisesFrame(t: Texts, { lang, onFlight }: { lang: Lang; onFlight: () => void }): PanelFrame {
  const next = nextAfterFor("/vol", lang)!;
  return {
    eyebrow: (
      <>
        <span className="step-opt">{t.optional}</span> {t.moreExercises}
      </>
    ),
    title: t.hubTitle,
    lede: t.hubLede,
    className: "wide",
    foot: (
      <>
        <button type="button" className="btn ghost small" onClick={onFlight}>
          <span aria-hidden="true">←</span> {t.practiceFlight}
        </button>
        <NextLink href={next.path}>{next.label}</NextLink>
      </>
    ),
  };
}

type Props = {
  family: FamilyId;
  onFamily: (f: FamilyId) => void;
  /** The practice flights of the family. */
  flights: Flight[];
  onFlight: () => void;
  onGame: (g: GameId) => void;
};

/** «Més exercicis» (`?exercicis`): the practice flight, the three games and the workshop, none of them marked. */
export function ExercisesHub({ family, onFamily, flights, onFlight, onGame }: Props) {
  const { log, occupation } = useStore();
  const t = useT(T);
  const lang = useLang();
  const flown = flights.find((f) => log.some((l) => l.flightId === f.id));
  return (
    <>
      <FamilyPicker value={family} onChange={onFamily} />
      <div className="hub">
        <button type="button" className="cart" onClick={onFlight}>
          <span className="ico">
            <Icon name="search" size={18} />
          </span>
          <b>{t.review}</b>
          <small>{t.reviewTagline}</small>
          <span className="meta">
            {t.flights(flights.length)} · {t.each(EXERCISE_TIME.revisio)}
          </span>
          {flown && (
            <span className="done-mark">
              <Stamp id={flown.stamp} size={34} />
            </span>
          )}
        </button>
        {gamesFor(lang).map((g) => (
          <button key={g.id} type="button" className="cart" onClick={() => onGame(g.id)}>
            <span className="ico">
              <Icon name={GAME_ICON[g.id]} size={18} />
            </span>
            <b>{g.title}</b>
            <small>{g.tagline}</small>
            <span className="meta">
              {EXERCISE_TIME[g.id]} · {g.skill}
            </span>
            {log.some((l) => l.flightId === g.id) && (
              <span className="done-mark">
                <Stamp id={g.id} size={34} />
              </span>
            )}
          </button>
        ))}
        {/* Taller de pilotatge (/taller): the person writes the instruction and a real model applies it. */}
        <Link className="cart" href={occupation ? `/taller?isco=${occupation}` : "/taller"}>
          <span className="ico">
            <Icon name="edit" size={18} />
          </span>
          <b>{t.workshop}</b>
          <small>{t.workshopTagline}</small>
          <span className="meta">
            {EXERCISE_TIME.taller} · {t.workshopSkill}
          </span>
          {log.some((l) => l.flightId === WORKSHOP_ID) && (
            <span className="done-mark">
              <Stamp id={WORKSHOP_ID} size={34} />
            </span>
          )}
        </Link>
      </div>
      <div className="note">
        <b>{t.whyTitle}</b> {t.whyText}
      </div>
    </>
  );
}
