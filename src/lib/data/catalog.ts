// The task catalogue of the pilot occupation (ISCO 4110): what the copilot maps the person's
// day onto. Each task is compared with one task of ILO WP140 and one of Eloundou et al. (the
// crosswalk, `ref`); the readings themselves are joined in ./index.ts. The copilot (LLM) never
// computes any of these numbers: it only maps what the person writes onto this catalogue.
//
// Plain data with type-only imports: scripts/copilot-gate.mjs and bench-copilot.mjs import it.

import type { FlightId } from "../flights";
import type { TaskRef } from "../instruments";
import type { CompetenceId } from "./competences";

export type CatalogId =
  | "t-consultes"
  | "t-acta"
  | "t-registres"
  | "t-factures"
  | "t-incidencies"
  | "t-correu"
  | "t-agenda"
  | "t-documents"
  | "t-arxiu"
  | "t-atencio"
  | "t-coordinacio"
  | "t-comandes"
  | "t-nomines"
  | "t-prioritzar";

export type CatalogDef = {
  id: CatalogId;
  short: string;
  text: string;
  /** Crosswalk: the ILO WP140 task and the O*NET task (Eloundou et al.) this one is compared with. */
  ref: TaskRef;
  stillYours: string;
  competences: CompetenceId[];
  flight?: FlightId;
  keywords: string[];
};

// One source task per catalogue task, chosen by hand (prototype/data/README.md explains each pick).
// Tasks no source measures on their own (deciding priorities) have no reading, on purpose.
export const CATALOG_DEFS: CatalogDef[] = [
  { id: "t-consultes", short: "Consultes", text: "Respondre consultes de clients", ref: { ilo: "4110-6", onet: "826" }, stillYours: "Saber quan una pregunta amaga una queixa i qui l'ha de rebre.", competences: ["client", "conflicte"], flight: "f-client", keywords: ["client", "consult", "pregunt", "trucad", "telèfon", "telefon"] },
  { id: "t-acta", short: "Actes", text: "Redactar actes i resums de reunions", ref: { ilo: "4120-1", onet: "843" }, stillYours: "Decidir què és un acord i què només es va comentar.", competences: ["comunicacio", "criteri"], flight: "f-acta", keywords: ["acta", "reunió", "reunio", "resum"] },
  { id: "t-registres", short: "Registres", text: "Mantenir fulls de càlcul i registres", ref: { ilo: "4120-2", onet: "832" }, stillYours: "Detectar la dada que no quadra abans que arribi a comptabilitat.", competences: ["precisio", "organitzar"], flight: "f-registre", keywords: ["full", "excel", "registre", "base de dades", "proveïdors", "proveidors", "llistat"] },
  { id: "t-factures", short: "Factures", text: "Introduir i revisar factures", ref: { ilo: "4110-7", onet: "829" }, stillYours: "Saber quina factura és estranya encara que les xifres quadrin.", competences: ["precisio", "confidencialitat"], flight: "f-registre", keywords: ["factur", "albarà", "albara", "cobra", "pagament"] },
  { id: "t-incidencies", short: "Incidències", text: "Resoldre incidències amb clients o proveïdors", ref: { ilo: "3323-10", onet: "2579" }, stillYours: "Trucar, entendre què ha passat i arribar a un acord.", competences: ["incidencies", "negociacio", "conflicte"], flight: "f-client", keywords: ["incidènc", "incidenc", "problema", "duplicad", "dues vegades", "reclamaci", "error"] },
  { id: "t-correu", short: "Correu", text: "Gestionar i classificar el correu", ref: { ilo: "4110-2", onet: "833" }, stillYours: "Veure què és urgent de debò i a qui afecta.", competences: ["organitzar", "criteri"], flight: "f-correu", keywords: ["correu", "email", "mail", "bústia", "bustia"] },
  { id: "t-agenda", short: "Agenda", text: "Gestionar agendes i cites", ref: { ilo: "4120-5", onet: "837" }, stillYours: "Encaixar persones i prioritats quan tot canvia a última hora.", competences: ["coordinacio", "organitzar"], flight: "f-agenda", keywords: ["agenda", "cita", "calendari", "convoc"] },
  { id: "t-documents", short: "Documents", text: "Preparar documents, cartes i informes", ref: { ilo: "4110-4", onet: "840" }, stillYours: "Triar el to i saber què no s'ha de dir per escrit.", competences: ["comunicacio"], flight: "f-acta", keywords: ["document", "informe", "carta", "escrit", "certificat"] },
  { id: "t-arxiu", short: "Arxiu", text: "Arxivar i digitalitzar documentació", ref: { ilo: "4110-1", onet: "828" }, stillYours: "Decidir què es guarda, on i qui hi pot accedir.", competences: ["organitzar", "confidencialitat"], keywords: ["arxiu", "arxiv", "escanej", "digitalitz", "carpeta"] },
  { id: "t-atencio", short: "Atenció", text: "Atendre persones presencialment", ref: { ilo: "4226-1", onet: "747" }, stillYours: "Llegir la persona que tens al davant i adaptar-t'hi.", competences: ["client", "conflicte"], keywords: ["presencial", "mostrador", "recepció", "recepcio", "finestreta"] },
  { id: "t-coordinacio", short: "Coordinació", text: "Coordinar-se amb altres departaments", ref: { ilo: "3341-2", onet: "2813" }, stillYours: "Saber a qui demanar què, i com, perquè surti a temps.", competences: ["coordinacio", "tacit"], flight: "f-agenda", keywords: ["coordin", "departament", "companys", "equip", "gerència", "gerencia"] },
  { id: "t-comandes", short: "Comandes", text: "Gestionar comandes i compres", ref: { ilo: "3323-3", onet: "836" }, stillYours: "Notar quan un proveïdor ens està fallant abans que sigui un problema.", competences: ["negociacio", "tacit"], keywords: ["comanda", "compra", "pressupost", "estoc", "material"] },
  { id: "t-nomines", short: "Nòmines", text: "Preparar dades per a nòmines o comptabilitat", ref: { ilo: "4311-3", onet: "825" }, stillYours: "Entendre l'excepció (una baixa, un endarreriment) que cap plantilla preveu.", competences: ["precisio", "confidencialitat"], keywords: ["nòmin", "nomin", "comptab", "banc", "conciliaci", "iva"] },
  { id: "t-prioritzar", short: "Prioritats", text: "Decidir prioritats quan tot és urgent", ref: {}, stillYours: "Saber què pot esperar i què no: és criteri pur.", competences: ["criteri", "tacit"], flight: "f-correu", keywords: ["urgent", "prioritat", "priorit", "de pressa", "imprevist"] },
];
