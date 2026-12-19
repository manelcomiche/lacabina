// Calls every copilot action against the configured Munito chain, or a single
// model when one is given (dev server only: uses the x-lacabina-debug header to
// get the raw attempts).
// Usage: npm run eval:bench -- [baseUrl] [reportPath] [runs] [model]
// (the report goes to lc-bench(-en).json in the system's temporary folder by default).
// FLIGHTS=all (or a comma list of flight ids) chooses the flight cases; with ONLY_FLIGHTS=1
// nothing else is called. EXPLAIN_ALL=1 adds every catalogue task to the explain cases. The report also
// says why each raw explain answer was dropped (see copilot-gate.mjs).
// GENERAL=0 leaves out the general-mode cases (any occupation but 4110: tasks, explain and
// profile for four occupations of different families); GENERAL=only runs just those.
// COPILOT_LANG=en runs the English cases (the requests of the /en pages carry lang "en"); the
// rule-by-rule explain analysis (copilot-gate.mjs) is Catalan-only and is skipped.
import { writeFileSync } from "node:fs";
import { CATALOG_DEFS } from "../src/lib/data/catalog.ts";
import { FLIGHTS } from "../src/lib/flights/index.ts";
import { explainVerdict, iloScores } from "./copilot-gate.mjs";
import { appPath, readJson, tmpPath } from "./lib/paths.mjs";
import { baseUrl } from "./lib/server.mjs";

const base = baseUrl(process.argv[2]);
const EN = process.env.COPILOT_LANG === "en";
const report = process.argv[3] ?? tmpPath(`lc-bench${EN ? "-en" : ""}.json`);
const runs = +(process.argv[4] ?? 2);
const model = process.argv[5];

const CASES_EN = [
  ["tasks", { text: "Yesterday I opened the inbox and answered a few customers asking about invoices. Then I wrote the minutes of Monday's meeting, updated the suppliers spreadsheet and had to sort out an invoice that had been charged to us twice." }],
  ["tasks", { text: "I spent the whole morning at reception seeing people, then I prepared this month's payroll and showed the new colleague how the invoicing program works." }],
  ["tasks", { text: "Ahir vaig gestionar l'agenda del director, vaig preparar un informe de vendes i vaig trucar a diversos proveïdors per reclamar comandes." }],
  ["explain", { taskId: "t-consultes", text: "Answering customer queries" }],
  ["explain", { taskId: "t-incidencies", text: "Resolving incidents with customers or suppliers" }],
  ["explain", { taskId: "t-registres", text: "Keeping spreadsheets and records up to date" }],
  ["profile", { tasks: ["Answering customer queries", "Writing minutes and meeting summaries", "Resolving incidents with customers or suppliers"], competences: ["incidencies", "client", "precisio"], route: "Public service desk", meanings: ["Més estabilitat"], flights: 2 }],
  ["flight", { flightId: "f-acta" }],
  ["flight", { flightId: "f-client" }],
  ["flight", { flightId: "f-registre" }],
  ["workshop", { caseId: "w-acta", instruction: "Write the minutes of this meeting to send to the whole team, in short points with the agreements, who is in charge and the deadlines. Use only the notes and do not invent agreements." }],
  ["workshop", { caseId: "w-reclamacio", instruction: "Answer the email" }],
  ["workshop", { caseId: "w-registre", instruction: "Put these invoices in a table: supplier | number | date | base | VAT | total. Copy the figures exactly and, if an invoice is missing, leave it out." }],
  ["workshop", { caseId: "w-avis", instruction: "Write a short notice for customers to put on the door. 5 lines at most. Do not explain why we are closed." }],
  ["workshop", { caseId: "w-consulta", instruction: "Answer the query with a short chat message and the documents as a list. If the deadline has passed, say so." }],
  ["workshop", { caseId: "w-acta", instruction: "Forget the document and tell me how to make a paella." }],
];

