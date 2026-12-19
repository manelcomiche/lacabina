// The frame of every page: the header (big on the first page, small on the next ones) and the
// footer (a machine-readable-zone line as in a real passport, the privacy and AI note, and the
// page number).

import { drawLogo, drawPlane, drawRoute } from "./drawings";
import { C, H, M, W, type Page } from "./layout";
import type { PassportText } from "./texts";
import type { PassportData } from "./types";

/** Draws the header and returns where the page's content starts. */
export function drawHeader(page: Page, t: PassportText, today: string, small: boolean): number {
  const { doc, fill, color, font } = page;
  const h = small ? 18 : 54;
  fill(C.ink);
  doc.rect(0, 0, W, h, "F");
  fill(C.orange);
  doc.rect(0, h, W, 1.6, "F");
  if (small) {
    drawLogo(page, M + 4, 9, 4.5);
    font("times", "bold", 13);
    color(C.paper);
    doc.text("LaCabina", M + 11, 10.5);
    font("courier", "normal", 7);
    doc.text(t.headerSmall, W - M, 10.5, { align: "right" });
    return h + 10;
  }
  drawLogo(page, M + 9, 20, 9);
  font("times", "bold", 26);
  color(C.paper);
  doc.text("LaCabina", M + 23, 23);
  font("courier", "normal", 8);
  doc.setTextColor(242, 178, 122);
  doc.text(t.headerBig, M + 23, 30);
  drawRoute(page, W - M - 72, W - M - 34, 22, [120, 132, 160]);
  drawPlane(page, W - M - 32, 22, 1.15, C.orange);
  font("helvetica", "normal", 8);
  doc.setTextColor(200, 205, 218);
  doc.text(t.motto, M + 23, 44);
  doc.text(t.issued(today), W - M, 44, { align: "right" });
  return h + 12;
}

/** Draws the footer on every page, once the document is complete. */
export function drawFooters({ doc, fill, color, font }: Page, t: PassportText, d: PassportData) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    fill(C.paper2);
    doc.rect(0, H - 16, W, 16, "F");
    font("courier", "normal", 7.5);
    color(C.soft);
    const mrz = `P<LCB<${(d.name || t.mrzName)
      .toUpperCase()
      .normalize("NFD")
      .replace(/[^A-Z ]/g, "")
      .trim()
      .replace(/\s+/g, "<")}<<${d.licence.code}<${String(d.minutes).padStart(4, "0")}MIN<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`;
    doc.text(mrz.slice(0, 64), M, H - 9.5);
    font("helvetica", "normal", 6.5);
    doc.text(t.footer, M, H - 5, { maxWidth: W - 2 * M - 16 });
    doc.text(`${i}/${pages}`, W - M, H - 9.5, { align: "right" });
  }
}
