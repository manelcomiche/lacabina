// The competences of the pilot occupation the person can confirm on /capital, with the sentence
// each one adds to the CV and the ESCO v1.2.1 skill it corresponds to.

import { escoSkill, type EscoSkillKey } from "../instruments";

export type CompetenceId =
  | "incidencies"
  | "criteri"
  | "conflicte"
  | "tacit"
  | "client"
  | "precisio"
  | "organitzar"
  | "coordinacio"
  | "negociacio"
  | "comunicacio"
  | "confidencialitat"
  | "revisarIA";

// `escoId`: the ESCO v1.2.1 skill each competence corresponds to (own Catalan label in
// instruments.ts). Two have no ESCO equivalent and say so.
export const COMPETENCE_DEFS: Record<CompetenceId, { name: string; escoId?: EscoSkillKey; ref?: string; cv: string }> = {
  incidencies: { name: "Resoldre incidències", escoId: "adc6dc11-3376-467b-96c5-9b0a21edc869", cv: "Resolc incidències amb clients i proveïdors fins a tancar-les" },
  criteri: { name: "Aplicar criteri amb informació incompleta", escoId: "7dd94ad3-13d6-43fe-8b94-51fcbf67ced9", cv: "Prenc decisions amb criteri quan la informació no és completa" },
  conflicte: { name: "Tractar amb persones molestes", escoId: "96de2e86-e287-41f2-88ab-15a2343afc6f", cv: "Gestiono converses difícils amb calma i orientació a solucions" },
  tacit: { name: "Saber on és cada cosa", ref: "Coneixement tàcit · no consta en cap títol ni a ESCO", cv: "Conec a fons els circuits, els proveïdors i les excepcions de l'organització" },
  client: { name: "Atenció i comunicació amb clients", escoId: "0da516ee-e70e-4384-be13-f5ff80be8127", cv: "Atenc i informo clients de manera clara, per escrit i per telèfon" },
  precisio: { name: "Detectar errors en dades", escoId: "83e6510b-ffeb-4aec-959c-4265fd0ff7b7", cv: "Detecto errors i incoherències en dades abans que arribin a comptabilitat" },
  organitzar: { name: "Organitzar informació i fluxos", escoId: "3e04e39d-9eb6-4167-ad2d-e3413f647e4e", cv: "Organitzo informació i documentació perquè l'equip la trobi a temps" },
  coordinacio: { name: "Coordinar persones i terminis", escoId: "9d5521f9-44d7-4db4-b7ac-0ba7d389f44d", cv: "Coordino terminis i persones de diferents departaments" },
  negociacio: { name: "Negociar acords", escoId: "c842be42-81b3-40f2-904c-ea8790ac88bd", cv: "Negocio acords senzills amb proveïdors i clients" },
  comunicacio: { name: "Redactar amb claredat", escoId: "918f5211-b99f-4b29-9a34-6e475583ef55", cv: "Redacto actes, informes i comunicacions clares i completes" },
  confidencialitat: { name: "Tractar informació confidencial", escoId: "a56dec32-05ef-45de-a256-ee6741f356db", cv: "Tracto informació confidencial amb rigor" },
  revisarIA: { name: "Revisar textos generats per IA", ref: "Alfabetització en IA · art. 4 del Reglament d'IA (no és a ESCO)", cv: "Reviso i corregeixo textos generats amb IA abans de fer-los servir" },
};

export const COMPETENCES = Object.fromEntries(
  Object.entries(COMPETENCE_DEFS).map(([id, c]) => {
    const skill = c.escoId ? escoSkill(c.escoId) : null;
    return [id, { name: c.name, cv: c.cv, esco: skill ? `ESCO · ${skill.ca}` : c.ref!, escoUri: skill?.uri ?? null, escoEn: skill?.en ?? null }];
  }),
) as Record<CompetenceId, { name: string; cv: string; esco: string; escoUri: string | null; escoEn: string | null }>;