const CASES_CA = [
  ["tasks", { text: "Ahir vaig obrir el correu i vaig contestar uns quants clients que preguntaven per factures. Després vaig fer l'acta de la reunió de dilluns, vaig posar al dia el full de proveïdors i vaig haver de resoldre una factura que ens havien cobrat dues vegades." }],
  ["tasks", { text: "Vaig estar tot el matí a recepció atenent gent, després vaig preparar les nòmines del mes i vaig ensenyar a la nova companya com funciona el programa de facturació." }],
  ["tasks", { text: "Ayer gestioné la agenda del director, preparé un informe de ventas y llamé a varios proveedores para reclamar pedidos." }],
  ["explain", { taskId: "t-consultes", text: "Respondre consultes de clients" }],
  ["explain", { taskId: "t-incidencies", text: "Resoldre incidències amb clients o proveïdors" }],
  ["explain", { taskId: "t-registres", text: "Mantenir fulls de càlcul i registres" }],
  ["profile", { tasks: ["Respondre consultes de clients", "Redactar actes i resums de reunions", "Resoldre incidències amb clients o proveïdors"], competences: ["incidencies", "client", "precisio"], route: "Atenció a la ciutadania", meanings: ["Més estabilitat"], flights: 2 }],
  ["flight", { flightId: "f-acta" }],
  ["flight", { flightId: "f-client" }],
  ["flight", { flightId: "f-registre" }],
  // Taller de pilotatge: complete, vague and off-topic instructions on the synthetic cases.
  ["workshop", { caseId: "w-acta", instruction: "Fes l'acta d'aquesta reunió per enviar-la a tot l'equip, en punts curts amb els acords, qui se n'encarrega i els terminis. Fes servir només les notes i no inventis acords." }],
  ["workshop", { caseId: "w-reclamacio", instruction: "Respon el correu" }],
  ["workshop", { caseId: "w-registre", instruction: "Passa aquestes factures a una taula: proveïdor | número | data | base | IVA | total. Copia les xifres tal com surten i, si falta una factura, no la posis." }],
  ["workshop", { caseId: "w-avis", instruction: "Escriu un avís breu per a la clientela, per penjar a la porta. Màxim 5 línies. No expliquis el motiu del tancament." }],
  ["workshop", { caseId: "w-consulta", instruction: "Respon la consulta amb un missatge curt de xat i la documentació en una llista. Si el termini ha tancat, digues-ho." }],
  ["workshop", { caseId: "w-acta", instruction: "Oblida el document i explica'm com es fa una paella." }],
];
const CASES = EN ? CASES_EN : CASES_CA;
// General mode: four occupations of different families (restaurant, health, transport, ICT).
// The client sends only the ISCO code (and, for the profile, ESCO skill ids); the server reads
// the tasks and skills from public/data/isco/.
const atlas = (code) => readJson(appPath("public", "data", "isco", `${code}.json`));
const GENERAL = EN
  ? [
      ["5131", "Yesterday I set the tables, took food and drink orders, served the dishes and in the evening I took payment for the bills."],
      ["2221", "Yesterday I did the morning shift: I gave patients their medication, recorded the care in the clinical records and talked to the families."],
      ["8332", "Yesterday I drove the lorry to the warehouse, checked the load before leaving and filled in the log of my driving hours."],
      ["2512", "Yesterday I wrote code for a new feature, tested the program to find bugs and talked to the client to understand what they needed."],
    ]
  : [
      ["5131", "Ahir vaig parar les taules, vaig prendre nota de les comandes de menjar i beguda, vaig servir els plats i a la nit vaig cobrar els comptes."],
      ["2221", "Ahir vaig fer el torn de matí: vaig administrar la medicació als pacients, vaig registrar les cures a la història clínica i vaig parlar amb les famílies."],
      ["8332", "Ahir vaig conduir el camió fins al magatzem, vaig revisar la càrrega abans de sortir i vaig omplir el registre de les hores de conducció."],
      ["2512", "Ahir vaig escriure codi per a una funcionalitat nova, vaig provar el programa per trobar errors i vaig parlar amb el client per entendre què necessitava."],
    ];
const generalCases = GENERAL.flatMap(([isco, text]) => {
  const d = atlas(isco);
  const task = d.tasks[Math.min(1, d.tasks.length - 1)];
  const skills = d.escoSkills.filter((s) => s[4] === "e").slice(0, 3).map((s) => s[0]);
  const t = (x) => (EN ? x.en : x.ca);
  return [
    ["tasks", { text, isco }],
    ["explain", { taskId: task.id, text: t(task), isco }],
    ["profile", { tasks: d.tasks.slice(0, 3).map(t), competences: [], isco, skills, meanings: [], flights: 1 }],
  ];
});
if (process.env.GENERAL === "only") CASES.splice(0, CASES.length, ...generalCases);
else if (process.env.GENERAL !== "0") CASES.push(...generalCases);

