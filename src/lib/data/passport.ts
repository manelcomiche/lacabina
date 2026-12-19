// What the passport shows of the journey: its stamps, the licences earned by practice time and
// the titles of the simulator activities in the logbook (practice flights use their own title).
//
// Plain data: scripts/check-flights.mjs imports it.

/**
 * The stamps of the passport. Their ids are saved in the browser and counted as the `stage`
 * metric, so they never change, and some keep the names the steps had in the first version of
 * the journey (the screens are named in lib/journey.ts):
 * - embarcament: the journey started (occupation chosen or skipped, home page or /punt-de-partida);
 * - facturacio: the task list validated on /punt-de-partida («La teva feina»);
 * - cabina: the cabin (/lectura) left forward, to the next step;
 * - capital: a competence sealed on /capital («Competències»);
 * - destinacio, ruta: a destination chosen on /destinacio, a route on /rutes;
 * - f-*: a practice flight of the simulator (/vol), one per administration flight and f-ofici for
 *   the flights of every other family;
 * - g-*: a simulator game (/vol), and g-taller the workshop (/taller);
 * - aterratge: the landing (final questionnaires) on the passport.
 */
export type StampId =
  | "embarcament"
  | "facturacio"
  | "cabina"
  | "capital"
  | "destinacio"
  | "ruta"
  | "f-acta"
  | "f-client"
  | "f-registre"
  | "f-correu"
  | "f-agenda"
  // Shared by the flights of every family other than administration (lib/flights/).
  | "f-ofici"
  | "g-seguretat"
  | "g-torre"
  | "g-instruccions"
  | "g-taller"
  | "aterratge";

export const STAMPS: Record<StampId, { label: string; place: string; color: string; shape: "round" | "rect" | "oct" }> = {
  embarcament: { label: "A bord", place: "Porta LCB", color: "#1F2A44", shape: "round" },
  facturacio: { label: "Equipatge facturat", place: "Mostrador 01", color: "#2E7D74", shape: "rect" },
  cabina: { label: "Instruments llegits", place: "Cabina", color: "#4F8FB0", shape: "oct" },
  capital: { label: "Capital declarat", place: "Control de passaports", color: "#B5483A", shape: "round" },
  destinacio: { label: "Destinació triada", place: "Panell de sortides", color: "#D9A43C", shape: "rect" },
  ruta: { label: "Pla de vol", place: "Torre de control", color: "#1F2A44", shape: "oct" },
  "f-acta": { label: "Vol: acta", place: "Simulador", color: "#E0662B", shape: "round" },
  "f-client": { label: "Vol: clienta", place: "Simulador", color: "#E0662B", shape: "rect" },
  "f-registre": { label: "Vol: registre", place: "Simulador", color: "#E0662B", shape: "oct" },
  "f-correu": { label: "Vol: bústia", place: "Simulador", color: "#E0662B", shape: "rect" },
  "f-agenda": { label: "Vol: agenda", place: "Simulador", color: "#E0662B", shape: "round" },
  "f-ofici": { label: "Vol: el teu ofici", place: "Simulador", color: "#E0662B", shape: "oct" },
  "g-seguretat": { label: "Control superat", place: "Seguretat", color: "#4F8FB0", shape: "oct" },
  "g-torre": { label: "Torre de control", place: "Torre", color: "#1F2A44", shape: "round" },
  "g-instruccions": { label: "Instruccions", place: "Sessió informativa", color: "#2E7D74", shape: "rect" },
  "g-taller": { label: "Taller de pilotatge", place: "Hangar", color: "#4F8FB0", shape: "rect" },
  aterratge: { label: "Aterratge", place: "Pista 26", color: "#2E7D74", shape: "round" },
};

// Progress by practice time only: it never measures how well someone did.
export const LICENCES = [
  { min: 0, name: "Alumne/a pilot", code: "SPL" },
  { min: 15, name: "Primer vol en solitari", code: "SOLO" },
  { min: 45, name: "Pilot privat", code: "PPL" },
  { min: 90, name: "Pilot comercial", code: "CPL" },
  { min: 150, name: "Comandant/a", code: "ATPL" },
];

/** Logbook titles of the simulator games and the workshop. */
export const ACTIVITY_TITLE: Record<"g-seguretat" | "g-torre" | "g-instruccions" | "g-taller", string> = {
  "g-seguretat": "Control de seguretat",
  "g-torre": "Torre de control",
  "g-instruccions": "Instruccions de vol",
  "g-taller": "Taller de pilotatge",
};
