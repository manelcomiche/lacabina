// Checks the dated-courses feed (/api/cursos, lib/courses-feed.ts) of a running server:
// shape, dates from today on, safe links, the families resolved, and a summary of what an
// occupation would see. Exits with 1 if anything is off.
//
//   npm run qa:courses -- [baseUrl]
//
// It reads the server's copy, so it also tells whether the Generalitat's open data still has
// the fields the app expects (a renamed column shows up here as missing titles or dates).
import { baseUrl } from "./lib/server.mjs";

const base = baseUrl(process.argv[2]);
const problems = [];
const fail = (msg) => problems.push(msg);

const res = await fetch(`${base}/api/cursos`);
if (!res.ok) {
  console.error(`/api/cursos → HTTP ${res.status}`);
  process.exit(1);
}
const feed = await res.json();
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const day = /^\d{4}-\d{2}-\d{2}$/;
const httpUrl = (u) => {
  try {
    return ["http:", "https:"].includes(new URL(u).protocol);
  } catch {
    return false;
  }
};

if (!Array.isArray(feed.dated) || !Array.isArray(feed.planned)) fail("dated/planned are not lists");
if (!feed.fetchedAt || Number.isNaN(Date.parse(feed.fetchedAt))) fail("fetchedAt missing");
for (const k of ["soc", "consorci"]) if (feed.updated?.[k] && !day.test(feed.updated[k])) fail(`updated.${k} is not a date`);

const ids = new Set();
for (const c of feed.dated ?? []) {
  if (ids.has(c.id)) fail(`duplicated course ${c.id}`);
  ids.add(c.id);
  if (!c.title) fail(`${c.id}: no title`);
  if (/\([A-Z]\)$/.test(c.title)) fail(`${c.id}: group suffix left in "${c.title}"`);
  if (!day.test(c.start)) fail(`${c.id}: start "${c.start}"`);
  else if (c.start < today) fail(`${c.id}: starts in the past (${c.start})`);
  if (c.url !== null && !httpUrl(c.url)) fail(`${c.id}: bad url ${c.url}`);
  if (!["soc", "consorci"].includes(c.source)) fail(`${c.id}: source ${c.source}`);
}
for (const c of feed.planned ?? []) {
  if (!c.title || !Array.isArray(c.offers) || !c.offers.length) fail(`planned "${c.title}": no offers`);
  for (const o of c.offers ?? []) if (o.url !== null && !httpUrl(o.url)) fail(`planned "${c.title}": bad url ${o.url}`);
}

const dated = feed.dated ?? [];
const soc = dated.filter((c) => c.source === "soc");
const noFamily = dated.filter((c) => !c.family);
const noPlace = soc.filter((c) => !c.place);
const count = (list, key) => Object.entries(list.reduce((m, c) => ((m[key(c)] = (m[key(c)] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
console.log(`fetched ${feed.fetchedAt} · SOC updated ${feed.updated?.soc} · Consorci updated ${feed.updated?.consorci}`);
console.log(`dated: ${dated.length} (SOC ${soc.length}, Consorci ${dated.length - soc.length}), from ${dated.map((c) => c.start).sort()[0]} to ${dated.map((c) => c.start).sort().at(-1)}`);
console.log(`  by family: ${count(dated, (c) => c.family ?? "—").map(([k, v]) => `${k} ${v}`).join(", ")}`);
console.log(`  AI: ${dated.filter((c) => c.ai).map((c) => `${c.title} (${c.start})`).join("; ") || "none"}`);
console.log(`  without family: ${noFamily.length}${noFamily.length ? ` (${noFamily.slice(0, 5).map((c) => c.title).join("; ")})` : ""}`);
console.log(`  SOC without municipality name: ${noPlace.length}`);
console.log(`planned (Consorci, no date): ${feed.planned?.length} titles, AI ${feed.planned?.filter((c) => c.ai).length}`);
for (const c of (feed.planned ?? []).filter((c) => c.ai)) console.log(`  · ${c.title} — ${c.offers.length} offers`);

if (!soc.length) fail("no SOC course from today on: the dataset may have changed");
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.slice(0, 30).join("\n- ")}`);
  process.exit(1);
}
console.log("\nAll checks passed");
