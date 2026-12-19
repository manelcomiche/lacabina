// End-to-end walk through the whole journey as a new user (no demo data): the six steps of the
// main path (home → your job → cabin → competences → destination and the routes map → one flight →
// passport and landing), then a route mission and the optional workshop.
// Usage: npm run qa:flow -- [baseUrl] [width] [height] [isco] [lang]
// Without [isco] the person skips the occupation question (detailed ISCO 4110 mode). With a
// four-digit ISCO-08 code (e.g. 5131) it is searched and chosen at check-in, and the journey
// runs in that occupation's mode (4110 chooses the pilot occupation explicitly).
// [lang] "en" walks the English pages (/en/...) with the English labels; Catalan by default
// (pass "-" as [isco] to skip the occupation in English: `… 1440 900 - en`).
// Screenshots of every step go to the system's temporary folder (lc-flow-*.png). Exits with 1
// if the walk found errors.
import { readFileSync } from "node:fs";
import { launchBrowser } from "./lib/browser.mjs";
import { pagePath } from "./lib/pages.mjs";
import { tmpPath } from "./lib/paths.mjs";
import { baseUrl } from "./lib/server.mjs";

const base = baseUrl(process.argv[2]);
const width = +(process.argv[3] ?? 1440);
const height = +(process.argv[4] ?? 900);
const isco = process.argv[5] && /^\d{4}$/.test(process.argv[5]) ? process.argv[5] : null;
const lang = process.argv[6] === "en" ? "en" : "ca";
const shots = tmpPath(`lc-flow-${lang === "en" ? "en-" : ""}${width}${isco ? `-${isco}` : ""}`);

// Each page's URL in the language of the walk.
const P = (path) => pagePath(path, lang);

// What the person writes at check-in, by occupation (made up, no names).
const YESTERDAY = {
  ca: {
    4110: "Ahir vaig atendre clients per telèfon, vaig preparar factures i vaig fer l'acta de la reunió amb la Laia.",
    5131: "Ahir vaig parar les taules, vaig prendre nota de les comandes de menjar i beguda, vaig servir els plats i a la nit vaig cobrar els comptes.",
    2221: "Ahir vaig fer el torn de matí: vaig administrar la medicació als pacients, vaig registrar les cures i vaig parlar amb les famílies.",
    8332: "Ahir vaig conduir el camió fins al magatzem, vaig revisar la càrrega abans de sortir i vaig omplir el registre de les hores de conducció.",
    2512: "Ahir vaig escriure codi per a una funcionalitat nova, vaig provar el programa per trobar errors i vaig parlar amb el client per entendre què necessitava.",
    other: "Ahir vaig fer les tasques habituals de la meva feina i vaig resoldre un imprevist amb una persona de l'equip.",
  },
  en: {
    4110: "Yesterday I answered customer calls, prepared invoices and wrote the minutes of the meeting with Laia.",
    5131: "Yesterday I set the tables, took food and drink orders, served the dishes and in the evening I took payment for the bills.",
    2221: "Yesterday I did the morning shift: I gave patients their medication, recorded the care I provided and talked to the families.",
    8332: "Yesterday I drove the lorry to the warehouse, checked the load before leaving and filled in the log of my driving hours.",
    2512: "Yesterday I wrote code for a new feature, tested the program to find bugs and talked to the client to understand what they needed.",
    other: "Yesterday I did the usual tasks of my job and sorted out an unexpected problem with someone on the team.",
  },
}[lang];
const yesterday = YESTERDAY[isco ?? 4110] ?? YESTERDAY.other;

