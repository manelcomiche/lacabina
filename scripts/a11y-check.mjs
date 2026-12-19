// Accessibility self-audit (WCAG 2.1 A/AA) with axe-core, plus a few checks axe cannot do:
// skip link, keyboard focus visibility, reflow at 320 px, canvas hidden from assistive tech,
// small touch targets. Every route is checked with and without ?demo, with the 3D scenes on
// and off, and with large text.
// Usage: npm run qa:a11y -- [baseUrl] [report.json] [pageFilter]
// Run it against a production build (npm run build && npm start).
// Exit code 1 if axe finds any "critical" or "serious" violation. Automated checks find
// roughly a third of WCAG problems: the screen-reader and keyboard review is still manual.
import { AxeBuilder } from "@axe-core/playwright";
import { writeFileSync } from "node:fs";
import { launchBrowser } from "./lib/browser.mjs";
import { pagePath } from "./lib/pages.mjs";
import { siteAndLang } from "./lib/server.mjs";

// A base URL ending in /en (http://localhost:3000/en) checks the English pages.
const { base, lang } = siteAndLang(process.argv[2]);
const en = lang === "en";
const out = process.argv[3];
const filter = process.argv[4];

const P = (p) => pagePath(p, lang);

// Labels of the keyboard walk, in each language (the texts of the pages' dictionaries).
const L = en
  ? {
      skip: "Skip to content",
      menu: "Menu and preferences",
      search: "waitress",
      noOccupation: /I can't find it/,
      yesterday: "Yesterday I answered customer calls, prepared invoices and wrote the minutes of the meeting.",
      suggest: /Suggest tasks/,
      continueN: /Continue with \d+ tasks?/,
      explain: /Explain it to me/,
      toSkills: /Continue: your skills/,
      toDestination: /Continue: where you want to go/,
      seeRoutes: /See the routes/,
      board: /Possible routes/,
      routeTabs: [/What you bring/, /Flight plan/, /Resources/],
      whereLive: /Where do you live/,
      fly: /^Fly/,
      takeOff: /Take off/,
      finished: /I've finished/,
      save: /Save it to your passport/,
      whatNow: /What would you like to do now/,
      seePassport: /See the passport/,
      passportTabs: ["Profile", "Stamps", "Logbook", "Flight plan"],
      choose: /^Choose: /,
      workshopSend: /Send it to the copilot/,
      feedback: /See the feedback/,
      rewrite: /Rewrite it/,
      instruction1: "Write the minutes for the whole team, in short points. Use only the notes and do not invent agreements.",
      instruction2: "Write the minutes of this meeting for the whole team, in 5 points. Use the dates as they appear and, if nothing was agreed, say so.",
      threeD: "3D scenes",
    }
  : {
      skip: "Salta al contingut",
      menu: "Menú i preferències",
      search: "cambrera",
      noOccupation: /No la trobo/,
      yesterday: "Ahir vaig atendre clients per telèfon, vaig preparar factures i vaig fer l'acta de la reunió.",
      suggest: /Proposa'm tasques/,
      continueN: /Continua amb \d+ tasques?/,
      explain: /Explica-m'ho/,
      toSkills: /Continua: les teves competències/,
      toDestination: /Continua: on vols anar/,
      seeRoutes: /Mira les rutes/,
      board: /Rutes possibles/,
      routeTabs: [/Què portes/, /Pla de vol/, /Recursos/],
      whereLive: /On vius/,
      fly: /^Vola/,
      takeOff: /Enlaira/,
      finished: /He acabat/,
      save: /Desa-ho al passaport/,
      whatNow: /Què vols fer ara/,
      seePassport: /Veure el passaport/,
      passportTabs: ["Perfil", "Segells", "Quadern", "Pla de vol"],
      choose: /^Tria: /,
      workshopSend: /Envia-la al copilot/,
      feedback: /Mira la retroacció/,
      rewrite: /Reescriu-la/,
      instruction1: "Fes l'acta per a tot l'equip, en punts curts. Fes servir només les notes i no inventis acords.",
      instruction2: "Fes l'acta d'aquesta reunió per a tot l'equip, en 5 punts. Fes servir les dates tal com surten i, si no es va acordar res, digues-ho.",
      threeD: "Escenes 3D",
    };