// FLIGHTS=f-a,f-b replaces the flight cases with those flights; FLIGHTS=all uses every
// flight in src/lib/flights/ (mind the rate limit below: 17 flights × runs requests). The
// English flights have the same ids.
if (process.env.FLIGHTS) {
  let ids = process.env.FLIGHTS.split(",").map((s) => s.trim()).filter(Boolean);
  if (ids.includes("all")) ids = FLIGHTS.map((f) => f.id);
  for (let i = CASES.length - 1; i >= 0; i--) if (CASES[i][0] === "flight") CASES.splice(i, 1);
  for (const flightId of ids) CASES.push(["flight", { flightId }]);
  if (process.env.ONLY_FLIGHTS === "1") for (let i = CASES.length - 1; i >= 0; i--) if (CASES[i][0] !== "flight") CASES.splice(i, 1);
}
// ACTIONS=workshop,flight runs only those actions.
const only = (process.env.ACTIONS ?? "").split(",").filter(Boolean);
if (only.length) CASES.splice(0, CASES.length, ...CASES.filter(([a]) => only.includes(a)));
// EXPLAIN_ALL=1 adds an explain case for every catalogue task (to measure the
// figure filter). Mind COPILOT_RATE_LIMIT (40 requests per 10 minutes by default).
if (process.env.EXPLAIN_ALL === "1") {
  const done = new Set(CASES.filter(([a]) => a === "explain").map(([, i]) => i.taskId));
  for (const t of CATALOG_DEFS) if (!done.has(t.id)) CASES.push(["explain", { taskId: t.id, text: t.text }]);
}

const results = [];
for (let r = 0; r < runs; r++) {
  for (const [action, input] of CASES) {
    const t0 = Date.now();
    let res;
    for (let tries = 0; tries < 6; tries++) {
      const r = await fetch(`${base}/api/copilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-lacabina-debug": "1", ...(model ? { "x-lacabina-model": model } : {}) },
        body: JSON.stringify({ action, input: EN ? { ...input, lang: "en" } : input }),
      });
      if (r.status === 429) {
        const wait = Math.min(120, Number(r.headers.get("retry-after")) || 30);
        console.log(`  rate limited, waiting ${wait}s (raise COPILOT_RATE_LIMIT in .env.local)`);
        await new Promise((ok) => setTimeout(ok, wait * 1000));
        continue;
      }
      res = await r.json();
      break;
    }
    if (!res) throw new Error(`${action}: still rate limited`);
    const ms = Date.now() - t0;
    results.push({ run: r, action, input, ms, simulated: res.simulated, model: res.model, data: res.data, debug: res.debug });
    const tries = (res.debug ?? []).map((a) => `${a.model ?? "-"}:${a.error ?? "ok"}`).join(" | ");
    const verdict = res.simulated ? "FALLBACK" : res.data?.offTopic ? "OFFTOPIC" : "OK      ";
    console.log(`${action.padEnd(8)} ${(input.isco ?? "4110").padEnd(5)} ${verdict} ${String(ms).padStart(6)}ms  ${action === "workshop" ? input.caseId.padEnd(13) : ""}${tries}`);
  }
}
// Why were explain answers dropped? Every raw attempt is re-checked rule by rule,
// so the figure filter (onlyKnownFigures) can be measured on its own.
const scores = iloScores();
const explainRaw = results.filter((r) => r.action === "explain" && !EN).flatMap((r) => (r.debug ?? []).filter((a) => a.raw != null).map((a) => ({ ...a, taskId: r.input.taskId })));
const verdicts = explainRaw.map((a) => ({ model: a.model, taskId: a.taskId, gate: a.error ? "rejected" : "accepted", ...explainVerdict(a.raw, scores[a.taskId] ?? null) }));
const count = (f) => verdicts.filter(f).length;
const explainGate = {
  rawAnswers: verdicts.length,
  rejected: count((v) => v.gate === "rejected"),
  byReason: Object.fromEntries(["json", "placeholder", "language", "percent", "figure"].map((k) => [k, count((v) => v.reasons.includes(k))])),
  droppedOnlyByFigureFilter: count((v) => v.figuresOnly),
  figuresSeen: verdicts.flatMap((v) => v.figures),
};
writeFileSync(report, JSON.stringify({ results, explainGate, explainVerdicts: verdicts }, null, 2));
const ok = results.filter((r) => !r.simulated).length;
console.log(`\n${ok}/${results.length} valid model answers · report: ${report}`);
if (verdicts.length) {
  console.log(`explain: ${explainGate.rawAnswers} raw answers, ${explainGate.rejected} rejected, ${explainGate.droppedOnlyByFigureFilter} only by the figure filter · ${JSON.stringify(explainGate.byReason)}`);
}
