// Renders public/og-professionals.png (1200×630), the social card of /professionals, with the
// app's own fonts (served by a running build) and the logo from /brand.
// Usage: npm run gen:og -- [baseUrl]
import { readFileSync } from "node:fs";
import { launchBrowser } from "./lib/browser.mjs";
import { appPath } from "./lib/paths.mjs";
import { baseUrl } from "./lib/server.mjs";

const base = baseUrl(process.argv[2]);
const logo = readFileSync(appPath("scripts", "assets", "lacabina-logo.svg"), "utf8");
const out = appPath("public", "og-professionals.png");

const html = `
<div class="og">
  <div class="bar"></div>
  <div class="logo">${logo}</div>
  <div class="txt">
    <p class="k">Per a professionals · Guia en PDF</p>
    <h1>LaCabina</h1>
    <h2>Una eina per acompanyar converses sobre la IA i la feina.</h2>
    <p class="d">Orientació laboral, serveis d'ocupació municipals i sindicats. Gratuïta, en català i sense registre.</p>
  </div>
  <div class="foot"><span class="rule"></span><span class="url">lacabina.cat/professionals</span></div>
</div>`;

const css = `
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#f6efe1}
.og{position:relative;width:1200px;height:630px;background:#f6efe1;background-image:radial-gradient(#e4d8c2 1px,transparent 1px);background-size:22px 22px;color:#1f2a44;font-family:var(--font-body),sans-serif}
.bar{position:absolute;top:0;left:0;right:0;height:14px;background:#e0662b}
.logo{position:absolute;left:100px;top:178px;width:280px;height:280px}
.logo svg{width:100%;height:100%}
.txt{position:absolute;left:455px;top:140px;right:70px}
.k{margin:0 0 14px;font-family:var(--font-mono),monospace;font-size:21px;letter-spacing:.22em;text-transform:uppercase;color:#e0662b}
h1{margin:0 0 10px;font-family:var(--font-display),serif;font-weight:700;font-size:92px;letter-spacing:-.02em;line-height:1}
h2{margin:0 0 18px;font-family:var(--font-display),serif;font-weight:600;font-size:38px;line-height:1.18}
.d{margin:0;font-size:24px;line-height:1.45;color:#4a5468}
.foot{position:absolute;left:90px;right:90px;bottom:46px;display:flex;align-items:center;gap:40px}
.rule{flex:1;border-top:3px dashed #d8c9ac}
.url{font-family:var(--font-mono),monospace;font-size:24px}
`;

const browser = await launchBrowser({ webgl: false });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(base + "/manual?demo", { waitUntil: "load" });
await page.evaluate(
  ({ html, css }) => {
    // Keep <head> (the @font-face rules) and the font classes on <body>; replace the rest.
    document.body.innerHTML = html;
    const s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  },
  { html, css },
);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
await page.screenshot({ path: out });
await browser.close();
console.log("✓", out);