const PAGES = [
  "/",
  "/punt-de-partida",
  "/lectura",
  "/capital",
  "/destinacio",
  "/rutes",
  "/vol",
  "/taller",
  "/passaport",
  "/manual",
  "/professionals",
  "/blog",
  "/blog/que-diu-loit-de-la-feina-administrativa",
  "/recursos",
  "/eines-ia",
  "/transparencia-ia",
  "/avis-legal",
  "/privacitat",
]
  .map(P)
  .filter((p) => !filter || p.includes(filter));

// Preferences are stored with the journey in localStorage ("lacabina.v2").
const MODES = [
  { tag: "3d", prefs: { threeD: true, motion: true, largeText: false }, viewport: { width: 1440, height: 900 } },
  { tag: "no3d-large", prefs: { threeD: false, motion: false, largeText: true }, viewport: { width: 1440, height: 900 } },
  { tag: "mobile-no3d", prefs: { threeD: false, motion: false, largeText: false }, viewport: { width: 390, height: 844 }, mobile: true },
  // General mode (any occupation but 4110): a journey with waiting staff (ISCO 5131), without ?demo.
  {
    tag: "ocupacio-5131",
    noDemo: true,
    viewport: { width: 1440, height: 900 },
    prefs: {
      threeD: true,
      motion: false,
      largeText: false,
      occupation: "5131",
      occupationAsked: true,
      tasks: [
        { id: "5131-4", text: "Prendre nota de les comandes de menjar i beguda i passar-les al personal de cuina o de barra", origin: "ia", ilo: "5131-4", score: 0.405, kept: true },
        { id: "5131-7", text: "Presentar el compte, cobrar i fer funcionar terminals de punt de venda i caixes registradores", origin: "ia", ilo: "5131-7", score: 0.515, kept: true },
        { id: "u1", text: "Calmar una taula que s'ha queixat", origin: "persona", kept: true },
      ],
      escoSkills: [{ id: "75dfe1ee-5935-42ce-b820-697f827825c3", label: "mantenir el servei d'atenció a la clientela", official: false, en: "maintain customer service", knowledge: false }],
      destination: "d4",
      route: "isco-5152",
      routeName: "Majordoms i majordomes del servei domèstic",
      seen: ["capital", "passaport"],
    },
  },
];

// A11Y_BEST=1 adds axe's "best-practice" rules (heading order, landmarks…): useful, not WCAG.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", ...(process.env.A11Y_BEST ? ["best-practice"] : [])];
const browser = await launchBrowser();
const report = [];
const seen = new Map(); // rule id -> { impact, help, helpUrl, wcag, pages:Set, nodes:Set }
let worst = 0;
const RANK = { minor: 1, moderate: 2, serious: 3, critical: 4 };

