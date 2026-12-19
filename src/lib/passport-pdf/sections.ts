// The sections of the passport, in the order they are drawn. Each one starts at `page.y` and
// leaves it below what it drew. The texts drafted with the copilot carry a visible "*".

import { C, hex, M, W, type Page } from "./layout";
import type { PassportText } from "./texts";
import type { PassportData } from "./types";

const hm = (m: number) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;

/** Name, headline, occupation and the three stat tiles (licence, practice time, stamps). */
export function drawIdentity(page: Page, d: PassportData, t: PassportText) {
  const { doc, fill, stroke, color, font } = page;
  font("times", "bold", 22);
  color(C.ink);
  doc.text(d.name || t.noName, M, page.y + 2);
  page.y += 9;
  if (d.headline) {
    font("helvetica", "normal", 11);
    color(C.soft);
    const hl = doc.splitTextToSize(d.headline + (d.aiDrafted ? " *" : ""), W - 2 * M) as string[];
    doc.text(hl, M, page.y);
    page.y += hl.length * 5 + 3;
  }

  if (d.occupation) {
    font("helvetica", "normal", 9.5);
    color(C.ink);
    const occ = doc.splitTextToSize(t.occupation(d.occupation.title, d.occupation.isco), W - 2 * M) as string[];
    doc.text(occ, M, page.y);
    page.y += occ.length * 4.5 + 3;
  }

  const tiles: [string, string][] = [
    [t.licence, d.licence.name],
    [t.hours, hm(d.minutes)],
    [t.stamps, t.stampCount(d.stamps.filter((s) => s.earned).length, d.stamps.length)],
  ];
  const tw = (W - 2 * M - 8) / 3;
  tiles.forEach(([k, v], i) => {
    const x = M + i * (tw + 4);
    fill(C.paper);
    stroke(C.line);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, page.y, tw, 17, 2.5, 2.5, "FD");
    font("courier", "normal", 7);
    color(C.orange);
    doc.text(k.toUpperCase(), x + 4, page.y + 6);
    font("times", "bold", 12.5);
    color(C.ink);
    doc.text(v, x + 4, page.y + 13);
  });
  page.y += 25;
}

/** The final flight plan: the steps for the week after, first thing on the page. */
export function drawPlan(page: Page, plan: NonNullable<PassportData["plan"]>, t: PassportText) {
  const { doc, fill, color, font } = page;
  page.section(t.plan);
  const x = M + 9;
  const w = W - M - x;
  plan.forEach((s, i) => {
    font("helvetica", "bold", 10);
    const title = doc.splitTextToSize(s.title, w) as string[];
    font("helvetica", "normal", 8.5);
    const detail = doc.splitTextToSize(s.detail, w) as string[];
    font("courier", "normal", 7.5);
    const url = doc.splitTextToSize(s.url, w) as string[];
    page.room(4.5 + title.length * 4.6 + detail.length * 3.8 + url.length * 3.4 + 3);
    fill(C.teal);
    doc.circle(M + 3, page.y - 1.1, 3, "F");
    font("helvetica", "bold", 8.5);
    color(C.white);
    doc.text(String(i + 1), M + 3, page.y + 0.1, { align: "center" });
    font("courier", "bold", 7.5);
    color(C.orange);
    doc.text(s.label.toUpperCase(), x, page.y);
    page.y += 4.6;
    font("helvetica", "bold", 10);
    color(C.ink);
    for (const l of title) {
      doc.text(l, x, page.y);
      page.y += 4.6;
    }
    font("helvetica", "normal", 8.5);
    color(C.soft);
    for (const l of detail) {
      doc.text(l, x, page.y - 0.6);
      page.y += 3.8;
    }
    font("courier", "normal", 7.5);
    color(C.teal);
    for (const l of url) {
      doc.textWithLink(l, x, page.y - 0.6, { url: s.url });
      page.y += 3.4;
    }
    page.y += 3;
  });
  page.para(t.planNote, 8, C.soft, "italic");
  page.y += 2;
}