// The labels the walk clicks, in each language (the texts of the pages' dictionaries).
const L = {
  ca: {
    flag: /^Això no em quadra/,
    flagQuestion: "Què no et quadra?",
    flagThanks: "Gràcies: ens ajuda a revisar les dades. No hem guardat res teu.",
    flagDone: "Ja ho has assenyalat. Gràcies.",
    noOccupation: /No la trobo/,
    found: "Ocupacions trobades",
    thermoBefore: "Em preocupa una mica",
    commitments: "Abans de parlar amb el copilot",
    ideas: "Idees per començar",
    ideaLine: /^Vaig /,
    suggest: /Proposa'm tasques/,
    continueN: /Continua amb \d+ tasques?/,
    explain: /Explica-m'ho/,
    toSkills: /Continua: les teves competències/,
    toDestination: /Continua: on vols anar/,
    seeRoutes: /Mira les rutes/,
    board: /Rutes possibles/,
    seeThem: /Mira'ls/,
    resources: /Recursos/,
    whereLive: /On vius/,
    dated: "Cursos amb data",
    datedFailed: /Ara no podem carregar els cursos amb data/,
    practise: /Continua: practica-ho/,
    takeOff: /Enlaira/,
    finished: /He acabat/,
    timeSpent: /Quant temps hi has dedicat/,
    save: /Desa-ho al passaport/,
    whatNow: /Què vols fer ara/,
    seePassport: /Veure el passaport/,
    another: /Fes una altra tasca|Fes un altre exercici/,
    flightStart: /Enlaira|Revisa el copilot/,
    profile: "Perfil",
    draft: /Redacta amb el copilot/,
    stamps: /Segells/,
    plan: /Pla de vol/,
    choose: /^Tria: /,
    newTab: / \(pestanya nova\)$/,
    month: /1 mes/,
    download: /Descarrega el recordatori/,
    icsSummary: /SUMMARY:Torna al teu pla de vol/,
    landing: /Aterratge/,
    answers: ["Fals", "Fals", "Fals", "Cert", "No ho sé"],
    thermoAfter: "Ho veig amb certa confiança",
    send: /Envia/,
    stepOf: (n) => new RegExp(`Pas ${n} de 6`),
    optional: /Opcional/,
    fly: /^Vola/,
    workshop: /Taller de pilotatge/,
    workshopSend: /Envia-la al copilot/,
    feedback: /Mira la retroacció/,
    rewrite: /Reescriu-la/,
    beforeNow: "Abans i ara",
    logMin: /Anota \d+ min/,
    firstInstruction: "Fes un resum de la reunió.",
    secondInstruction:
      "Fes l'acta d'aquesta reunió per enviar-la a tot l'equip, en punts curts amb acords, responsables i terminis. Fes servir només les notes i no inventis acords.",
  },
  en: {
    flag: /^This doesn't look right/,
    flagQuestion: "What doesn't look right?",
    flagThanks: "Thank you: this helps us review the data. We have not saved anything of yours.",
    flagDone: "You have already flagged this. Thank you.",
    noOccupation: /I can't find it/,
    found: "Occupations found",
    thermoBefore: "It worries me a little",
    commitments: "Before you talk to the copilot",
    ideas: "Ideas to get started",
    ideaLine: /^I /,
    suggest: /Suggest tasks/,
    continueN: /Continue with \d+ tasks?/,
    explain: /Explain it to me/,
    toSkills: /Continue: your skills/,
    toDestination: /Continue: where you want to go/,
    seeRoutes: /See the routes/,
    board: /Possible routes/,
    seeThem: /See them/,
    resources: /Resources/,
    whereLive: /Where do you live/,
    dated: "Courses with dates",
    datedFailed: /We cannot load the courses with dates/,
    practise: /Continue: practise it/,
    takeOff: /Take off/,
    finished: /I've finished/,
    timeSpent: /How much time did you spend on it/,
    save: /Save it to your passport/,
    whatNow: /What would you like to do now/,
    seePassport: /See the passport/,
    another: /Try another task|Do another exercise/,
    flightStart: /Take off|Check the copilot/,
    profile: "Profile",
    draft: /Draft with the copilot/,
    stamps: /Stamps/,
    plan: /Flight plan/,
    choose: /^Choose: /,
    newTab: / \(new tab\)$/,
    month: /1 month/,
    download: /Download the reminder/,
    icsSummary: /SUMMARY:Back to your flight plan/,
    landing: /Landing/,
    answers: ["False", "False", "False", "True", "I don't know"],
    thermoAfter: "I feel fairly confident about it",
    send: /^Send/,
    stepOf: (n) => new RegExp(`Step ${n} of 6`),
    optional: /Optional/,
    fly: /^Fly/,
    workshop: /Piloting workshop/,
    workshopSend: /Send it to the copilot/,
    feedback: /See the feedback/,
    rewrite: /Rewrite it/,
    beforeNow: "Before and now",
    logMin: /Log \d+ min/,
    firstInstruction: "Summarise the meeting.",
    secondInstruction:
      "Write the minutes of this meeting to send to the whole team, in short points with agreements, owners and deadlines. Use only the notes and do not invent agreements.",
  },
}[lang];

