// What the screens offer the person to start from or to pick: the example day and the example
// phrases on /punt-de-partida, the destinations and meanings on /destinacio and the flight
// lengths on /vol.

export const DEMO_YESTERDAY =
  "Vaig obrir el correu i vaig contestar uns quants clients que preguntaven per factures. " +
  "Després vaig fer l'acta de la reunió de dilluns, vaig posar al dia el full de proveïdors " +
  "i vaig haver de resoldre una factura que ens havien cobrat dues vegades.";

export const EXAMPLE_CHIPS = [
  "Vaig atendre clients per telèfon",
  "Vaig preparar factures",
  "Vaig organitzar l'agenda de gerència",
  "Vaig arxivar documents",
  "Vaig coordinar una comanda amb un proveïdor",
];

export const DESTINATIONS = [
  { id: "d1", label: "Quedar-me on soc, però dominant la IA", icon: "home" },
  { id: "d2", label: "Canviar de funció dins la mateixa empresa", icon: "swap" },
  { id: "d3", label: "Canviar de sector", icon: "globe" },
  { id: "d4", label: "Encara no ho sé, vull mirar", icon: "compass" },
] as const;
export type DestinationId = (typeof DESTINATIONS)[number]["id"];

export const MEANINGS = ["Més estabilitat", "Més autonomia", "Menys estrès", "Millor sou", "Aprendre coses noves", "Horaris compatibles"];

export const FLIGHT_LENGTHS = [
  { min: 5, label: "5 min", hint: "Entre tasques" },
  { min: 15, label: "15 min", hint: "Una pausa" },
  { min: 30, label: "30 min", hint: "Amb calma" },
];