for (const mode of MODES) {
  const ctx = await browser.newContext({
    viewport: mode.viewport,
    isMobile: !!mode.mobile,
    hasTouch: !!mode.mobile,
    reducedMotion: mode.prefs.motion ? "no-preference" : "reduce",
    locale: "ca-ES",
  });
  await ctx.addInitScript((prefs) => {
    try {
      const k = "lacabina.v2";
      const cur = JSON.parse(localStorage.getItem(k) ?? "{}");
      localStorage.setItem(k, JSON.stringify({ ...cur, ...prefs }));
    } catch {}
  }, mode.prefs);

  for (const p of PAGES) {
    for (const demo of mode.noDemo ? [false] : [false, true]) {
      const url = `${base}${p}${demo ? "?demo" : ""}`;
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(url, { waitUntil: "load", timeout: 120000 });
      await page.waitForTimeout(1800);

      const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      const violations = axe.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        wcag: v.tags.filter((t) => /^wcag\d{3,4}$/.test(t)),
        nodes: v.nodes.map((n) => ({ target: n.target.join(" "), summary: n.failureSummary?.split("\n").slice(0, 3).join(" ") })),
      }));
      for (const v of axe.violations) {
        worst = Math.max(worst, RANK[v.impact] ?? 0);
        const e = seen.get(v.id) ?? { impact: v.impact, help: v.help, helpUrl: v.helpUrl, wcag: v.tags.filter((t) => /^wcag\d{3,4}$/.test(t)), pages: new Set(), nodes: new Set() };
        e.pages.add(`${mode.tag} ${p}${demo ? "?demo" : ""}`);
        v.nodes.forEach((n) => e.nodes.add(n.target.join(" ")));
        seen.set(v.id, e);
      }

      // Checks axe does not cover.
      const extra = await page.evaluate(() => {
        const vis = (el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
        };
        const canvases = [...document.querySelectorAll("canvas")].map((c) => ({
          hidden: !!c.closest("[aria-hidden='true']") || c.getAttribute("aria-hidden") === "true",
        }));
        const interactive = [...document.querySelectorAll("a[href], button, input, select, textarea, [role='button'], [role='tab']")].filter(vis);
        const small = interactive
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width < 24 || r.height < 24)
          .map(({ el, r }) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""} ${Math.round(r.width)}×${Math.round(r.height)}`);
        const first = document.querySelector("a[href], button");
        return {
          lang: document.documentElement.lang,
          title: document.title,
          h1: document.querySelectorAll("h1").length,
          main: document.querySelectorAll("main").length,
          skip: !!document.querySelector("a.skip-link[href^='#']"),
          firstFocusable: first ? (first.textContent ?? "").trim().slice(0, 40) : null,
          canvases,
          small: [...new Set(small)].slice(0, 12),
          hScroll: document.documentElement.scrollWidth - window.innerWidth,
        };
      });

      // Keyboard: tab through the first stops and check each has a visible focus indicator.
      const focus = [];
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press("Tab");
        const f = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
          const r = el.getBoundingClientRect();
          const onScreen = r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
          const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
          return { tag: el.tagName.toLowerCase(), name, ring, onScreen };
        });
        if (f) focus.push(f);
      }
      const noRing = focus.filter((f) => !f.ring || !f.onScreen);

      const entry = { mode: mode.tag, url: url.replace(base, ""), violations, ...extra, focusStops: focus.length, noRing, errors };
      report.push(entry);
      const counts = violations.map((v) => `${v.id}(${v.impact[0]}${v.nodes.length})`).join(" ") || "ok";
      const flags = [
        extra.skip ? "" : "noskip",
        extra.main === 1 ? "" : `main=${extra.main}`,
        extra.h1 === 1 ? "" : `h1=${extra.h1}`,
        extra.canvases.some((c) => !c.hidden) ? "canvas-exposed" : "",
        extra.hScroll > 0 ? `hScroll=${extra.hScroll}` : "",
        noRing.length ? `noRing=${noRing.length}` : "",
        extra.small.length ? `small=${extra.small.length}` : "",
        errors.length ? "ERR" : "",
      ]
        .filter(Boolean)
        .join(" ");
      console.log(`${mode.tag.padEnd(12)} ${entry.url.padEnd(24)} ${counts} ${flags}`);
      await page.close();
    }
  }
  await ctx.close();
}

// Interactive states that only exist after some steps: the whole journey as a new user,
// with the 3D scenes off, running axe after each step (like scripts/flow-test.mjs).
if (!filter) {
  console.log("\nEstats del recorregut (sense 3D):");
  const sctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", permissions: ["clipboard-read", "clipboard-write"] });
  await sctx.addInitScript(() => {
    if (!localStorage.getItem("lacabina.v2")) localStorage.setItem("lacabina.v2", JSON.stringify({ threeD: false, motion: false }));
  });
  const page = await sctx.newPage();
  const state = async (name, fn) => {
    try {
      await fn();
      await page.waitForTimeout(600);
      const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      for (const v of axe.violations) {
        worst = Math.max(worst, RANK[v.impact] ?? 0);
        const e = seen.get(v.id) ?? { impact: v.impact, help: v.help, helpUrl: v.helpUrl, wcag: v.tags.filter((t) => /^wcag\d{3,4}$/.test(t)), pages: new Set(), nodes: new Set() };
        e.pages.add(`estat ${name}`);
        v.nodes.forEach((n) => e.nodes.add(n.target.join(" ")));
        seen.set(v.id, e);
      }
      report.push({ mode: "estat", url: name, violations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(" ")) })) });
      console.log(`  ${name.padEnd(28)} ${axe.violations.map((v) => `${v.id}(${v.impact[0]}${v.nodes.length})`).join(" ") || "ok"}`);
    } catch (e) {
      console.log(`  ${name.padEnd(28)} NO S'HA POGUT COMPROVAR: ${e.message.split("\n")[0]}`);
    }
  };
  // First visit: no dialog in the way, the page starts with the occupation search.
  await state("home-primera-visita", async () => {
    await page.goto(base + P("/"), { waitUntil: "load" });
    await page.evaluate(() => localStorage.clear());
    await page.evaluate(() => localStorage.setItem("lacabina.v2", JSON.stringify({ threeD: false, motion: false })));
    await page.reload({ waitUntil: "load" });
    await page.locator("#ocupacio").waitFor();
    await page.waitForTimeout(1200);
    if (await page.locator("dialog.fb-dialog[open]").count()) throw new Error("el briefing s'obre sol a la primera visita");
  });
  // "Com funciona" (?briefing) is a modal dialog. Focus starts inside it, Tab stays inside it,
  // Escape closes it and focus comes back to the page heading.
  await state("briefing-dialog", async () => {
    await page.goto(base + P("/") + "?briefing", { waitUntil: "load" });
    await page.locator("dialog.fb-dialog[open]").waitFor({ timeout: 5000 });
    for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => !!document.activeElement?.closest("dialog.fb-dialog"));
    if (!inside) throw new Error("el focus surt del diàleg del briefing");
  });
  await state("briefing-escape", async () => {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({
      open: !!document.querySelector("dialog.fb-dialog[open]"),
      seen: localStorage.getItem("lacabina.briefing"),
      focus: document.activeElement?.tagName,
    }));
    if (r.open || r.seen !== "1" || r.focus !== "H1") throw new Error(`Escape: obert=${r.open}, marca=${r.seen}, focus a ${r.focus}`);
  });
  await state("skip-link", async () => {
    await page.goto(base + P("/"), { waitUntil: "load" });
    await page.evaluate(() => localStorage.setItem("lacabina.v2", JSON.stringify({ threeD: false, motion: false })));
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(1200);
    await page.keyboard.press("Tab");
    const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
    await page.keyboard.press("Enter");
    const after = await page.evaluate(() => document.activeElement?.id);
    if (first !== L.skip || after !== "contingut") throw new Error(`primer focus «${first}», després #${after}`);
  });
  await state("menu-preferencies", async () => {
    await page.getByRole("button", { name: L.menu, exact: true }).click();
    await page.locator("#preferencies").waitFor();
  });
  await state("menu-escape", async () => {
    await page.keyboard.press("Escape");
    const ok = await page.evaluate((menuLabel) => !document.querySelector("#preferencies") && document.activeElement?.getAttribute("aria-label") === menuLabel, L.menu);
    if (!ok) throw new Error("Escape no tanca el menú o no torna el focus al botó");
  });
  await state("home-cerca-ocupacio", async () => {
    // "Quina és la teva feina?": results of a search, reachable with the keyboard.
    await page.locator("#ocupacio").focus();
    await page.keyboard.type(L.search);
    await page.getByRole("button", { name: /ISCO 5131/ }).waitFor();
  });
  await state("punt-de-partida-escriu", async () => {
    // This walk continues in the detailed 4110 mode: go on without choosing.
    await page.getByRole("button", { name: L.noOccupation }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL("**" + P("/punt-de-partida"));
    const onH1 = await page.waitForFunction(() => document.activeElement?.tagName === "H1", null, { timeout: 3000 }).then(() => true, () => false);
    // Report it, but keep walking so one failure does not hide the next states.
    if (!onH1) console.log(`  ⚠ després de navegar el focus és a ${await page.evaluate(() => document.activeElement?.tagName)}, no a l'h1`);
    await page.locator("section.commitments").waitFor();
    await page.locator("#ahir").fill(L.yesterday);
    await page.locator(".consent input").check();
  });
  await state("punt-de-partida-etiquetes", async () => {
    await page.getByRole("button", { name: L.suggest }).focus();
    await page.keyboard.press("Enter");
    await page.locator(".ltag").first().waitFor();
    const onH1 = await page.waitForFunction(() => document.activeElement?.tagName === "H1", null, { timeout: 3000 }).then(() => true, () => false);
    if (!onH1) console.log(`  ⚠ en canviar de pas el focus és a ${await page.evaluate(() => document.activeElement?.tagName)}, no a l'h1`);
    await page.locator(".ltag-check").first().click();
  });
  await state("lectura-copilot", async () => {
    await page.locator(".ltag-check").first().click();
    await page.getByRole("button", { name: L.continueN }).click();
    await page.waitForURL("**" + P("/lectura"));
    await page.getByRole("button", { name: L.explain }).first().click();
    await page.locator(".copilot-text").first().waitFor();
    await page.locator("details.ref summary").first().click();
  });
  await state("capital-visats", async () => {
    // Step 3 of the main path, straight from the cabin.
    await page.getByRole("button", { name: L.toSkills }).click();
    await page.waitForURL("**" + P("/capital"));
    await page.locator(".visa").first().click();
  });
  await state("destinacio", async () => {
    await page.getByRole("link", { name: L.toDestination }).click();
    await page.waitForURL("**" + P("/destinacio"));
    await page.locator(".dest .option").nth(1).click();
  });
  for (const [i, tab] of L.routeTabs.entries())
    await state(`rutes-pestanya-${i + 1}`, async () => {
      if (i === 0) {
        await page.getByRole("link", { name: L.seeRoutes }).click();
        await page.waitForURL("**" + P("/rutes"));
        await page.getByRole("group", { name: L.board }).getByRole("button").nth(1).click();
      }
      await page.getByRole("tab", { name: tab }).click();
      // The resources tab with a municipality chosen: the local employment service card.
      if (i === 2) await page.getByRole("combobox", { name: L.whereLive }).selectOption("cornella-de-llobregat");
    });
  await state("rutes-fletxes", async () => {
    await page.getByRole("tab", { name: L.routeTabs[2] }).focus();
    await page.keyboard.press("ArrowLeft");
    const sel = await page.evaluate(() => document.activeElement?.getAttribute("aria-selected"));
    if (sel !== "true") throw new Error("les fletxes no canvien de pestanya");
  });
  await state("vol-document", async () => {
    await page.getByRole("tab", { name: L.routeTabs[1] }).click();
    await page.getByRole("link", { name: L.fly }).first().click();
    await page.waitForURL("**" + P("/vol") + "**");
    await page.getByRole("button", { name: L.takeOff }).click();
    await page.locator(".doc .line").first().waitFor();
    await page.locator(".doc .line").nth(2).click();
  });
  await state("vol-debrief", async () => {
    await page.getByRole("button", { name: L.finished }).click();
  });
  await state("vol-desat", async () => {
    await page.getByRole("button", { name: L.save }).click();
    await page.getByRole("group", { name: L.whatNow }).waitFor();
  });
  for (const tab of L.passportTabs)
    await state(`passaport-${tab.toLowerCase().replace(/ /g, "-")}`, async () => {
      if (tab === L.passportTabs[0]) {
        await page.getByRole("button", { name: L.seePassport }).click();
        await page.waitForURL("**" + P("/passaport") + "**");
      }
      await page.getByRole("tab", { name: new RegExp(tab) }).click();
    });
  // The final flight plan with its steps picked (the chosen view, with "Canvia" and "Treu").
  await state("passaport-pla-triat", async () => {
    const learn = page.locator('[data-step="aprendre"]');
    await learn.getByRole("button", { name: L.choose }).or(learn.locator(".chip")).first().waitFor();
    if (await learn.locator(".chip").count()) await learn.locator(".chip").first().click();
    await learn.getByRole("button", { name: L.choose }).first().click();
    await page.locator('[data-step="practicar"]').getByRole("button", { name: L.choose }).first().click();
    await page.locator('[data-step="parlar"]').getByRole("button", { name: L.choose }).first().click();
  });
  // Taller de pilotatge: write, review, feedback and the comparison after a rewrite.
  await state("taller-escriu", async () => {
    await page.goto(base + P("/taller"), { waitUntil: "load" });
    await page.locator(".cart").first().click();
    await page.locator("#instruccio").fill(L.instruction1);
    if (await page.locator(".consent input").count()) await page.locator(".consent input").check();
  });
  const tallerSend = async () => {
    await page.getByRole("button", { name: L.workshopSend }).click();
    await page.locator(".q-list").waitFor({ timeout: 60000 });
  };
  await state("taller-revisa", async () => {
    await tallerSend();
    for (const g of await page.locator(".q-choices").all()) await g.locator(".pill-toggle").nth(2).click();
  });
  await state("taller-retroaccio", async () => {
    await page.getByRole("button", { name: L.feedback }).click();
  });
  await state("taller-compara", async () => {
    await page.getByRole("button", { name: L.rewrite }).click();
    await page.locator("#instruccio").fill(L.instruction2);
    if (await page.locator(".consent input").count()) await page.locator(".consent input").check();
    await tallerSend();
    for (const g of await page.locator(".q-choices").all()) await g.locator(".pill-toggle").first().click();
    await page.getByRole("button", { name: L.feedback }).click();
  });
  await state("panell-obert-amb-3d", async () => {
    // The panel is always open (December 2026): with the 3D scenes on, turned on from the menu by
    // keyboard, there is still no control that hides it and it stays visible.
    await page.getByRole("button", { name: L.menu, exact: true }).click();
    await page.getByLabel(L.threeD).focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    const ok = await page.evaluate(() => !document.querySelector(".collapse-btn, .panel-tab") && getComputedStyle(document.querySelector(".panel")).visibility !== "hidden");
    if (!ok) throw new Error("amb les escenes 3D el panell s'ha de veure sempre, sense cap botó per amagar-lo");
  });
  await sctx.close();
}