const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 760, hasTouch: width < 760, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
// Anonymous counters sent to /api/metrics (only in a production build, see src/lib/metrics.ts).
const metrics = [];
page.on("request", (r) => {
  if (!r.url().includes("/api/metrics")) return;
  try {
    for (const { e, v } of JSON.parse(r.postData() ?? "{}").events ?? []) metrics.push(`${e}:${v}`);
  } catch {}
});
// "Això no em quadra": flags the first element of a screen with the first reason (only shown while counting is on).
const flagged = [];
const flagFirst = async (kind) => {
  const btn = page.getByRole("button", { name: L.flag }).first();
  // The button appears after mount, once the page knows counting is on.
  if (!(await btn.waitFor({ timeout: 5000 }).then(() => true, () => false))) return console.log(`  ⚠ flag ${kind}: no surt el botó (la mesura no és activa?)`);
  await btn.click();
  await page.getByRole("group", { name: L.flagQuestion }).getByRole("button").first().click();
  await page.getByText(L.flagThanks).first().waitFor();
  flagged.push(kind);
};
const step = async (name, fn) => {
  await fn();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${shots}-${name}.png` });
  console.log("✓", name, page.url().replace(base, ""));
};
// Every page of the main path says which of the six steps it is (in the panel or the header), never «Opcional».
const expectStep = async (n, where) => {
  const said = await page.getByText(L.stepOf(n)).count();
  const optional = await page.locator(".panel .eyebrow, .fp-opt").filter({ hasText: L.optional }).count();
  if (!said || optional) errors.push(`${where}: no diu «Pas ${n} de 6»${optional ? " (o diu «Opcional»)" : ""}`);
};

// The main path first, as a new person arriving from a link would do it: occupation on the home
// page, tasks, cabin, competences, destination and routes, one practice flight, passport.
const t0 = Date.now();
await step("01-home", async () => {
  await page.goto(base + P("/"), { waitUntil: "load" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "load" });
  // The question is the first thing on screen: no briefing, no switches before it.
  await page.locator("#ocupacio").waitFor();
  console.log(`  first useful action: ${Date.now() - t0} ms, 0 taps`);
  if (await page.locator("dialog.fb-dialog[open]").count()) errors.push("home: el briefing s'obre sol a la primera visita");
  // The home page says where the journey goes: the six steps and the passport at the end.
  if ((await page.locator(".home-journey li").count()) !== 6) errors.push("home: no surten els sis passos del recorregut");
  // "Quina és la teva feina?": search by code and choose it (Enter picks a single result), or go on without choosing.
  if (isco) {
    await page.locator("#ocupacio").fill(isco);
    const found = page.getByRole("list", { name: L.found }).getByRole("button");
    await found.first().waitFor();
    if ((await found.count()) === 1) await page.locator("#ocupacio").press("Enter");
    else await page.getByRole("button", { name: new RegExp(`ISCO ${isco}`) }).click();
  } else {
    await page.getByRole("button", { name: L.noOccupation }).click();
  }
  await page.waitForURL("**" + P("/punt-de-partida"));
});
await step("02-write", async () => {
  await page.locator("#ahir").waitFor();
  // Optional thermometer before the journey (shown when counting is on).
  const thermo = page.getByRole("button", { name: L.thermoBefore });
  if (await thermo.count()) await thermo.click();
  if (!(await page.getByRole("heading", { name: L.commitments }).count())) errors.push("check-in: no surten els tres compromisos abans del copilot");
  // The box starts empty, with no grey example inside (it read as text already written).
  if ((await page.locator("#ahir").inputValue()) !== "") errors.push("check-in: el quadre d'ahir no surt buit");
  if (await page.locator("#ahir").getAttribute("placeholder")) errors.push("check-in: el quadre d'ahir té un exemple a dins (placeholder)");
  // Idea buttons (the occupation's ILO tasks, or the pilot's phrases) write a line in the box.
  const ideas = page.getByRole("group", { name: L.ideas }).getByRole("button", { name: /^\+ / });
  await ideas.first().waitFor({ timeout: 15000 }).catch(() => {});
  const nIdeas = await ideas.count();
  console.log("  idea buttons:", nIdeas);
  if (!nIdeas) errors.push("check-in: no surten botons d'idees sota el quadre d'ahir");
  else {
    await ideas.first().click();
    if (!L.ideaLine.test(await page.locator("#ahir").inputValue())) errors.push(`check-in: el botó d'idea no escriu «${L.ideaLine.source.slice(1)}…» al quadre`);
  }
  await page.locator("#ahir").fill(yesterday);
  await page.locator(".consent input").check();
});
await step("03-tags", async () => {
  await page.getByRole("button", { name: L.suggest }).click();
  await page.locator(".ltag").first().waitFor();
  await flagFirst("task");
});
await step("04-cabina", async () => {
  await page.getByRole("button", { name: L.continueN }).click();
  await page.waitForURL("**" + P("/lectura"));
  await page.getByRole("button", { name: L.explain }).first().click();
  await page.locator(".copilot-text").first().waitFor();
  // Sources stay one tap away.
  await page.locator(".task-card details.ref summary").first().click();
  if (!(await page.locator(".task-card details.ref[open] .readings li").count())) errors.push("cabina: «D'on surt» no mostra cap font");
  await flagFirst("reading");
});
await step("05-capital", async () => {
  await page.getByRole("button", { name: L.toSkills }).click();
  await page.waitForURL("**" + P("/capital"));
  await expectStep(3, "competències");
  await page.locator(".visa").first().click();
  await flagFirst("skill");
});
await step("06-desti", async () => {
  await page.getByRole("link", { name: L.toDestination }).click();
  await page.waitForURL("**" + P("/destinacio"));
  await expectStep(4, "destinació");
  await page.locator(".dest .option").nth(1).click();
});
const board = () => page.getByRole("group", { name: L.board }).getByRole("button");
await step("07-rutes", async () => {
  await page.getByRole("link", { name: L.seeRoutes }).click();
  await page.waitForURL("**" + P("/rutes"));
  await expectStep(4, "rutes");
  await board().first().waitFor();
  await page.waitForTimeout(1200); // automatic routes load after the hand-made ones
  const rows = await board().count();
  console.log("  routes on the board:", rows);
  await board().nth(Math.min(1, rows - 1)).click();
  await page.locator("#ruta-h").waitFor();
  await flagFirst("route");
});
await step("07b-rutes-recursos", async () => {
  // The way from the chosen route to where to learn what is missing, visible without opening a tab.
  await page.getByRole("button", { name: L.seeThem }).click();
  const sel = await page.getByRole("tab", { name: L.resources }).getAttribute("aria-selected");
  if (sel !== "true") errors.push("rutes: «Mira'ls» no obre la pestanya de recursos");
  await page.getByRole("combobox", { name: L.whereLive }).selectOption("cornella-de-llobregat");
  // The service's name is official Catalan text in both languages.
  if (!(await page.getByRole("link", { name: /Servei Municipal d'Ocupació/ }).count())) errors.push("rutes: no surt el servei d'ocupació del municipi");
  // Dated courses (open data via /api/cursos): the block, or the fallback with the official search pages.
  const dated = page.locator(`#ruta-panell section[aria-label="${L.dated}"]`);
  await dated.or(page.getByText(L.datedFailed)).first().waitFor({ timeout: 30000 });
  const nd = await dated.locator("article").count();
  console.log(`  dated courses for the route: ${nd}${(await dated.count()) ? "" : " (feed unavailable: fallback links shown)"}`);
  const n = (await page.locator("#ruta-panell article").count()) - nd;
  console.log("  resources for the route:", n);
  if (!n) errors.push("rutes: la ruta no mostra cap recurs");
  await page.getByRole("tab", { name: L.plan }).click();
});
await step("08-vol", async () => {
  await page.getByRole("link", { name: L.practise }).click();
  await page.waitForURL("**" + P("/vol") + "**");
  await expectStep(5, "simulador");
  await page.getByRole("button", { name: L.takeOff }).click();
  await page.locator(".doc .line").first().waitFor();
  await page.locator(".doc .line").nth(2).click();
  await page.locator(".doc .line").nth(3).click();
});
await step("09-debrief", async () => {
  await page.getByRole("button", { name: L.finished }).click();
  await page.getByRole("group", { name: L.timeSpent }).getByRole("button", { name: /15 min/ }).click();
});
await step("10a-desat", async () => {
  await page.getByRole("button", { name: L.save }).click();
  await page.getByRole("group", { name: L.whatNow }).waitFor();
});
await step("10-passaport", async () => {
  await page.getByRole("button", { name: L.seePassport }).click();
  await page.waitForURL("**" + P("/passaport") + "**");
  console.log(`  main path to the passport: ${Math.round((Date.now() - t0) / 1000)} s (script)`);
});
await step("11-perfil", async () => {
  await page.getByRole("tab", { name: L.profile }).click();
  await page.getByRole("button", { name: L.draft }).click();
  await page.locator(".cv-line").first().waitFor();
  await page.locator(".cv-line button").first().click();
});
await step("12-segells", async () => {
  await page.getByRole("tab", { name: L.stamps }).click();
});
// The final flight plan: one step of each kind, picked from the lists, then the calendar reminder.
const plan = { steps: [], ics: "" };
await step("13a-pla-de-vol", async () => {
  await page.getByRole("tab", { name: L.plan }).click();
  const learn = page.locator('[data-step="aprendre"]');
  // The list appears once the skills the person lacks are loaded: options, or topic chips first.
  await learn.getByRole("button", { name: L.choose }).or(learn.locator(".chip")).first().waitFor({ timeout: 30000 });
  // A long list is narrowed by a topic the person picks; take the first chip.
  if (await learn.locator(".chip").count()) await learn.locator(".chip").first().click();
  await learn.getByRole("button", { name: L.choose }).first().click();
  await page.locator('[data-step="practicar"]').getByRole("button", { name: L.choose }).first().click();
  const talk = page.locator('[data-step="parlar"]');
  await talk.getByRole("combobox").selectOption("cornella-de-llobregat");
  await talk.getByRole("button", { name: L.choose }).first().click();
  for (const s of ["aprendre", "practicar", "parlar"]) {
    const t = (await page.locator(`[data-step="${s}"] [data-chosen]`).textContent())?.trim() ?? "";
    plan.steps.push(t.replace(L.newTab, ""));
  }
  const tab = (await page.getByRole("tab", { name: L.plan }).textContent()) ?? "";
  if (!/3\/3/.test(tab)) errors.push(`pla de vol: la pestanya diu «${tab}», no 3/3`);
  console.log("  plan:", plan.steps.join(" | "));
});
await step("13b-recordatori", async () => {
  await page.getByRole("radio", { name: L.month }).check();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: L.download }).click()]);
  const path = `${shots}-pla.ics`;
  await dl.saveAs(path);
  plan.ics = readFileSync(path, "utf8");
  const unfolded = plan.ics.replace(/\r\n /g, "");
  if (!/^BEGIN:VCALENDAR\r\n/.test(plan.ics) || !/END:VCALENDAR\r\n$/.test(plan.ics)) errors.push(".ics: no és un VCALENDAR amb CRLF");
  if (!L.icsSummary.test(unfolded)) errors.push(".ics: falta el títol «Torna al teu pla de vol»");
  if (plan.ics.split("\r\n").some((l) => Buffer.byteLength(l) > 75)) errors.push(".ics: alguna línia passa de 75 octets");
  const desc = unfolded.match(/^DESCRIPTION:(.*)$/m)?.[1].replace(/\\n/g, "\n").replace(/\\([,;\\])/g, "$1") ?? "";
  for (const s of plan.steps) if (!desc.includes(s)) errors.push(`.ics: no hi surt el pas «${s}»`);
  // Nothing the person did not put there: no occupation, no name, no town other than the chosen service.
  if (/ISCO|lacabina\.v2|Laia/.test(unfolded)) errors.push(".ics: porta dades que no són del pla");
  console.log("  .ics:", dl.suggestedFilename(), unfolded.match(/^DTSTART[^\r\n]*/m)?.[0]);
});
await step("13-pla", async () => {
  // The landing has its own tab. Final check: Fals, Fals, Fals, Cert, and a "No ho sé".
  await page.getByRole("tab", { name: L.landing }).click();
  const items = page.locator(".questionnaire .q-list > li");
  for (const [i, a] of L.answers.entries()) await items.nth(i).getByRole("button", { name: a, exact: true }).click();
});
await step("14-after", async () => {
  const thermo = page.getByRole("button", { name: L.thermoAfter });
  if (await thermo.count()) await thermo.click();
  const sus = page.locator("fieldset.likert");
  for (let i = 0; i < (await sus.count()); i++) await sus.nth(i).locator(".likert-dot").nth(i % 2 ? 1 : 3).click();
  const send = page.getByRole("button", { name: L.send });
  if (await send.count()) await send.click();
  await page.waitForTimeout(1200);
});

