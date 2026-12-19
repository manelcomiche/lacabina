// Indicators of section g of the study, from the anonymous daily counters in
// Redis (written by /api/metrics, see src/lib/metrics-events.ts), through the Upstash
// REST API. Uses a READ-ONLY token: this script never writes.
//
// Usage:
//   npm run report:metrics -- [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--min 10] [--json]
//   npm run report:metrics -- --file counters.json   # offline, from a saved {"lc:d:2026-12-01": {"event:value": n}, "lc:f:2026-12": {…}} dump
//   npm run report:metrics -- --dump counters.json   # also save the raw counters
//
// Variables, from the environment or prototype/.env.local: KV_REST_API_URL (or
// UPSTASH_REDIS_REST_URL) and KV_REST_API_READ_ONLY_TOKEN (or UPSTASH_REDIS_REST_READ_ONLY_TOKEN /
// METRICS_READ_TOKEN). When the REST endpoint is not public (a Redis behind serverless-redis-http
// on a private network), reach it through an SSH tunnel and point KV_REST_API_URL at the local end.
//
// Output is in Catalan, ready to paste into the Phase 3 results report. Any figure
// based on fewer than --min cases (default 10) is marked as not publishable.

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { loadEnvLocal } from "./lib/env.mjs";
import { appPath, readJson } from "./lib/paths.mjs";

const { values: args } = parseArgs({
  options: {
    from: { type: "string" },
    to: { type: "string" },
    min: { type: "string", default: "10" },
    json: { type: "boolean" },
    file: { type: "string" },
    dump: { type: "string" },
  },
});

const FROM = args.from;
const TO = args.to;
const MIN = Number(args.min);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
for (const d of [FROM, TO]) if (d && !DAY_RE.test(d)) fail(`Data no vàlida: ${d} (format AAAA-MM-DD)`);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

// ---------- read ----------