// Reflow (WCAG 1.4.10): 320 CSS px wide, which is also what 1280 px at 400 % zoom gives.
const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => localStorage.setItem("lacabina.v2", JSON.stringify({ threeD: false, largeText: true })));
console.log("\nReflow 320 px, text gran:");
const reflow = [];
for (const p of PAGES) {
  const page = await ctx.newPage();
  await page.goto(`${base}${p}?demo`, { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => {
    // Elements cut off at the right edge (html/body clip overflow, so scrollWidth alone cannot tell).
    // Content inside a horizontally scrollable box is reachable and does not count.
    const scrollsX = (el) => {
      for (let p = el.parentElement; p; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if ((o === "auto" || o === "scroll") && p.scrollWidth > p.clientWidth) return true;
      }
      return false;
    };
    const cut = [...document.querySelectorAll(".panel *")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > innerWidth + 1 && !scrollsX(el);
    });
    const wide = cut.map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} (${Math.round(el.getBoundingClientRect().right)}px)`);
    return { hScroll: document.documentElement.scrollWidth - innerWidth, wide: wide.length, which: [...new Set(wide)].slice(0, 4) };
  });
  reflow.push({ page: p, ...m });
  console.log(`  ${p.padEnd(20)} hScroll=${m.hScroll} elementsPastEdge=${m.wide} ${m.which.join(" ")}`);
  await page.close();
}
await ctx.close();

// Zoom 200 % (WCAG 1.4.4) on 1440×900 and 1366×768 screens = 720×450 and 683×384 CSS px.
// The page never scrolls (the panel body does), so check that the reading area keeps a usable
// height and that the footer buttons stay on screen.
console.log("\nZoom 200 %:");
const zoom = [];
for (const vp of [
  { width: 720, height: 450, prefs: { threeD: false, largeText: true }, tag: "sense 3D, text gran" },
  { width: 683, height: 384, prefs: { threeD: false, largeText: true }, tag: "sense 3D, text gran" },
  { width: 720, height: 450, prefs: { threeD: true, largeText: false }, tag: "amb 3D" },
  { width: 683, height: 384, prefs: { threeD: true, largeText: false }, tag: "amb 3D" },
]) {
  console.log(` ${vp.width}x${vp.height} ${vp.tag}`);
  const zctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  await zctx.addInitScript((prefs) => localStorage.setItem("lacabina.v2", JSON.stringify(prefs)), vp.prefs);
  for (const p of PAGES) {
    const page = await zctx.newPage();
    await page.goto(`${base}${p}?demo`, { waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(1000);
    const m = await page.evaluate(() => {
      const body = document.querySelector(".panel-body");
      const foot = document.querySelector(".panel-foot");
      return {
        bodyH: body ? Math.round(body.clientHeight) : -1,
        footVisible: foot ? foot.getBoundingClientRect().bottom <= innerHeight + 1 : true,
        hScroll: document.documentElement.scrollWidth - innerWidth,
      };
    });
    zoom.push({ viewport: `${vp.width}x${vp.height}`, prefs: vp.tag, page: p, ...m });
    const bad = m.bodyH < 90 || !m.footVisible || m.hScroll > 0;
    console.log(`  ${`${vp.width}x${vp.height}`.padEnd(8)} ${p.padEnd(20)} panelBody=${m.bodyH}px peu=${m.footVisible ? "visible" : "TALLAT"}${bad ? "  ⚠" : ""}`);
    await page.close();
  }
  await zctx.close();
}
await browser.close();

console.log("\nResum per regla axe:");
for (const [id, e] of [...seen].sort((a, b) => (RANK[b[1].impact] ?? 0) - (RANK[a[1].impact] ?? 0))) {
  console.log(`  [${e.impact}] ${id} (${e.wcag.join(",")}) — ${e.help}`);
  console.log(`     ${e.pages.size} vistes; nodes: ${[...e.nodes].slice(0, 5).join(" | ")}`);
}
if (out) {
  const rules = Object.fromEntries([...seen].map(([id, e]) => [id, { ...e, pages: [...e.pages], nodes: [...e.nodes] }]));
  writeFileSync(out, JSON.stringify({ base, date: new Date().toISOString(), rules, views: report, reflow, zoom }, null, 2));
  console.log(`\nInforme: ${out}`);
}
process.exit(worst >= RANK.serious ? 1 : 0);