await step("20-rutes-pla", async () => {
  // Back to the routes map: the chosen route keeps its flight plan.
  await page.goto(base + P("/rutes"), { waitUntil: "load" });
  await page.locator("#ruta-h").waitFor();
  await page.getByRole("tab", { name: L.plan }).click();
});
await step("21-vol-ruta", async () => {
  // A route mission flies a second practice flight.
  const fly = page.getByRole("link", { name: L.fly }).first();
  if (await fly.count()) {
    await fly.click();
    await page.waitForURL("**" + P("/vol") + "**");
    await page.getByRole("button", { name: L.takeOff }).click();
    await page.locator(".doc .line").first().waitFor();
    await page.locator(".doc .line").nth(1).click();
    await page.getByRole("button", { name: L.finished }).click();
    await page.getByRole("button", { name: L.save }).click();
    // "Another task" goes back to the choice of flights; the passport is the other way out.
    await page.getByRole("button", { name: L.another }).click();
    await page.getByRole("button", { name: L.flightStart }).first().waitFor();
    await page.goto(base + P("/passaport"));
  } else console.log("  (la ruta no té cap vol)");
});

// Taller de pilotatge, from the simulator's optional exercises: write, send, review, feedback, rewrite and compare.
const tallerSend = async (text) => {
  await page.locator("#instruccio").fill(text);
  if (await page.locator(".consent input").count()) await page.locator(".consent input").check();
  await page.getByRole("button", { name: L.workshopSend }).click();
  await page.locator(".q-list").waitFor({ timeout: 60000 });
  for (const g of await page.locator(".q-choices").all()) await g.locator(".pill-toggle").nth(1).click();
};
await step("15-taller", async () => {
  await page.goto(base + P("/vol") + "?exercicis", { waitUntil: "load" });
  await page.getByRole("link", { name: L.workshop }).click();
  await page.waitForURL("**" + P("/taller") + "**");
  await page.locator(".cart").first().click();
});
await step("16-taller-revisa", async () => {
  await tallerSend(L.firstInstruction);
});
await step("17-taller-retroaccio", async () => {
  await page.getByRole("button", { name: L.feedback }).click();
});
await step("18-taller-compara", async () => {
  await page.getByRole("button", { name: L.rewrite }).click();
  await tallerSend(L.secondInstruction);
  await page.getByRole("button", { name: L.feedback }).click();
  const compare = await page.getByText(L.beforeNow).count();
  if (!compare) errors.push("taller: no surt la comparació després de reescriure");
});
await step("19-taller-quadern", async () => {
  await page.getByRole("button", { name: L.logMin }).click();
  await page.waitForURL("**" + P("/passaport") + "**");
});

