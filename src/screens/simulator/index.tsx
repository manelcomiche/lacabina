"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { COMMITMENT_IDS } from "@/components/SafetyCommitments";
import { Panel } from "@/components/ui";
import { askCopilot } from "@/lib/copilot-client";
import { type FlightId, type FlightLine } from "@/lib/data";
import { shortDate } from "@/lib/dates";
import { DEFAULT_FAMILY, FLIGHT_FAMILY, familyByIdFor, familyForIsco, flightByIdFor, flightsFor, plantedError, type FamilyId } from "@/lib/flights";
import { gameByIdFor, type GameId } from "@/lib/games";
import { localePath } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { flightOrdinal, type MetricValue } from "@/lib/metrics-events";
import { readJourney, track, writeJourney } from "@/lib/metrics";
import { resolveRoute } from "@/lib/occupation-routes";
import { useStore, type AiMeta } from "@/lib/store";
import { useData } from "@/lib/use-data";
import type { PanelFrame } from "../panel-frame";
import { ExercisesHub, exercisesFrame } from "./ExercisesHub";
import { FlightBrief, flightBriefFrame } from "./FlightBrief";
import { FlightReview, flightReviewFrame } from "./FlightReview";
import { Game, gameFrame } from "./Game";
import { nearestLength } from "./practice-time";
import { SavedChoice, savedFrame } from "./SavedChoice";
import { T } from "./texts";

type Phase = "brief" | "loading" | "draft" | "debrief";
type Mode = "hub" | "revisio" | GameId;

