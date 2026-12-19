// Builds the "passaport professional" as a branded A4 PDF in the browser.
// Nothing is uploaded: jsPDF draws it locally and the browser downloads it.
//
// AI Act art. 50(2): the texts drafted with the copilot carry a visible "*" and
// the file says so in machine-readable form too (./metadata.ts).
//
// `lang: "en"` gives the same document in English (labels, headings, footers, file name and
// metadata wording); the Catalan PDF is unchanged.

import type { jsPDF as JsPDF } from "jspdf";
import { shortDate } from "../dates";
import { slugify } from "../text";
import { drawFooters, drawHeader } from "./frame";
import { createPage } from "./layout";
import { passportInfo, passportXmp } from "./metadata";
import { drawCompetences, drawIdentity, drawLogbook, drawMissions, drawPlan, drawStamps } from "./sections";
import { TEXT } from "./texts";
import type { PassportData } from "./types";

export { aiParts } from "./metadata";
export { aiActRef } from "./texts";
export type { PassportData } from "./types";

/** "Marta Puig" -> "-marta-puig", for download file names. */
export const fileSlug = (name: string) => (name ? `-${slugify(name)}` : "");

export async function downloadPassportPdf(d: PassportData) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const t = TEXT[d.lang];
  const today = shortDate();
  const page = createPage(doc, () => drawHeader(page, t, today, true));

  // ---------- page 1: identity ----------
  page.y = drawHeader(page, t, today, false);
  drawIdentity(page, d, t);
  if (d.plan?.length) drawPlan(page, d.plan, t);
  if (d.about) {
    page.section(t.about);
    page.para(d.about + (d.aiDrafted ? " *" : ""), 10.5);
  }
  if (d.competences.length) drawCompetences(page, d, t);
  if (d.tasks.length) {
    page.section(t.tasks);
    page.bullets(d.tasks);
  }
  if (d.cv.length) {
    page.section(t.cv);
    page.bullets(d.cv.map((c) => c + (d.aiDrafted ? " *" : "")));
  }

  // ---------- practice ----------
  if (d.log.length) drawLogbook(page, d.log, t);
  drawStamps(page, d.stamps, t);
  if (d.route) drawMissions(page, d, d.route, t);

  drawFooters(page, t, d);
  const info = passportInfo(d, t);
  doc.setProperties(info);
  doc.addMetadata(passportXmp(d, t, new Date(), info.title, info.keywords), true);
  doc.save(t.file(fileSlug(d.name)));
  return doc as JsPDF;
}
