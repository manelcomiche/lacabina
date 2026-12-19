// Vector drawings of the header: the LaCabina logo, a light aircraft and its dashed route.

import { C, type Page, type RGB } from "./layout";

/**
 * Same drawing as brand/lacabina-logo.svg (200-unit grid, centre 100,100), plus a cream
 * outline ring so the navy bezel stays visible on the navy header. r = outline radius in mm.
 */
export function drawLogo({ doc, fill, stroke }: Page, cx: number, cy: number, r: number) {
  const s = r / 94;
  const X = (u: number) => cx + (u - 100) * s;
  const Y = (v: number) => cy + (v - 100) * s;
  const mirror = (pts: number[][]) => pts.map(([x, y]) => [200 - x, y]);
  const poly = (pts: number[][], closed: boolean) => {
    doc.moveTo(X(pts[0][0]), Y(pts[0][1]));
    for (const [x, y] of pts.slice(1)) doc.lineTo(X(x), Y(y));
    if (closed) doc.close();
  };
  const dot = (x: number, y: number, rad: number, style: string) => doc.circle(X(x), Y(y), rad * s, style);
  const clipCircle = (rad: number) => {
    doc.saveGraphicsState();
    doc.circle(cx, cy, rad * s, null);
    doc.clip();
    doc.discardPath();
  };
  const plane = (style: "F" | "FD") => {
    doc.moveTo(X(100), Y(54));
    doc.curveTo(X(101.4), Y(54), X(102.3), Y(55.6), X(102.6), Y(58.4));
    doc.lineTo(X(105), Y(92));
    doc.lineTo(X(95), Y(92));
    doc.lineTo(X(97.4), Y(58.4));
    doc.curveTo(X(97.7), Y(55.6), X(98.6), Y(54), X(100), Y(54));
    doc.close();
    if (style === "F") doc.fill();
    else doc.fillStroke();
    doc.roundedRect(X(84), Y(83), 32 * s, 3.6 * s, 1.8 * s, 1.8 * s, style);
    poly([[0, 102.5], [90, 98.5], [110, 98.5], [200, 102.5], [200, 105.5], [0, 105.5]], true);
    if (style === "F") doc.fill();
    else doc.fillStroke();
    dot(44, 108.5, 4.5, style);
    dot(65, 109, 5, style);
    dot(135, 109, 5, style);
    dot(156, 108.5, 4.5, style);
    dot(100, 103, 15, style);
  };

  fill(C.paper);
  doc.circle(cx, cy, r, "F");

  clipCircle(84);
  fill(C.orange);
  poly([[0, 100], [200, 64], [200, 105.5], [0, 105.5]], true);
  doc.fill();
  fill(C.ink);
  doc.rect(X(0), Y(108.5), 200 * s, 92 * s, "F");
  fill(C.paper);
  doc.rect(X(0), Y(105.5), 200 * s, 3 * s, "F");

  // Runway drawn as a circuit board
  doc.setLineCap("round");
  doc.setLineJoin("round");
  stroke(C.mustard);
  fill(C.mustard);
  doc.setLineWidth(2.4 * s);
  const traces = [[[93, 122], [74, 179]], [[90.3, 130], [32, 130]], [[85.3, 145], [62, 145], [54, 153], [48, 153]], [[80.3, 160], [62, 160]]];
  for (const t of [...traces, ...traces.map(mirror)]) {
    poly(t, false);
    doc.stroke();
  }
  for (const [x, y] of [[32, 130], [48, 153], [62, 160]]) {
    dot(x, y, 3.2, "F");
    dot(200 - x, y, 3.2, "F");
  }
  stroke(C.paper);
  doc.setLineWidth(2.6 * s);
  for (const [a, b] of [[125, 129], [135, 141], [148, 157], [165, 179]]) doc.line(X(100), Y(a), X(100), Y(b));

  // Plane: cream outline, then navy body
  fill(C.paper);
  stroke(C.paper);
  doc.setLineWidth(6 * s);
  plane("FD");
  fill(C.ink);
  plane("F");
  fill(C.paper);
  doc.moveTo(X(89.5), Y(100.5));
  doc.curveTo(X(96.5), Y(95.17), X(103.5), Y(95.17), X(110.5), Y(100.5));
  doc.lineTo(X(108.7), Y(104.1));
  doc.curveTo(X(102.9), Y(100.03), X(97.1), Y(100.03), X(91.3), Y(104.1));
  doc.close();
  doc.fill();
  dot(44, 108.5, 1.6, "F");
  dot(65, 109, 1.8, "F");
  dot(135, 109, 1.8, "F");
  dot(156, 108.5, 1.6, "F");
  doc.restoreGraphicsState();

  // Attitude ticks and bezel, broken by the horizon line
  doc.setLineCap("round");
  stroke(C.ink);
  doc.setLineWidth(5 * s);
  for (const [x1, y1, x2, y2] of [[100, 26, 100, 41], [132, 44.6, 137.5, 35.1], [68, 44.6, 62.5, 35.1], [155.4, 68, 164.9, 62.5], [44.6, 68, 35.1, 62.5]])
    doc.line(X(x1), Y(y1), X(x2), Y(y2));
  doc.setLineWidth(9 * s);
  doc.circle(cx, cy, 86 * s, "S");
  clipCircle(90.5);
  fill(C.paper);
  doc.rect(X(0), Y(105.5), 24 * s, 3 * s, "F");
  doc.rect(X(176), Y(105.5), 24 * s, 3 * s, "F");
  doc.restoreGraphicsState();
  doc.setLineCap("butt");
  doc.setLineJoin("miter");
}

/** Top view of a high-wing light aircraft (like the 3D model), nose to the right. */
export function drawPlane({ doc, fill, stroke }: Page, x: number, cy: number, s: number, c: RGB) {
  fill(c);
  // fuselage: tapering tail boom + rounded cabin
  doc.triangle(x + 1 * s, cy - 0.8 * s, x + 1 * s, cy + 0.8 * s, x + 12 * s, cy - 1.7 * s, "F");
  doc.triangle(x + 1 * s, cy + 0.8 * s, x + 12 * s, cy + 1.7 * s, x + 12 * s, cy - 1.7 * s, "F");
  doc.roundedRect(x + 10 * s, cy - 1.8 * s, 10 * s, 3.6 * s, 1.8 * s, 1.8 * s, "F");
  // straight wing with rounded tips
  doc.roundedRect(x + 11.5 * s, cy - 13 * s, 3.4 * s, 26 * s, 1.2 * s, 1.2 * s, "F");
  // horizontal stabiliser
  doc.roundedRect(x + 0.6 * s, cy - 4.8 * s, 2.4 * s, 9.6 * s, 0.9 * s, 0.9 * s, "F");
  // spinner + spinning propeller
  doc.circle(x + 20.6 * s, cy, 1 * s, "F");
  doc.setLineWidth(0.5 * s);
  stroke(c);
  doc.line(x + 21.7 * s, cy - 4.2 * s, x + 21.7 * s, cy + 4.2 * s);
}

/** A dashed horizontal route from x0 to x1. */
export function drawRoute({ doc, stroke }: Page, x0: number, x1: number, cy: number, c: RGB) {
  stroke(c);
  doc.setLineWidth(0.5);
  doc.setLineDashPattern([1.2, 1.6], 0);
  doc.line(x0, cy, x1, cy);
  doc.setLineDashPattern([], 0);
}
