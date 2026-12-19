// Layout of the passport pages: A4 geometry, the brand colours, and a Page that sets inks and
// fonts and flows blocks down the page (a new page, with the small header, when the next block
// does not fit).

import type { jsPDF as JsPDF } from "jspdf";

export type RGB = [number, number, number];
export const C: Record<string, RGB> = {
  ink: [31, 42, 68],
  soft: [74, 84, 104],
  orange: [224, 102, 43],
  teal: [46, 125, 116],
  tealSoft: [211, 232, 226],
  mustard: [217, 164, 60],
  paper: [246, 239, 225],
  paper2: [239, 228, 207],
  line: [216, 201, 172],
  white: [255, 255, 255],
};
export const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** A4 in millimetres, and the side margin. */
export const W = 210;
export const H = 297;
export const M = 16;

export type Page = ReturnType<typeof createPage>;

/**
 * The drawing state of a document: `y` is where the next block goes. `newPage` draws the header
 * of a continuation page and returns where its content starts.
 */
export function createPage(doc: JsPDF, newPage: () => number) {
  const page = {
    doc,
    y: 0,
    fill: (c: RGB) => doc.setFillColor(c[0], c[1], c[2]),
    stroke: (c: RGB) => doc.setDrawColor(c[0], c[1], c[2]),
    color: (c: RGB) => doc.setTextColor(c[0], c[1], c[2]),
    font: (f: "times" | "helvetica" | "courier", style: "normal" | "bold" | "italic", size: number) => {
      doc.setFont(f, style);
      doc.setFontSize(size);
    },

    /** Starts a new page if a block `h` mm high does not fit above the footer. */
    room: (h: number) => {
      if (page.y + h > H - 22) {
        doc.addPage();
        page.y = newPage();
      }
    },

    section: (title: string) => {
      page.room(16);
      page.font("courier", "bold", 8);
      page.color(C.orange);
      doc.text(title.toUpperCase(), M, page.y);
      page.stroke(C.line);
      doc.setLineWidth(0.3);
      doc.line(M + doc.getTextWidth(title.toUpperCase()) + 3, page.y - 1, W - M, page.y - 1);
      page.y += 6;
    },

    para: (text: string, size = 10, c: RGB = C.ink, style: "normal" | "italic" | "bold" = "normal") => {
      page.font("helvetica", style, size);
      page.color(c);
      const lines = doc.splitTextToSize(text, W - 2 * M) as string[];
      for (const l of lines) {
        page.room(size * 0.5);
        doc.text(l, M, page.y);
        page.y += size * 0.45;
      }
      page.y += 2;
    },

    bullets: (items: string[], size = 9.5) => {
      page.font("helvetica", "normal", size);
      page.color(C.ink);
      for (const it of items) {
        const lines = doc.splitTextToSize(it, W - 2 * M - 6) as string[];
        page.room(lines.length * size * 0.45 + 1);
        page.fill(C.orange);
        doc.circle(M + 1.2, page.y - 1.2, 0.8, "F");
        lines.forEach((l, i) => doc.text(l, M + 5, page.y + i * size * 0.45));
        page.y += lines.length * size * 0.45 + 1.4;
      }
      page.y += 2;
    },
  };
  return page;
}