async function fromRedis() {
  loadEnvLocal();
  const url =(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
  const token = process.env.METRICS_READ_TOKEN || process.env.KV_REST_API_READ_ONLY_TOKEN || process.env.UPSTASH_REDIS_REST_READ_ONLY_TOKEN;
  if (!url || !token) fail("Falten KV_REST_API_URL i KV_REST_API_READ_ONLY_TOKEN (fes servir el token de NOMÉS LECTURA). Vegeu .env.example.");
  const call = async (path, body) => {
    const res = await fetch(`${url}${path}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) fail(`KV ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return res.json();
  };
  const keys = [];
  // lc:d:YYYY-MM-DD daily counters; lc:f:YYYY-MM monthly "Això no em quadra" flags.
  for (const match of ["lc:d:*", "lc:f:*"]) {
    let cursor = "0";
    do {
      const { result } = await call("", ["SCAN", cursor, "MATCH", match, "COUNT", "1000"]);
      cursor = String(result[0]);
      keys.push(...result[1]);
    } while (cursor !== "0");
  }
  keys.sort();
  const out = {};
  for (let i = 0; i < keys.length; i += 100) {
    const batch = keys.slice(i, i + 100);
    const replies = await call("/pipeline", batch.map((k) => ["HGETALL", k]));
    batch.forEach((k, n) => {
      const flat = replies[n]?.result ?? [];
      const h = {};
      for (let j = 0; j < flat.length; j += 2) h[flat[j]] = Number(flat[j + 1]) || 0;
      out[k] = h;
    });
  }
  return out;
}

const raw = args.file ? readJson(args.file) : await fromRedis();
if (args.dump) {
  writeFileSync(args.dump, JSON.stringify(raw, null, 2));
  console.error(`Comptadors desats a ${args.dump}`);
}

// ---------- aggregate ----------

const days = Object.keys(raw)
  .map((k) => k.replace(/^lc:d:/, ""))
  .filter((d) => DAY_RE.test(d) && (!FROM || d >= FROM) && (!TO || d <= TO))
  .sort();
const total = new Map();
for (const d of days) for (const [field, n] of Object.entries(raw[`lc:d:${d}`] ?? {})) total.set(field, (total.get(field) ?? 0) + Number(n));
const c = (event, value) => total.get(`${event}:${value}`) ?? 0;
const sumOf = (event, values) => values.reduce((s, v) => s + c(event, v), 0);
const pct = (a, b) => (b ? (100 * a) / b : null);
const fmtPct = (x) => (x === null ? "—" : `${x.toFixed(0)} %`);
const small = (n) => (n < MIN ? ` ⚠ n=${n} < ${MIN}: no publicable` : ` (n=${n})`);

const ORD = ["1", "2", "3", "4+"];
const ORD_LABEL = { 1: "1r", 2: "2n", 3: "3r", "4+": "4t o més" };
const KINDS = ["data", "xifra", "invencio", "decisio", "matis", "omissio", "destinatari", "altres"];
const KIND_LABEL = { data: "dates i hores", xifra: "xifres i imports", invencio: "informació inventada", decisio: "acords o accions no decidits", matis: "matisos que canvien el sentit", omissio: "coses que falten", destinatari: "destinataris equivocats", altres: "altres" };

// 1. Corrected lists
const lists = sumOf("tasks_list", ["ia", "demo"]);
const corrected = c("tasks_checked", "corregida");
const checked = corrected + c("tasks_checked", "intacta");
const listRate = pct(corrected, lists);

// 2. Time to validated list
const TIME = ["lt2", "2-4", "4-8", "gt8"];
const TIME_LABEL = { lt2: "< 2 min", "2-4": "2–4 min", "4-8": "4–8 min", gt8: "> 8 min" };
const timed = sumOf("tasks_time", TIME);
let acc = 0;
const medianBand = timed ? TIME.find((t) => (acc += c("tasks_time", t)) >= timed / 2) : null;
const within4 = pct(c("tasks_time", "lt2") + c("tasks_time", "2-4"), timed);

// 3. Final check
const quizN = sumOf("quiz_total", ["0", "1", "2", "3", "4", "5"]);
const quizRate = pct(c("quiz_total", "4") + c("quiz_total", "5"), quizN);

// 4. SUS (bands: the mean is a range from band limits plus a midpoint estimate)
const SUS = [
  ["0-49", 0, 49.9, 40],
  ["50-59", 50, 59.9, 55],
  ["60-69", 60, 69.9, 65],
  ["70-79", 70, 79.9, 75],
  ["80-89", 80, 89.9, 85],
  ["90-100", 90, 100, 95],
];
const susN = SUS.reduce((s, [b]) => s + c("sus", b), 0);
const susMean = (i) => (susN ? SUS.reduce((s, b) => s + c("sus", b[0]) * b[i], 0) / susN : null);
const [susLo, susHi, susMid] = [susMean(1), susMean(2), susMean(3)];
const susOver70 = pct(sumOf("sus", ["70-79", "80-89", "90-100"]), susN);

// 5. Planted errors detected, by flight number
const rate = (ord, kinds = KINDS) => {
  const planted = kinds.reduce((s, k) => s + c("flight_planted", `${ord}.${k}`), 0);
  const detected = kinds.reduce((s, k) => s + c("flight_detected", `${ord}.${k}`), 0);
  return { planted, detected, r: pct(detected, planted) };
};
const byOrd = ORD.map((o) => ({ o, ...rate(o), flights: c("flight_done", o), falseFlags: c("flight_false_flag", o) }));
const [r1, r2, r3] = byOrd.slice(0, 3).map((x) => x.r);
const trendKnown = r1 !== null && r2 !== null && r3 !== null;
const trendUp = trendKnown && r1 <= r2 && r2 <= r3 && r3 > r1;

const verdict = (ok, n) => (n === 0 ? "sense dades" : n < MIN ? "mostra petita" : ok ? "✔ s'assoleix" : "✘ no s'assoleix");

const indicators = [
  { id: "llistes", name: "Corregeixen la llista de la IA", target: "≥ 60 %", value: fmtPct(listRate), n: lists, ok: listRate !== null && listRate >= 60 },
  {
    id: "temps",
    name: "Temps fins a la llista validada",
    target: "≤ 4 min",
    value: medianBand ? `mediana ${TIME_LABEL[medianBand]} · ${fmtPct(within4)} en ≤ 4 min` : "—",
    n: timed,
    ok: medianBand === "lt2" || medianBand === "2-4",
  },
  { id: "comprensio", name: "Comprensió del que l'eina NO pot fer", target: "≥ 70 % encerten ≥ 4/5", value: fmtPct(quizRate), n: quizN, ok: quizRate !== null && quizRate >= 70 },
  {
    id: "sus",
    name: "Usabilitat (SUS)",
    target: "≥ 70 / 100",
    value: susN ? `≈ ${susMid.toFixed(0)} (entre ${susLo.toFixed(0)} i ${susHi.toFixed(0)}) · ${fmtPct(susOver70)} ≥ 70` : "—",
    n: susN,
    // Met only if even the lowest possible mean reaches 70; unclear if the range straddles it.
    ok: susLo !== null && susLo >= 70,
    unclear: susLo !== null && susLo < 70 && susHi >= 70,
  },
  {
    id: "errors",
    name: "Errors plantats detectats",
    target: "tendència creixent del 1r al 3r vol",
    value: trendKnown ? `${fmtPct(r1)} → ${fmtPct(r2)} → ${fmtPct(r3)}` : "—",
    n: Math.min(...byOrd.slice(0, 3).map((x) => x.flights)),
    ok: trendUp,
  },
];

// 6. "Això no em quadra": elements flagged, as a work list for the owner (translations and
// routes to review), never an indicator. Fields are "flag_<kind>:<public ID>.<reason>"
// (src/lib/metrics-events.ts). Texts come from our own atlas (public/data/isco/).
const FLAG_KIND = { task: "Tasca (facturació)", reading: "Lectura (cabina)", skill: "Competència", route: "Ruta" };
const FLAG_REASON = {
  traduccio: "traducció estranya",
  "no-feina": "no és la meva feina",
  "no-entenc": "no s'entén",
  lectura: "la lectura no em sembla bé",
  sentit: "la ruta no té sentit",
  competencies: "les competències no quadren",
  nom: "nom de l'ocupació estrany",
};
// Flags are counted by month (lc:f:YYYY-MM, see src/app/api/metrics/route.ts): a month
// counts if it overlaps --from/--to.
const MONTH_RE = /^\d{4}-\d{2}$/;
const months = Object.keys(raw)
  .map((k) => k.replace(/^lc:f:/, ""))
  .filter((m) => MONTH_RE.test(m) && (!FROM || m >= FROM.slice(0, 7)) && (!TO || m <= TO.slice(0, 7)))
  .sort();
const flagTotal = new Map();
for (const m of months) for (const [field, n] of Object.entries(raw[`lc:f:${m}`] ?? {})) flagTotal.set(field, (flagTotal.get(field) ?? 0) + Number(n));
const flagged = new Map();
for (const [field, n] of flagTotal) {
  const m = /^flag_(task|reading|skill|route):(.+)\.([a-z-]+)$/.exec(field);
  if (!m || !n) continue;
  const key = `${m[1]} ${m[2]}`;
  const f = flagged.get(key) ?? { kind: m[1], id: m[2], total: 0, reasons: {} };
  f.total += n;
  f.reasons[m[3]] = (f.reasons[m[3]] ?? 0) + n;
  flagged.set(key, f);
}
const flags = [...flagged.values()].sort((a, b) => b.total - a.total || a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
if (flags.length) {
  const readAtlas = (name) => {
    try {
      return readJson(appPath("public", "data", "isco", name));
    } catch {
      return null;
    }
  };
  const titles = new Map((readAtlas("index.json")?.occupations ?? []).map((o) => [o.code, o.ca]));
  const occ = new Map();
  const occupation = (code) => (occ.has(code) ? occ.get(code) : occ.set(code, readAtlas(`${code}.json`)).get(code));
  // Skill labels: only read the whole atlas if some skill was flagged.
  let skills = null;
  const skillLabel = (uuid) => {
    if (!skills) {
      skills = new Map();
      for (const code of titles.keys()) for (const s of occupation(code)?.escoSkills ?? []) skills.set(s[0], s[3] ?? `${s[2]} (es)`);
    }
    return skills.get(uuid);
  };
  for (const f of flags) {
    const task = /^(\d{4})-(\d+)$/.exec(f.id);
    const pair = /^(\d{4})>(\d{4})$/.exec(f.id);
    if ((f.kind === "task" || f.kind === "reading") && task) {
      const t = occupation(task[1])?.tasks?.find((x) => x.id === f.id);
      f.label = t ? `${titles.get(task[1]) ?? task[1]}: «${t.ca}» (original: «${t.en}»)` : null;
    } else if (f.kind === "skill" && f.id.includes("-")) f.label = skillLabel(f.id) ? `«${skillLabel(f.id)}»` : null;
    else if (f.kind === "route" && pair) f.label = `${titles.get(pair[1]) ?? pair[1]} → ${titles.get(pair[2]) ?? pair[2]}`;
    else f.label = "catàleg detallat de 4110 (src/lib/data/catalog.ts)";
  }
}

if (args.json) {
  console.log(
    JSON.stringify(
      {
        days: { from: days[0] ?? null, to: days.at(-1) ?? null, count: days.length },
        min: MIN,
        indicators: indicators.map((i) => ({ ...i, verdict: i.unclear && i.n >= MIN ? "incert" : verdict(i.ok, i.n) })),
        flagged: flags,
        counters: Object.fromEntries([...total.entries()].sort()),
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

// ---------- print ----------

const line = (s = "") => console.log(s);
line(`# Indicadors de LaCabina (secció g de l'estudi)`);
line(days.length ? `Dies amb dades: ${days.length}, del ${days[0]} al ${days.at(-1)}.` : "No hi ha cap comptador en aquest interval.");
line(`Llindar de publicació: ${MIN} casos. Comptadors agregats i anònims: no hi ha cap dada per persona.`);
line();
line("| Indicador | Fita | Resultat | Casos | Valoració |");
line("|---|---|---|---|---|");
for (const i of indicators) line(`| ${i.name} | ${i.target} | ${i.value} | ${i.n} | ${i.unclear && i.n >= MIN ? "incert (la banda inclou el 70)" : verdict(i.ok, i.n)} |`);
line();

line("## Llistes de tasques");
line(`- Llistes proposades pel copilot: ${lists} (model real: ${c("tasks_list", "ia")}, resposta preparada: ${c("tasks_list", "demo")})${small(lists)}`);
line(`- Validades: ${checked}; amb almenys un canvi: ${corrected} (${fmtPct(pct(corrected, checked))} de les validades, ${fmtPct(listRate)} de les proposades)`);
line(`- Tipus de canvi: edita ${c("tasks_change", "edita")} · afegeix ${c("tasks_change", "afegeix")} · treu ${c("tasks_change", "treu")}`);
line(`- Llistes validades per origen: copilot ${c("tasks_validated", "copilot")} · triades del catàleg ${c("tasks_validated", "cataleg")}`);
line(`- Temps fins a validar: ${TIME.map((t) => `${TIME_LABEL[t]} ${c("tasks_time", t)}`).join(" · ")}${small(timed)}`);
line();

line("## Vols de pràctica: errors plantats detectats");
line("| Vol | Vols fets | Plantats | Detectats | Taxa | Línies correctes marcades |");
line("|---|---|---|---|---|---|");
for (const x of byOrd) line(`| ${ORD_LABEL[x.o]} | ${x.flights} | ${x.planted} | ${x.detected} | ${fmtPct(x.r)} | ${x.falseFlags} |`);
line();
line("| Tipus d'error | " + ORD.map((o) => ORD_LABEL[o]).join(" | ") + " |");
line("|---|" + ORD.map(() => "---|").join(""));
for (const k of KINDS) {
  const cells = ORD.map((o) => {
    const x = rate(o, [k]);
    return x.planted ? `${x.detected}/${x.planted} (${fmtPct(x.r)})` : "—";
  });
  if (cells.some((v) => v !== "—")) line(`| ${KIND_LABEL[k]} | ${cells.join(" | ")} |`);
}
line();

line("## Comprovació final");
line(`- Persones que l'han feta: ${quizN}${small(quizN)}`);
line(`- Encerts totals: ${["0", "1", "2", "3", "4", "5"].map((v) => `${v}/5: ${c("quiz_total", v)}`).join(" · ")}`);
for (let q = 1; q <= 5; q++) {
  const e = c("quiz_item", `${q}.encert`), w = c("quiz_item", `${q}.error`), n = c("quiz_item", `${q}.nosap`);
  line(`- Pregunta ${q}: encert ${e} · error ${w} · no ho sé ${n} (${fmtPct(pct(e, e + w + n))} d'encerts)`);
}
line();

line("## Usabilitat (SUS)");
line(`- Respostes: ${susN}, omeses: ${c("sus", "omes")}${small(susN)}`);
line(`- Per trams: ${SUS.map(([b]) => `${b}: ${c("sus", b)}`).join(" · ")}`);
line();

line("## Termòmetre emocional");
const thermo = (e) => {
  const n = sumOf(e, ["1", "2", "3", "4", "5"]);
  const mean = n ? ["1", "2", "3", "4", "5"].reduce((s, v) => s + Number(v) * c(e, v), 0) / n : null;
  return `${["1", "2", "3", "4", "5"].map((v) => `${v}: ${c(e, v)}`).join(" · ")} · omeses ${c(e, "omes")} · mitjana ${mean === null ? "—" : mean.toFixed(2)}${small(n)}`;
};
line(`- En embarcar: ${thermo("thermo_before")}`);
line(`- En aterrar: ${thermo("thermo_after")}`);
const changeN = sumOf("thermo_change", ["-2", "-1", "0", "+1", "+2"]);
line(`- Canvi (calculat al dispositiu): ≤−2: ${c("thermo_change", "-2")} · −1: ${c("thermo_change", "-1")} · 0: ${c("thermo_change", "0")} · +1: ${c("thermo_change", "+1")} · ≥+2: ${c("thermo_change", "+2")}${small(changeN)}`);
line();

line("## Pla de vol final (decisió informada)");
const planN = sumOf("plan_steps", ["0", "1", "2", "3"]);
line(`- Persones que se l'han endut (PDF o recordatori): ${planN}${small(planN)}`);
line(`- Passos que tenia: ${["0", "1", "2", "3"].map((v) => `${v}: ${c("plan_steps", v)}`).join(" · ")} (${fmtPct(pct(c("plan_steps", "3"), planN))} amb els tres)`);
const icsN = sumOf("plan_ics", ["2s", "1m", "3m"]);
line(`- Recordatoris .ics descarregats: ${icsN} · a 2 setmanes: ${c("plan_ics", "2s")} · a 1 mes: ${c("plan_ics", "1m")} · a 3 mesos: ${c("plan_ics", "3m")}${small(icsN)}`);
const courseN = sumOf("course_open", ["soc", "consorci", "cataleg"]);
line(`- Enllaços a cursos oberts: ${courseN} · cursos amb data del SOC: ${c("course_open", "soc")} · entitats del Consorci: ${c("course_open", "consorci")} · catàleg comprovat: ${c("course_open", "cataleg")}${small(courseN)}`);
line();

line("## Ocupació triada a la facturació (gran grup ISCO-08, un dígit)");
line(`- ${["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((v) => `${v}: ${c("occupation", v)}`).join(" · ")} · sense triar: ${c("occupation", "cap")}`);
line();

line("## Recorreguts per etapa (primera vegada a cada dispositiu)");
line(
  "Des del redisseny del recorregut (fitxa `2026-12-06-recorregut-ux`), l'embarcament compta en triar o saltar l'ocupació a la portada, " +
    "i control de passaports, destinació i ruta són desviaments opcionals: no comparis l'embut d'abans i el de després en un mateix interval.",
);
line(
  "Des del recorregut mixt (fitxa `2026-12-13-recorregut-mix`, desplegament previst el 13/12/2026), control de passaports, destinació i ruta tornen a ser " +
    "passos del recorregut principal (3 i 4 de 6, abans del simulador). Talla els intervals per les dates de desplegament amb `--from`/`--to`: " +
    "abans del primer redisseny, entre els dos i després del segon són tres embuts diferents que no es poden sumar.",
);
const STAGES = [
  ["embarcament", "Embarcament"],
  ["facturacio", "Facturació"],
  ["cabina", "Cabina"],
  ["capital", "Control de passaports"],
  ["destinacio", "Destinació"],
  ["ruta", "Ruta"],
  ["f-acta", "Vol: acta"],
  ["f-client", "Vol: clienta"],
  ["f-registre", "Vol: factura"],
  ["f-correu", "Vol: bústia"],
  ["f-agenda", "Vol: agenda"],
  ["f-ofici", "Vol: el teu ofici"],
  ["g-seguretat", "Control de seguretat"],
  ["g-torre", "Torre de control"],
  ["g-instruccions", "Instruccions"],
  ["aterratge", "Aterratge"],
];
const first = c("stage", "embarcament");
for (const [id, label] of STAGES) line(`- ${label}: ${c("stage", id)}${first ? ` (${fmtPct(pct(c("stage", id), first))})` : ""}`);
line();

line("## Elements assenyalats («Això no em quadra»)");
line("Llista de treball per revisar traduccions i rutes, ordenada per nombre de marques. No és un indicador: no es publica.");
line(`Es compten per mes, no per dia${months.length ? ` (mesos: ${months.join(", ")})` : ""}.`);
if (!flags.length) line("- Cap element assenyalat en aquest interval.");
else {
  line();
  line("| Marques | On | Element | Què és | Motius |");
  line("|---|---|---|---|---|");
  const cell = (s) => String(s ?? "—").replace(/\|/g, "\\|");
  for (const f of flags) {
    const reasons = Object.entries(f.reasons)
      .sort((a, b) => b[1] - a[1])
      .map(([r, n]) => `${FLAG_REASON[r] ?? r} ${n}`)
      .join(" · ");
    line(`| ${f.total} | ${FLAG_KIND[f.kind]} | \`${f.id}\` | ${cell(f.label)} | ${reasons} |`);
  }
}
