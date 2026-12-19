// Design review captures: the public pages and the six steps of the main path, as a new visitor and with ?demo,
// on a laptop and a phone. Compressed JPEGs, for before/after comparisons of the design (the project keeps
// them in fase3/informes/disseny). Without [outDir] they go to lc-design-shots in the system's temp folder.
// Usage: npm run gen:design-shots -- [baseUrl] [outDir] [prefix]
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { launchBrowser } from "./lib/browser.mjs";
import { tmpPath } from "./lib/paths.mjs";
import { baseUrl } from "./lib/server.mjs";

const base = baseUrl(process.argv[2]);
const out = process.argv[3] ? resolve(process.argv[3]) : tmpPath("lc-design-shots");
const prefix = process.argv[4] ?? "";
mkdirSync(out, { recursive: true });

const PAGES = [
  ["home-nou", "/"],
  ["home-demo", "/?demo"],
  ["briefing", "/?briefing"],
  ["facturacio", "/punt-de-partida?demo"],
  ["cabina", "/lectura?demo"],
  ["competencies", "/capital?demo"],
  ["destinacio", "/destinacio?demo"],
  ["rutes", "/rutes?demo"],
  ["simulador", "/vol?demo"],
  ["passaport", "/passaport?demo"],
  ["manual", "/manual"],
  ["professionals", "/professionals"],
];
const VIEWPORTS = [
  { tag: "1440", width: 1440, height: 900 },
  { tag: "390", width: 390, height: 844, mobile: true },
];

const browser = await launchBrowser();
for (const vp of VIEWPORTS) {
  for (const [name, path] of PAGES) {
    // A fresh context per page: each capture is a first visit.
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const res = await page.goto(base + path, { waitUntil: "load", timeout: 120000 });
    if (!res || res.status() >= 400) {
      console.log(`${vp.tag}-${name}: ${res?.status()} (skipped)`);
      await ctx.close();
      continue;
    }
    await page.waitForTimeout(3500);
    const file = `${out}/${prefix}${vp.tag}-${name}.jpg`;
    await page.screenshot({ path: file, type: "jpeg", quality: 62 });
    console.log("✓", file);
    await ctx.close();
  }
}
await browser.close();
