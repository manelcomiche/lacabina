// The four hand-made routes of the pilot occupation (ISCO 4110) on /rutes, each with the
// competences the person already has, what they would need, resources and missions. Routes of
// the other occupations are generated (lib/occupation-routes.ts).

import type { FlightId } from "../flights";
import { fmtNum } from "../i18n";
import { iloOccupation, type IloOccupationKey } from "../instruments";
import { resourceUrl } from "../resources";
import type { CompetenceId } from "./competences";

export type Mission = { id: string; text: string; flight?: FlightId; href?: string };

export type RouteId = "r1" | "r2" | "r3" | "r4";

export type Route = {
  id: RouteId;
  code: string;
  name: string;
  isco: string;
  /** ILO WP140 occupation whose figures are shown with the route. */
  ilo: IloOccupationKey;
  gate: string;
  have: CompetenceId[];
  need: string[];
  resources: { label: string; url: string }[];
  market: string;
  missions: Mission[];
  pos: [number, number, number];
};

/** "OIT WP140 (2025): 0,42 de mitjana · gradient 2, exposició moderada" for a route's occupation. */
export function routeExposure(code: IloOccupationKey): string {
  const o = iloOccupation(code);
  return `OIT WP140 (2025): ${fmtNum(o.mean, "ca")} de mitjana de les tasques · ${o.categoryCa}.`;
}

// Alphabetical on purpose: no route is ranked above another.
export const ROUTES: Route[] = [
  {
    id: "r1",
    code: "ADM",
    name: "Aprofundir en administració amb IA",
    isco: "ISCO-08 4110",
    ilo: "4110",
    gate: "A1",
    have: ["incidencies", "tacit", "precisio"],
    need: ["Revisar textos generats per IA", "Nocions bàsiques de protecció de dades"],
    resources: [
      { label: "Cibernàrium · Barcelona Activa (cursos gratuïts de tecnologia i IA)", url: resourceUrl("cibernarium") },
      { label: "Certificat ACTIC de competències digitals", url: resourceUrl("actic") },
    ],
    market: "És una ocupació molt feminitzada (ODEE, 2026). Aquesta ruta et prepara per supervisar la IA, no per competir-hi.",
    missions: [
      { id: "m1", text: "Fes el vol «Acta de reunió»", flight: "f-acta" },
      { id: "m2", text: "Fes el vol «Registre de factura»", flight: "f-registre" },
      { id: "m3", text: "Mira un curs del Cibernàrium sobre IA", href: resourceUrl("cibernarium-ia") },
      { id: "m4", text: "Copia una frase del teu passaport al CV" },
    ],
    pos: [-14, 0, -10],
  },
  {
    id: "r2",
    code: "CIU",
    name: "Atenció a la ciutadania",
    isco: "ISCO-08 4229",
    ilo: "4229",
    gate: "B4",
    have: ["client", "conflicte", "criteri"],
    need: ["Procediment administratiu", "Comunicació en situacions difícils"],
    resources: [
      { label: "Servei Públic d'Ocupació de Catalunya (orientació professional)", url: resourceUrl("soc-orientacio") },
      { label: "Cercador de cursos del SOC", url: resourceUrl("soc-cercador-cursos") },
    ],
    market: "La part relacional (escoltar, entendre el cas, derivar) continua sent humana.",
    missions: [
      { id: "m1", text: "Fes el vol «Resposta a una clienta»", flight: "f-client" },
      { id: "m5", text: "Fes el vol «Resum de la bústia»", flight: "f-correu" },
      { id: "m2", text: "Busca un curs d'atenció a la ciutadania al cercador del SOC", href: resourceUrl("soc-cercador-cursos") },
      { id: "m3", text: "Demana cita d'orientació al teu servei d'ocupació" },
      { id: "m4", text: "Copia una frase del teu passaport al CV" },
    ],
    pos: [12, 0, -14],
  },
  {
    id: "r3",
    code: "CMP",
    name: "Compres i gestió de proveïdors",
    isco: "ISCO-08 3323",
    ilo: "3323",
    gate: "C2",
    have: ["negociacio", "incidencies", "tacit"],
    need: ["Negociació avançada amb proveïdors", "Anàlisi bàsica de costos"],
    resources: [{ label: "Consorci per a la Formació Contínua de Catalunya", url: resourceUrl("conforcat-cursos") }],
    market: "Negociar i triar proveïdors depèn molt del criteri. És una alternativa fora del grup administratiu.",
    missions: [
      { id: "m1", text: "Fes el vol «Registre de factura»", flight: "f-registre" },
      { id: "m2", text: "Busca una formació en compres al Consorci", href: resourceUrl("conforcat-cursos") },
      { id: "m3", text: "Pregunta a l'empresa si hi ha mobilitat interna a compres" },
      { id: "m4", text: "Copia una frase del teu passaport al CV" },
    ],
    pos: [18, 0, 6],
  },
  {
    id: "r4",
    code: "COO",
    name: "Coordinació d'oficina",
    isco: "ISCO-08 3341",
    ilo: "3341",
    gate: "D7",
    have: ["coordinacio", "criteri", "tacit"],
    need: ["Planificació d'equips", "Eines col·laboratives"],
    resources: [{ label: "Barcelona Activa · orientació professional", url: resourceUrl("ba-orientacio") }],
    market: "Coordinar persones i prioritats és difícil d'automatitzar.",
    missions: [
      { id: "m1", text: "Fes el vol «Acta de reunió»", flight: "f-acta" },
      { id: "m5", text: "Fes el vol «Convocatòria de reunió»", flight: "f-agenda" },
      { id: "m2", text: "Mira l'oferta del Cibernàrium de Barcelona Activa", href: resourceUrl("cibernarium") },
      { id: "m3", text: "Proposa't coordinar una tasca petita aquest mes" },
      { id: "m4", text: "Copia una frase del teu passaport al CV" },
    ],
    pos: [-16, 0, 10],
  },
];
