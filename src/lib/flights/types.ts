// Types for the practice flights and the per-family simulator content.
// Everything in src/lib/flights/ imports only *types* from outside the folder, so
// scripts/check-flights.mjs can load it without the app (see the note in tsconfig.json).

import type { CompetenceId, StampId } from "../data";
import type { ErrorKind } from "../metrics-events";

/** Kind of a planted error ("altres" is only a fallback for the metrics). */
export type PlantedKind = Exclude<ErrorKind, "altres">;

export type FamilyId =
  | "administracio"
  | "atencio"
  | "comptabilitat"
  | "empresa"
  | "tic"
  | "salut"
  | "ensenyament"
  | "restauracio"
  | "comerc"
  | "cures"
  | "oficis"
  | "logistica"
  | "neteja";

export type FlightId =
  // administracio (41): the five original flights; their ids are used by routes and stamps.
  | "f-acta"
  | "f-client"
  | "f-registre"
  | "f-correu"
  | "f-agenda"
  | "f-atencio-reserva"
  | "f-comptabilitat-pagaments"
  | "f-empresa-pressupost"
  | "f-tic-incidencia"
  | "f-salut-avis"
  | "f-ensenyament-sortida"
  | "f-restauracio-menu"
  | "f-comerc-rebaixes"
  | "f-cures-pla"
  | "f-oficis-full"
  | "f-logistica-albara"
  | "f-neteja-torn";

export type FlightLine = { text: string; error?: string };

// A flight is a list of slots. Each slot has the correct line and, optionally,
// hand-checked wrong variants. Every flight picks 3 slots at random and uses a
// wrong variant there, so each practice is different but every planted error
// and its explanation is known to be right. The copilot may only reword the
// lines (keeping numbers and the `keep` words); it never decides what is true.
//
// `matters` ("per què importa en aquesta feina") and `yours` ("què continua sent
// teu") give the debrief some depth. They can be set on the slot (shared by its
// variants) or on a variant (overrides the slot). Every variant must resolve both.
export type WrongVariant = {
  text: string;
  error: string;
  kind: PlantedKind;
  keep: string[];
  matters?: string;
  yours?: string;
};

export type Slot = { text: string; keep?: string[]; wrong?: WrongVariant[]; matters?: string; yours?: string };

export type Flight = {
  id: FlightId;
  title: string;
  task: string;
  brief: string;
  notesTitle: string;
  notes: string[];
  draftTitle: string;
  slots: Slot[];
  tip: string;
  practised: CompetenceId[];
  /** Stamp earned in the passport. The five original flights have their own; the rest share "f-ofici". */
  stamp: StampId;
};

export type ComposedLine = FlightLine & { keep: string[] };

// ---------- simulator games ----------
export type Lane = "ia" | "junts" | "jo";

export type TowerCard = { task: string; lane: Lane; why: string };

export type PromptRound = { task: string; options: { text: string; best?: boolean; why: string }[] };

// A family of occupations: flights, "Torre de control" cards and "Instruccions de vol"
// situations written for that kind of work.
export type Family = {
  id: FamilyId;
  /** Shown in the selector. */
  name: string;
  /** A few example jobs, so people recognise themselves. */
  examples: string;
  /**
   * ISCO-08 code prefixes (2, 3 or 4 digits) that map here. The longest prefix wins
   * across families (see flightsForIsco in ./index.ts).
   */
  isco: string[];
  flights: Flight[];
  tower: TowerCard[];
  prompts: PromptRound[];
};