/** Confirmed competences as chips, then the ESCO references of those that have one. */
export function drawCompetences(page: Page, d: PassportData, t: PassportText) {
  const { doc, fill, stroke, color, font } = page;
  page.section(t.competences);
  font("helvetica", "bold", 9);
  let x = M;
  page.room(9);
  for (const c of d.competences) {
    const w = doc.getTextWidth(c) + 10;
    if (x + w > W - M) {
      x = M;
      page.y += 9;
      page.room(9);
    }
    fill(C.tealSoft);
    stroke(C.teal);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, page.y - 5, w, 7.5, 3.7, 3.7, "FD");
    fill(C.teal);
    doc.circle(x + 3.6, page.y - 1.25, 1.6, "F");
    color(C.teal);
    doc.text(c, x + 6.8, page.y);
    x += w + 3;
  }
  page.y += 10;
  if (d.escoRefs?.length) {
    font("courier", "normal", 7);
    color(C.soft);
    page.room(5);
    doc.text(t.escoRefs, M, page.y);
    page.y += 4;
    for (const r of d.escoRefs) {
      const lines = doc.splitTextToSize(`${r.name}: ${r.uri}`, W - 2 * M) as string[];
      page.room(lines.length * 3.4);
      doc.text(lines, M, page.y);
      page.y += lines.length * 3.4;
    }
    page.y += 4;
  }
}

/** The logbook: date, activity and minutes of every practice. */
export function drawLogbook(page: Page, log: PassportData["log"], t: PassportText) {
  const { doc, stroke, color, font } = page;
  page.section(t.logbook);
  font("courier", "bold", 7.5);
  color(C.soft);
  page.room(8);
  doc.text(t.date, M, page.y);
  doc.text(t.activity, M + 30, page.y);
  doc.text(t.duration, W - M, page.y, { align: "right" });
  page.y += 2;
  stroke(C.ink);
  doc.setLineWidth(0.4);
  doc.line(M, page.y, W - M, page.y);
  page.y += 5;
  font("helvetica", "normal", 9.5);
  for (const l of log) {
    page.room(7);
    color(C.ink);
    doc.text(l.date, M, page.y);
    doc.text(l.title, M + 30, page.y);
    doc.text(`${l.min} min`, W - M, page.y, { align: "right" });
    stroke(C.line);
    doc.setLineWidth(0.2);
    doc.line(M, page.y + 2.2, W - M, page.y + 2.2);
    page.y += 7;
  }
  page.y += 3;
}

/** The stamps, five per row: earned ones in their colour, the rest dashed and faded. */
export function drawStamps(page: Page, stamps: PassportData["stamps"], t: PassportText) {
  const { doc, stroke, color, font } = page;
  page.section(t.stamps);
  const cols = 5;
  const cw = (W - 2 * M) / cols;
  const r = 12;
  stamps.forEach((s, i) => {
    if (i % cols === 0) page.room(2 * r + 8);
    const cx = M + cw * (i % cols) + cw / 2;
    const cy = page.y + r;
    const c = s.earned ? hex(s.color) : C.line;
    stroke(c);
    doc.setLineWidth(s.earned ? 0.8 : 0.4);
    if (!s.earned) doc.setLineDashPattern([1, 1], 0);
    doc.circle(cx, cy, r, "S");
    if (s.earned) {
      doc.setLineWidth(0.3);
      doc.circle(cx, cy, r - 1.6, "S");
    }
    doc.setLineDashPattern([], 0);
    color(s.earned ? c : [185, 170, 139]);
    font("courier", "normal", 4.8);
    const place = doc.splitTextToSize(s.place.toUpperCase(), 2 * r - 6) as string[];
    doc.text(place.slice(0, 2), cx, cy - 6.2 - (place.length > 1 ? 1.6 : 0), { align: "center" });
    // Break only between words; shrink the font for long single words.
    const words = s.label.toUpperCase().split(" ");
    let size = 6.4;
    font("helvetica", "bold", size);
    while (size > 4.6 && words.some((w) => doc.getTextWidth(w) > 2 * r - 5)) font("helvetica", "bold", (size -= 0.3));
    const lbl = doc.splitTextToSize(s.label.toUpperCase(), 2 * r - 5) as string[];
    doc.text(lbl, cx, cy + 0.8 - (lbl.length - 1) * 1.3, { align: "center" });
    if (i % cols === cols - 1 || i === stamps.length - 1) page.y += 2 * r + 5;
  });
  page.y += 3;
}

/** The missions of the chosen route, ticked when done. */
export function drawMissions(page: Page, d: PassportData, route: NonNullable<PassportData["route"]>, t: PassportText) {
  const { doc, fill, stroke, color, font } = page;
  page.section(t.missions);
  page.para(t.routeLine(route.name, route.gate, d.destination), 10, C.ink, "bold");
  font("helvetica", "normal", 9.5);
  for (const m of route.missions) {
    page.room(7);
    stroke(m.done ? C.teal : C.line);
    fill(m.done ? C.teal : C.white);
    doc.setLineWidth(0.4);
    doc.circle(M + 2, page.y - 1.3, 2, "FD");
    color(m.done ? C.soft : C.ink);
    doc.text(m.text, M + 7, page.y);
    page.y += 6.5;
  }
}