// Step «Simulador» (/vol): one practice flight on the main path (review the copilot's document
// against the notes), and the optional exercises (`?exercicis`): three games and the workshop.
// After saving, the person chooses what comes next. Each view is a file with its content and its
// frame for the screen's one Panel; the flight, the family and the counters live here.
export default function SimulatorScreen() {
  const lang = useLang();
  const t = useT(T);
  const { CATALOG_BY_ID, ROUTES } = useData();
  const FLIGHT_BY_ID = flightByIdFor(lang);
  const FAMILY_BY_ID = familyByIdFor(lang);
  const GAME_BY_ID = gameByIdFor(lang);
  const { tasks, route, routeName, log, update, earn, ready, occupation, checklist, set } = useStore();
  const [family, setFamily] = useState<FamilyId>(DEFAULT_FAMILY);
  const [flightId, setFlightId] = useState<FlightId>("f-acta");
  const [len, setLen] = useState(5);
  const [phase, setPhase] = useState<Phase>("brief");
  const [lines, setLines] = useState<FlightLine[]>([]);
  const [meta, setMeta] = useState<AiMeta | null>(null);
  const [flags, setFlags] = useState<Set<number>>(new Set());
  // The main path goes straight to one practice flight; the other exercises are optional (`?exercicis`).
  const [mode, setMode] = useState<Mode>("revisio");
  /** What was just saved to the passport: the choice screen (another task or the passport) shows until the person picks. */
  const [saved, setSaved] = useState<null | "revisio" | GameId>(null);
  // Only the latest take-off may fill the cockpit (the person can leave or switch flight while it loads).
  const req = useRef(0);
  const started = useRef(0);

  const fromTasks = new Set(tasks.filter((x) => x.kept && x.catalogId).map((x) => CATALOG_BY_ID[x.catalogId!].flight).filter(Boolean));
  const fromRoute = new Set(resolveRoute(route, routeName, ROUTES, lang)?.missions.map((m) => m.flight).filter(Boolean) ?? []);
  const seenCommitments = COMMITMENT_IDS.every((c) => checklist.includes(c));

  // Once the saved journey is loaded: the URL first, then the person's occupation.
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams(window.location.search);
    const f = q.get("f") as FlightId | null;
    const g = q.get("g") as GameId | null;
    const fam = (q.get("familia") as FamilyId | null) ?? familyForIsco(q.get("isco")) ?? familyForIsco(occupation);
    if (q.has("exercicis")) setMode("hub");
    if (g && GAME_BY_ID[g]) setMode(g);
    if (f && FLIGHT_BY_ID[f]) {
      setFamily(FLIGHT_FAMILY[f]);
      setFlightId(f);
      setMode("revisio");
    } else if (fam && FAMILY_BY_ID[fam] && fam !== DEFAULT_FAMILY) {
      setFamily(fam);
      setFlightId((FAMILY_BY_ID[fam].flights.find((x) => fromRoute.has(x.id)) ?? FAMILY_BY_ID[fam].flights[0]).id);
    } else {
      const first = flightsFor(lang).find((x) => fromRoute.has(x.id) || fromTasks.has(x.id));
      if (first) setFlightId(first.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // The menu's «Més exercicis» while already on /vol (same page, new query).
  useEffect(() => {
    const open = () => {
      req.current++;
      setSaved(null);
      setPhase("brief");
      setMode("hub");
    };
    window.addEventListener("lacabina:exercicis", open);
    return () => window.removeEventListener("lacabina:exercicis", open);
  }, []);

  // Back/forward between the flight and the exercises keeps the URL honest without a reload.
  const openHub = () => {
    req.current++;
    setPhase("brief");
    setMode("hub");
    window.history.replaceState(null, "", localePath("/vol?exercicis", lang));
  };
  const openFlight = () => {
    setMode("revisio");
    window.history.replaceState(null, "", localePath("/vol", lang));
  };

  const chooseFamily = (f: FamilyId) => {
    setFamily(f);
    if (FLIGHT_FAMILY[flightId] !== f) {
      const own = FAMILY_BY_ID[f].flights;
      setFlightId((own.find((x) => fromRoute.has(x.id) || fromTasks.has(x.id)) ?? own[0]).id);
    }
  };

  const flight = FLIGHT_BY_ID[flightId];
  const familyFlights = FAMILY_BY_ID[family].flights;

  const takeOff = async () => {
    if (!seenCommitments) set("checklist", [...COMMITMENT_IDS]);
    const id = ++req.current;
    setPhase("loading");
    setFlags(new Set());
    started.current = Date.now();
    const res = await askCopilot("flight", { flightId });
    if (id !== req.current) return;
    setLines(res.data.lines);
    setMeta({ model: res.model, simulated: res.simulated, at: res.generatedAt });
    setPhase("draft");
  };

  const flip = (i: number) => {
    if (phase !== "draft") return;
    const n = new Set(flags);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    setFlags(n);
  };

  // Indicator "planted errors detected", by flight number and kind of error. Never shown as a mark.
  // The copilot answers in the page's language, so the explanation is looked up in that language.
  const finish = () => {
    setPhase("debrief");
    setLen(nearestLength(Date.now() - started.current));
    const n = flightOrdinal((readJourney().flights ?? 0) + 1);
    writeJourney((j) => ({ ...j, flights: (j.flights ?? 0) + 1 }));
    track("flight_done", n);
    lines.forEach((l, i) => {
      if (l.error) {
        const v = `${n}.${plantedError(flightId, i, l.error, lang)?.kind ?? "altres"}` as MetricValue<"flight_planted">;
        track("flight_planted", v);
        if (flags.has(i)) track("flight_detected", v);
      } else if (flags.has(i)) track("flight_false_flag", n);
    });
  };

  // The logbook keeps its dates in one format (dd/mm/yyyy) whatever the page language.
  const save = () => {
    const date = shortDate();
    update((s) => ({ log: [...s.log, { date, flightId, min: len, ai: !!meta && !meta.simulated }] }));
    earn(flight.stamp);
    setSaved("revisio");
    window.scrollTo({ top: 0 });
  };

  const saveGame = (g: GameId) => {
    const date = shortDate();
    update((s) => ({ log: [...s.log, { date, flightId: g, min: GAME_BY_ID[g].min, ai: false }] }));
    earn(g);
    setSaved(g);
    window.scrollTo({ top: 0 });
  };

  // After a flight: the next practice flight of the same family not done yet (the one just saved counts as done).
  const pending = familyFlights.filter((f) => f.id !== flightId && !log.some((l) => l.flightId === f.id));
  const anotherFlight = () => {
    const nextFlight = pending.find((f) => fromRoute.has(f.id) || fromTasks.has(f.id)) ?? pending[0] ?? familyFlights.find((f) => f.id !== flightId);
    if (nextFlight) setFlightId(nextFlight.id);
    req.current++;
    setSaved(null);
    setPhase("brief");
    setMode("revisio");
    window.history.replaceState(null, "", localePath("/vol", lang));
  };
  const anotherExercise = () => {
    setSaved(null);
    openHub();
  };

  // One Panel for every view (see PanelFrame): each view gives its frame and its content.
  let frame: PanelFrame;
  let body: ReactNode;
  if (saved) {
    const game = saved === "revisio" ? null : GAME_BY_ID[saved];
    frame = savedFrame(t, { flight, game, minutes: game ? game.min : len });
    body = <SavedChoice saved={saved} flight={flight} pending={pending.length} onAnotherFlight={anotherFlight} onAnotherExercise={anotherExercise} />;
  } else if (mode === "hub") {
    frame = exercisesFrame(t, { lang, onFlight: openFlight });
    body = <ExercisesHub family={family} onFamily={chooseFamily} flights={familyFlights} onFlight={openFlight} onGame={setMode} />;
  } else if (mode !== "revisio") {
    frame = gameFrame(t, { game: GAME_BY_ID[mode], onBack: openHub });
    body = <Game game={mode} family={family} onFinish={saveGame} />;
  } else if (phase === "brief" || phase === "loading") {
    frame = flightBriefFrame(t, { loading: phase === "loading", onTakeOff: takeOff });
    body = (
      <FlightBrief
        flights={familyFlights}
        flightId={flightId}
        onFlight={setFlightId}
        fromJob={(id) => fromRoute.has(id) || fromTasks.has(id)}
        family={family}
        onFamily={chooseFamily}
        showCommitments={!seenCommitments}
        loading={phase === "loading"}
        onExercises={openHub}
      />
    );
  } else {
    frame = flightReviewFrame(t, { phase, flight, marked: flags.size, onChangeFlight: () => setPhase("brief"), onFinish: finish, onRetry: takeOff, onSave: save });
    body = <FlightReview phase={phase} flight={flight} flightId={flightId} lines={lines} meta={meta} flags={flags} onFlip={flip} minutes={len} onMinutes={setLen} />;
  }
  return <Panel {...frame}>{body}</Panel>;
}
