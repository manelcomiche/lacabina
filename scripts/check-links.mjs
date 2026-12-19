// Checks the resource catalogue: validates every record and visits every link.
//
//   npm run check:links                 # human-readable report
//   npm run check:links -- --md         # Markdown table (for a PR or the checklist)
//   npm run check:links -- --offline    # validate the records only, no network
//
// Each link ends up as one of:
//   ok       the page answered 2xx (after redirects);
//   blocked  bot protection (401/403/429 or a Cloudflare challenge): open it in a browser;
//   tls      the server sends an incomplete certificate chain that Node rejects but
//            browsers accept: open it in a browser;
//   dead     404/410, 5xx, DNS failure, refused or timed out (after one retry).
// Only "dead" links and invalid records make the script fail (exit code 1).

import { parseArgs } from "node:util";
import { appPath, readJson } from "./lib/paths.mjs";

const { values: flags } = parseArgs({ options: { md: { type: "boolean" }, offline: { type: "boolean" } } });
const MD = !!flags.md;
const OFFLINE = !!flags.offline;

const catalogue = readJson(appPath("src", "data", "recursos.json"));
const services = readJson(appPath("src", "data", "serveis-ocupacio-amb.json"));

// ---- validation -------------------------------------------------------------

const ENUMS = {
  kind: ["curs", "orientacio", "acreditacio", "servei"],
  modality: ["presencial", "en-linia", "mixta"],
  cost: ["gratuit", "pagament", "segons-curs", "no-consta"],
  scope: ["municipi", "amb", "provincia", "catalunya", "estat", "ue", "internacional"],
};
const TOPICS = ["ia", "digital", "ciberseguretat", "dades", "gestio", "atencio", "idiomes", "sector", "orientacio", "acreditacio"];
const LANGS = ["ca", "es", "en"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISCO = /^(\*|\d{1,4})$/;

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

const muniIds = new Set(services.municipalities.map((m) => m.id));
if (services.municipalities.length !== 36) err("serveis-ocupacio-amb.json", `expected the 36 AMB municipalities, found ${services.municipalities.length}`);
if (muniIds.size !== services.municipalities.length) err("serveis-ocupacio-amb.json", "duplicate municipality id");
for (const m of services.municipalities) {
  for (const f of ["id", "name", "service", "url", "offers"]) if (typeof m[f] !== "string" || !m[f]) err(m.id ?? "?", `missing ${f}`);
  if (!/^https:\/\//.test(m.url)) err(m.id, "url must be https");
}

const ids = new Set();
for (const r of catalogue.resources) {
  const at = r.id ?? "?";
  if (ids.has(r.id)) err(at, "duplicate id");
  ids.add(r.id);
  for (const f of ["id", "title", "provider", "url", "audience", "description", "verified"]) if (typeof r[f] !== "string" || !r[f]) err(at, `missing ${f}`);
  for (const [f, values] of Object.entries(ENUMS)) if (!values.includes(r[f])) err(at, `${f} "${r[f]}" not in ${values.join("|")}`);
  if (!/^https:\/\//.test(r.url ?? "")) err(at, "url must be https");
  if (!DATE.test(r.verified ?? "")) err(at, "verified must be YYYY-MM-DD");
  if (r.validUntil !== undefined && !DATE.test(r.validUntil)) err(at, "validUntil must be YYYY-MM-DD");
  if (!Array.isArray(r.topics) || !r.topics.length || r.topics.some((t) => !TOPICS.includes(t))) err(at, "topics");
  if (!Array.isArray(r.languages) || !r.languages.length || r.languages.some((l) => !LANGS.includes(l))) err(at, "languages");
  if (!Array.isArray(r.isco) || !r.isco.length || r.isco.some((c) => !ISCO.test(c))) err(at, "isco");
  if (!Array.isArray(r.skills)) err(at, "skills");
  if (r.place !== undefined && !muniIds.has(r.place)) err(at, `place "${r.place}" is not an AMB municipality id`);
  if (r.scope === "municipi" && !r.place) err(at, "municipal resources need a place");
  if (/(^|\/\/)(www\.)?conforcat\.cat/.test(r.url)) err(at, "conforcat.cat is not the official site (use conforcat.gencat.cat)");
}

// ---- links --------------------------------------------------------------------

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const TLS_CODES = new Set(["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "SELF_SIGNED_CERT_IN_CHAIN", "CERT_HAS_EXPIRED", "ERR_TLS_CERT_ALTNAME_INVALID", "DEPTH_ZERO_SELF_SIGNED_CERT"]);

async function probe(url) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml", "accept-language": "ca,es;q=0.8,en;q=0.5" },
      signal: AbortSignal.timeout(20_000),
    });
    const body = res.status === 403 || res.status === 503 ? await res.text().catch(() => "") : "";
    res.body?.cancel?.().catch(() => {});
    const challenge = /just a moment|cf-chl|challenge-platform/i.test(body);
    if (res.ok) return { status: "ok", code: res.status, final: res.url };
    if ([401, 403, 429].includes(res.status) || challenge) return { status: "blocked", code: res.status, final: res.url };
    return { status: "dead", code: res.status, final: res.url };
  } catch (e) {
    const code = e?.cause?.code ?? e?.name ?? "error";
    if (TLS_CODES.has(code)) return { status: "tls", code };
    return { status: "dead", code };
  }
}

async function check(url) {
  const first = await probe(url);
  if (first.status !== "dead") return first;
  await new Promise((r) => setTimeout(r, 1500));
  return probe(url);
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const links = [
  ...catalogue.resources.map((r) => ({ id: r.id, label: r.title, url: r.url, kind: "recurs" })),
  ...services.municipalities.map((m) => ({ id: m.id, label: `${m.name} · ${m.service}`, url: m.url, kind: "municipi" })),
];

const results = OFFLINE ? [] : await pool(links, 6, async (l) => ({ ...l, ...(await check(l.url)) }));

// ---- report -----------------------------------------------------------------------

const by = (s) => results.filter((r) => r.status === s);
const dead = by("dead");
const manual = [...by("blocked"), ...by("tls")];
const today = new Date().toISOString().slice(0, 10);

if (MD) {
  console.log(`**Comprovació d'enllaços** (${today}): ${links.length} enllaços (${catalogue.resources.length} recursos i ${services.municipalities.length} serveis municipals).\n`);
  if (OFFLINE) console.log("_Mode fora de línia: només s'han validat els registres._\n");
  else console.log(`- Correctes: ${by("ok").length}\n- Caiguts: ${dead.length}\n- Per revisar al navegador (protecció antibots o certificat incomplet): ${manual.length}\n`);
  if (errors.length) console.log(`**Errors de dades (${errors.length}):**\n\n${errors.map((e) => `- ${e}`).join("\n")}\n`);
  const rows = [...dead, ...manual];
  if (rows.length) {
    console.log("| Estat | Codi | Registre | URL |\n|---|---|---|---|");
    for (const r of rows) console.log(`| ${r.status} | ${r.code} | ${r.label.replace(/\|/g, "/")} | ${r.url} |`);
  }
} else {
  console.log(`Catalogue: ${catalogue.resources.length} resources, ${services.municipalities.length} municipal services (verified ${catalogue.verified}).`);
  if (errors.length) {
    console.log(`\nInvalid records (${errors.length}):`);
    for (const e of errors) console.log(`  - ${e}`);
  } else console.log("Records: all valid.");
  if (!OFFLINE) {
    console.log(`\nLinks: ${by("ok").length} ok, ${dead.length} dead, ${manual.length} to check in a browser.`);
    for (const r of results) {
      if (r.status === "ok") {
        const moved = r.final && r.final.replace(/\/$/, "") !== r.url.replace(/\/$/, "");
        if (moved) console.log(`  ok       ${r.id} → redirects to ${r.final}`);
        continue;
      }
      console.log(`  ${r.status.padEnd(8)} ${String(r.code).padEnd(10)} ${r.id}  ${r.url}`);
    }
  }
}

process.exit(errors.length || dead.length ? 1 : 0);
