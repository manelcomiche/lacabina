// How the exposure readings are presented: the four levels of the dial, where a task or a
// reading comes from, and the occupation-level reference of the pilot occupation (ISCO 4110).
// Every figure comes from public data (lib/instruments.ts).

import { fmtNum } from "../i18n";
import { ILO_BANDS, iloOccupation, onetOccupation, type Level } from "../instruments";

export type Origin = "persona" | "font" | "ia";

export const ORIGIN_LABEL: Record<Origin, string> = {
  persona: "Ho has dit tu",
  font: "Font pública",
  ia: "Proposta del copilot",
};

// The four dial sectors are the ILO's own task score bands (ILO_BANDS).
export const LEVELS: Record<Level, { name: string; short: string; plain: string; color: string; ink: string; band: string }> = {
  1: {
    name: "Depèn de tu",
    short: "Humà",
    plain: "Es basa en criteri, relació o imprevistos. La IA gairebé no hi arriba.",
    color: "#2E7D74",
    ink: "#1f5d56",
    band: `OIT ${ILO_BANDS[1].range}`,
  },
  2: {
    name: "La IA ajuda en parts",
    short: "Ajuda",
    plain: "La IA pot preparar peces concretes; el gruix de la tasca continua sent teu.",
    color: "#4F8FB0",
    ink: "#2f6a88",
    band: `OIT ${ILO_BANDS[2].range}`,
  },
  3: {
    name: "Esborrany i revisió",
    short: "Esborrany",
    plain: "La IA pot fer un primer esborrany. Revisar-lo i decidir si és bo és cosa teva.",
    color: "#D9A43C",
    ink: "#8a6414",
    band: `OIT ${ILO_BANDS[3].range}`,
  },
  4: {
    name: "Alt potencial d'assistència",
    short: "Assistida",
    plain: "Bona part la pot fer la IA. El valor passa a ser saber supervisar-la.",
    color: "#E0662B",
    ink: "#9a4519",
    band: `OIT ${ILO_BANDS[4].range}`,
  },
};

// Occupation-level reference: ILO WP140 for ISCO 4110 and Eloundou et al. for O*NET 43-9061.
export const ILO_4110 = iloOccupation("4110");
export const ELO_9061 = onetOccupation("43-9061.00");
export const OCCUPATION_REF = {
  isco: "ISCO-08 4110",
  name: ILO_4110.ca,
  readings: [
    { source: "OIT WP140", date: "2025", value: fmtNum(ILO_4110.mean, "ca"), note: `mitjana de ${ILO_4110.tasks} tasques (σ ${fmtNum(ILO_4110.sd, "ca")}): ${ILO_4110.categoryCa}` },
    { source: "Eloundou et al. · GPT-4", date: "2024", value: fmtNum(ELO_9061.betaGpt4, "ca"), note: "proporció de tasques exposades (O*NET 43-9061)" },
    { source: "Eloundou et al. · persones", date: "2024", value: fmtNum(ELO_9061.betaHuman, "ca"), note: "mateixa mesura, anotada per persones" },
  ],
};
