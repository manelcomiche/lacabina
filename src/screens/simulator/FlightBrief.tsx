"use client";

import { Stamp } from "@/components/metaphors";
import { SafetyCommitments } from "@/components/SafetyCommitments";
import { BackLink, Copilot, Icon, PlaneGlyph } from "@/components/ui";
import type { FlightId } from "@/lib/data";
import type { FamilyId, Flight } from "@/lib/flights";
import { EXERCISE_TIME, prevBefore } from "@/lib/journey";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import type { PanelFrame } from "../panel-frame";
import { FamilyPicker } from "./FamilyPicker";
import { T, type Texts } from "./texts";

/** The frame before the flight: back to the previous step, or take off. */
export function flightBriefFrame(t: Texts, { loading, onTakeOff }: { loading: boolean; onTakeOff: () => void }): PanelFrame {
  return {
    title: t.briefTitle,
    lede: t.briefLede,
    foot: (
      <>
        <BackLink href={prevBefore("/vol")} />
        <button type="button" className="btn orange" onClick={onTakeOff} disabled={loading}>
          {loading ? t.preparing : t.takeOff} <PlaneGlyph size={15} />
        </button>
      </>
    ),
  };
}

type Props = {
  /** The practice flights of the family, and the one chosen. */
  flights: Flight[];
  flightId: FlightId;
  onFlight: (id: FlightId) => void;
  /** Flights that come from the person's tasks or route, marked «De la teva feina». */
  fromJob: (id: FlightId) => boolean;
  family: FamilyId;
  onFamily: (f: FamilyId) => void;
  /** The three commitments are shown until they have been read once. */
  showCommitments: boolean;
  loading: boolean;
  onExercises: () => void;
};

/** Before the practice flight: choose the task, read what it is about (no marks), and take off. */
export function FlightBrief({ flights, flightId, onFlight, fromJob, family, onFamily, showCommitments, loading, onExercises }: Props) {
  const { log } = useStore();
  const t = useT(T);
  return (
    <>
      <h2 className="section-label" id="tria-vol">
        {t.chooseTask}
      </h2>
      <div className="flight-cards" role="group" aria-labelledby="tria-vol">
        {flights.map((f) => (
          <button key={f.id} type="button" className="flight-card" aria-pressed={flightId === f.id} disabled={loading} onClick={() => onFlight(f.id)}>
            {log.some((l) => l.flightId === f.id) && (
              <span className="done-mark">
                <Stamp id={f.stamp} size={34} />
              </span>
            )}
            {fromJob(f.id) && <span className="badge">{t.fromYourJob}</span>}
            <b>{f.title}</b>
            <span className="muted">{f.task}</span>
          </button>
        ))}
      </div>
      <FamilyPicker value={family} onChange={onFamily} disabled={loading} />
      {showCommitments && <SafetyCommitments title={t.beforeTakeOff} />}
      <div className="note">
        <b>{t.noGradeTitle}</b> {t.noGradeText(EXERCISE_TIME.revisio)}
      </div>
      <p className="small">
        <button type="button" className="link-btn" onClick={onExercises}>
          {t.moreExercisesLink} <Icon name="chevR" size={14} />
        </button>
      </p>
      {loading && <Copilot loading />}
    </>
  );
}