// Each flag was counted once, with its element and reason, and the device remembers it.
if (flagged.length) {
  const mem = await page.evaluate(() => JSON.parse(localStorage.getItem("lacabina.mesura") ?? "{}").flagged ?? []);
  for (const kind of flagged) {
    const hits = metrics.filter((m) => m.startsWith(`flag_${kind}:`));
    if (hits.length !== 1) errors.push(`flag ${kind}: ${hits.length} esdeveniments (n'esperàvem 1)`);
    if (!mem.some((k) => k.startsWith(`${kind}:`))) errors.push(`flag ${kind}: no queda recordat al dispositiu`);
  }
  await page.goto(base + P("/capital"), { waitUntil: "load" });
  // The flags show once the skills have loaded and the page knows counting is on, which can take
  // well over a second after "load" on a busy machine: wait for that state, not for a fixed time.
  if (flagged.includes("skill") && !(await page.getByText(L.flagDone).first().waitFor({ timeout: 15000 }).then(() => true, () => false)))
    errors.push("flag skill: el botó torna a sortir després de marcar-lo");
  console.log("flags:", metrics.filter((m) => m.startsWith("flag_")).join(" "));
}

const state = await page.evaluate(() => JSON.parse(localStorage.getItem("lacabina.v2") ?? "{}"));
console.log("occupation:", state.occupation ?? "none", "· ESCO skills:", state.escoSkills?.length ?? 0, "· route:", state.route, state.routeName ?? "");
console.log("stamps:", state.stamps?.join(","));
console.log("tasks:", state.tasks?.length, "confirmed:", state.confirmed?.length, "log:", state.log?.length, "missions:", JSON.stringify(state.missions));
console.log("metrics:", metrics.length ? metrics.join(" ") : "none sent");
console.log("errors:", errors.length ? errors : "none");
await browser.close();
process.exit(errors.length ? 1 : 0);
