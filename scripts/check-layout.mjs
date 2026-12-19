// Layout QA: screenshots every page in demo mode at several viewports and reports the page-level
// scroll and the horizontal scroll (both must be 0: only the panel body scrolls), the panel-body
// overflow (px to scroll inside the panel) and page errors.
// Usage: npm run qa:layout -- [baseUrl] [outDir] [pageFilter]
// A base URL ending in /en (http://localhost:3000/en) checks the English pages. Screenshots go to
// [outDir], by default lc-layout(-en) in the system's temporary folder. Exits with 1 if a page
// scrolls, scrolls sideways or throws an error.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { launchBrowser } from "./lib/browser.mjs";
import { pagePath } from "./lib/pages.mjs";
import { tmpPath } from "./lib/paths.mjs";
import { siteAndLang } from "./lib/server.mjs";

const { base, lang } = siteAndLang(process.argv[2]);
const out = resolve(process.argv[3] ?? tmpPath(`lc-layout${lang === "en" ? "-en" : ""}`));
const filter = process.argv[4];
mkdirSync(out, { recursive: true });

const PAGES = ["/", "/punt-de-partida", "/lectura", "/capital", "/destinacio", "/rutes", "/vol", "/taller", "/passaport", "/manual", "/recursos", "/eines-ia", "/professionals", "/blog", "/blog/que-diu-loit-de-la-feina-administrativa"];
const pages = PAGES.map((p) => pagePath(p, lang)).filter((p) => !filter || p.includes(filter));
const VIEWPORTS = [
  { tag: "1920", width: 1920, height: 1080 },
  { tag: "1440", width: 1440, height: 900 },
  { tag: "1366", width: 1366, height: 768 },
  { tag: "ipad", width: 820, height: 1180, mobile: true },
  { tag: "land", width: 1024, height: 768, mobile: true },
  { tag: "390", width: 390, height: 844, mobile: true },
  { tag: "360", width: 360, height: 740, mobile: true },
];

const failed = [];
const browser = await launchBrowser();
for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, deviceScaleFactor: 1 });
  for (const p of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}${p}?demo`, { waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(2500);
    const m = await page.evaluate(() => {
      const b = document.querySelector(".panel-body");
      const panel = document.querySelector(".panel");
      return {
        pageScroll: document.documentElement.scrollHeight - window.innerHeight,
        bodyOverflow: b ? b.scrollHeight - b.clientHeight : -1,
        panelH: panel ? Math.round(panel.getBoundingClientRect().height) : 0,
        hScroll: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    const name = `${vp.tag}${p === "/" ? "-home" : p.replace(/\//g, "-")}`;
    await page.screenshot({ path: `${out}/${name}.png` });
    console.log(`${name.padEnd(28)} pageScroll=${m.pageScroll} hScroll=${m.hScroll} bodyOverflow=${m.bodyOverflow} panelH=${m.panelH}${errors.length ? " ERR " + errors[0] : ""}`);
    if (m.pageScroll > 0 || m.hScroll > 0 || errors.length) failed.push(name);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(failed.length ? `\n${failed.length} page view(s) with page scroll, horizontal scroll or errors: ${failed.join(", ")}` : `\nScreenshots: ${out}`);
process.exit(failed.length ? 1 : 0);
