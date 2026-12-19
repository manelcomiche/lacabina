// Static checks of the practice flights and the per-family simulator content
// (src/lib/flights/, its English version in src/lib/flights/en/, and src/lib/games.ts).
// No server needed.
// Usage: npm run check:flights
//
// It imports the TypeScript sources as they are (Node 26 strips the types; see the note in
// tsconfig.json), so it checks the real data, not a copy.
//
// What it checks, in Catalan and in English (failures are labelled [ca] or [en]):
//  - the English families have the same structure as the Catalan ones (lib/flights/shape.ts;
//    lib/flights/index.ts refuses to load otherwise);
//  - every wrong variant has a known `kind`, an explanation, and resolves «per què importa»
//    and «què continua sent teu» (on the variant or its slot);
//  - every `keep` word exists in its line, and each planted error survives a rewording: the
//    copilot must keep numbers and `keep` words (lib/copilot/gate.ts), so a variant must
//    differ from the correct line in a number or a `keep` word (or, for an omission, lack
//    one of the correct line's);
//  - weekdays in the notes and the correct lines match their dates;
//  - composeFlight plants 3 errors and every planted explanation is found again;
//  - tower and prompt pools are big enough and well formed for every family.
// Catalan only: flightsForIsco/familyForIsco map sample codes as documented (language-neutral),
// and the games.ts draws.
import { hasKeepWord as has, numbers, sameNumbers } from "../src/lib/copilot/gate.ts";
import { STAMPS } from "../src/lib/data/passport.ts";
import * as S from "../src/lib/flights/shape.ts";
import { checklist } from "./lib/report.mjs";

let F;
try {
  F = await import("../src/lib/flights/index.ts");
} catch (e) {
  // index.ts throws when an English family does not match its Catalan one (shapeErrors).
  console.log("✗ lib/flights/index.ts does not load:\n" + (e?.message ?? e));
  process.exit(1);
}
const G = await import("../src/lib/games.ts");

const { check, fail, counted, finish } = checklist({ quiet: true });

const KINDS = ["data", "xifra", "invencio", "decisio", "matis", "omissio", "destinatari"];
// Weekday and month names, Sunday first / January first, and the date patterns of each language:
// "dilluns 12/10/2026", "dilluns 12 d'octubre (de 2026)"; "Monday 12/10/2026", "Monday 12 October (2026)".
const CAL = {
  ca: {
    days: ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"],
    months: ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
    re: (d, m) => String.raw`\b(${d})\s+(\d{1,2})(?:\/(\d{1,2})(?:\/(\d{4}))?|\s+d(?:e\s+|')(${m})(?:\s+de\s+(\d{4}))?)`,
  },
  en: {
    days: ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
    months: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
    re: (d, m) => String.raw`\b(${d})\s+(\d{1,2})(?:\/(\d{1,2})(?:\/(\d{4}))?|\s+(${m})(?:,?\s+(\d{4}))?)`,
  },
};
for (const c of Object.values(CAL)) c.dayRe = new RegExp(c.re(c.days.join("|"), c.months.join("|")), "giu");
// Dates without a year are read as 2026 or 2027 (the flights happen around the pilot, Nov 2026 – Jan 2027).
function weekdayErrors(text, lang = "ca") {
  const { days, months, dayRe } = CAL[lang];
  const errs = [];
  for (const m of text.matchAll(dayRe)) {
    const day = +m[2];
    const month = m[3] ? +m[3] : months.indexOf(m[5]?.toLowerCase()) + 1;
    if (!month) continue;
    const years = m[4] || m[6] ? [+(m[4] || m[6])] : [2026, 2027];
    const ok = years.some((y) => days[new Date(Date.UTC(y, month - 1, day)).getUTCDay()] === m[1].toLowerCase());
    if (!ok) errs.push(m[0]);
  }
  return errs;
}

check(
  !weekdayErrors("dimarts 1/12/2026 · dijous 10 de desembre · divendres 29 de gener de 2027").length && weekdayErrors("dijous 1/12/2026 · dimarts 10 de desembre").length === 2,
  "[ca] weekday checker self-test",
);
check(
  !weekdayErrors("Tuesday 1/12/2026 · Thursday 10 December · Friday 29 January 2027", "en").length && weekdayErrors("Thursday 1/12/2026 · Tuesday 10 December", "en").length === 2,
  "[en] weekday checker self-test",
);

// ---------- families and flights ----------
check(F.FAMILIES.length >= 13, `at least 13 families (administration + 12): ${F.FAMILIES.length}`);
check(new Set(F.FAMILIES.map((f) => f.id)).size === F.FAMILIES.length, "family ids are unique");
check(F.FAMILIES[0].id === F.DEFAULT_FAMILY && F.DEFAULT_FAMILY === "administracio", "administration is the default and first family");
const prefixes = F.FAMILIES.flatMap((f) => f.isco);
check(new Set(prefixes).size === prefixes.length, "no ISCO prefix is claimed by two families");
check(new Set(F.FLIGHTS.map((f) => f.id)).size === F.FLIGHTS.length, "flight ids are unique");
for (const id of ["f-acta", "f-client", "f-registre", "f-correu", "f-agenda"]) check(F.FLIGHT_BY_ID[id] && F.FLIGHT_FAMILY[id] === "administracio", `original flight ${id} kept in administration`);

// English: same families in the same order and the same structure (index.ts already refuses to
// load otherwise; this lists every difference, not only the first 20).
const familiesEn = F.familiesFor("en");
check(familiesEn === F.FAMILIES_EN && JSON.stringify(familiesEn.map((f) => f.id)) === JSON.stringify(F.FAMILIES.map((f) => f.id)), "[en] same families, same order");
for (const e of [
  ...F.FAMILIES.flatMap((f, i) => S.shapeErrors(f, familiesEn[i])),
  ...S.shapeErrors({ id: "general", tower: F.GENERAL_TOWER, prompts: F.GENERAL_PROMPTS }, { id: "general", tower: F.towerPool(null, "en"), prompts: F.promptPool(null, "en") }),
])
  fail(`[en] structure differs from Catalan: ${e}`);
counted();
// Mission titles of the five original flights are referenced elsewhere in the English UI.
const EN_TITLES = { "f-acta": "Meeting minutes", "f-registre": "Invoice record", "f-client": "Reply to a customer", "f-correu": "Inbox summary", "f-agenda": "Meeting invitation" };
for (const [id, title] of Object.entries(EN_TITLES)) check(F.flightByIdFor("en")[id]?.title === title, `[en] ${id} is titled «${title}»`);
check(F.flightsFor("en").length === F.FLIGHTS.length && F.flightsFor("en").every((f, i) => f.id === F.FLIGHTS[i].id), "[en] same flights, same order");

let variants = 0;
const kindCount = Object.fromEntries(KINDS.map((k) => [k, 0]));
for (const lang of ["ca", "en"]) for (const fam of F.familiesFor(lang)) {
  const L = `[${lang}] `;
  check(fam.flights.length >= 1, `${L}${fam.id}: has flights`);
  check(fam.isco.every((p) => /^\d{2,4}$/.test(p)), `${L}${fam.id}: ISCO prefixes have 2–4 digits`);
  for (const f of fam.flights) {
    const where = `${L}${fam.id}/${f.id}`;
    check(f.id.length <= 40, `${where}: id fits the API guard (≤ 40 chars)`);
    check(f.stamp in STAMPS, `${where}: stamp ${f.stamp} exists in STAMPS`);
    for (const k of ["title", "task", "brief", "notesTitle", "draftTitle", "tip"]) check(typeof f[k] === "string" && f[k].trim().length > 0, `${where}: ${k}`);
    check(f.notes.length >= 3, `${where}: notes`);
    check(f.practised.length >= 1 && f.practised.includes("revisarIA"), `${where}: practises revisarIA`);
    const planted = f.slots.filter((s) => s.wrong?.length);
    check(f.slots.length >= 5 && planted.length >= 4, `${where}: ≥ 5 slots and ≥ 4 with wrong variants (3 are planted per flight)`);
    for (const n of f.notes) for (const e of weekdayErrors(n, lang)) fail(`${where}: weekday does not match the date in the notes: «${e}»`);
    const errors = new Set();
    f.slots.forEach((s, i) => {
      const at = `${where} slot ${i + 1}`;
      for (const e of weekdayErrors(s.text, lang)) fail(`${at}: weekday does not match the date: «${e}»`);
      for (const k of s.keep ?? []) check(has(s.text, k), `${at}: keep «${k}» is in the correct line`);
      for (const w of s.wrong ?? []) {
        if (lang === "ca") variants++;
        const v = `${at} «${w.text}»`;
        check(KINDS.includes(w.kind), `${v}: kind «${w.kind}» is one of ${KINDS.join(", ")}`);
        if (lang === "ca" && KINDS.includes(w.kind)) kindCount[w.kind]++;
        check(typeof w.error === "string" && w.error.trim().length >= 30, `${v}: explanation`);
        check(!errors.has(w.error), `${v}: explanation is unique in the flight`);
        errors.add(w.error);
        check((w.matters ?? s.matters ?? "").trim().length >= 20, `${v}: «per què importa en aquesta feina»`);
        check((w.yours ?? s.yours ?? "").trim().length >= 15, `${v}: «què continua sent teu»`);
        check(w.text !== s.text, `${v}: differs from the correct line`);
        check(Array.isArray(w.keep) && w.keep.length >= 1, `${v}: has keep words`);
        for (const k of w.keep ?? []) check(has(w.text, k), `${v}: keep «${k}» is in the line`);
        const survives =
          !sameNumbers(w.text, s.text) || (w.keep ?? []).some((k) => !has(s.text, k)) || (w.kind === "omissio" && ((s.keep ?? []).some((k) => !has(w.text, k)) || numbers(s.text).some((n) => !numbers(w.text).includes(n))));
        check(survives, `${v}: the error survives a rewording (a number or a keep word differs from the correct line)`);
        const pe = F.plantedError(f.id, i, w.error, lang);
        check(pe && pe.kind === w.kind && pe.matters && pe.yours, `${v}: plantedError finds it`);
      }
    });
    // composeFlight: 3 planted errors, one line per slot, every planted explanation traceable.
    for (let seed = 1; seed <= 25; seed++) {
      let x = seed;
      const rnd = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
      const lines = F.composeFlight(f.id, rnd, lang);
      const wrong = lines.map((l, i) => [l, i]).filter(([l]) => l.error);
      if (lines.length !== f.slots.length || wrong.length !== 3 || !wrong.every(([l, i]) => F.plantedError(f.id, i, l.error, lang))) {
        fail(`${where}: composeFlight (seed ${seed}) plants 3 traceable errors`);
        break;
      }
      if (lang === "en") {
        // The same random numbers plant the same errors (same slots, same kinds) in both languages.
        x = seed;
        const ca = F.composeFlight(f.id, rnd, "ca");
        const kinds = (ls, l) => ls.map((ln, i) => (ln.error ? F.plantedError(f.id, i, ln.error, l)?.kind : "-")).join();
        if (kinds(ca, "ca") !== kinds(lines, "en")) {
          fail(`${where}: composeFlight (seed ${seed}) plants the same errors as in Catalan`);
          break;
        }
      }
    }
    counted();
  }
}

// ---------- selection by occupation ----------
const cases = [
  ["4110", "administracio"],
  ["4416", "administracio"],
  ["4222", "atencio"],
  ["4311", "comptabilitat"],
  ["4321", "logistica"],
  ["2411", "empresa"],
  ["3322", "empresa"],
  ["1120", "empresa"],
  ["2512", "tic"],
  ["3512", "tic"],
  ["2221", "salut"],
  ["3256", "salut"],
  ["2341", "ensenyament"],
  ["5312", "ensenyament"],
  ["5120", "restauracio"],
  ["1411", "restauracio"],
  ["9412", "restauracio"],
  ["5223", "comerc"],
  ["1420", "comerc"],
  ["5322", "cures"],
  ["2635", "cures"],
  ["7126", "oficis"],
  ["8121", "oficis"],
  ["9313", "oficis"],
  ["8322", "logistica"],
  ["9333", "logistica"],
  ["9112", "neteja"],
  ["9611", "neteja"],
  ["5414", "atencio"],
  ["6111", null],
  ["9211", null],
  ["0110", null],
  ["", null],
  [null, null],
  ["ISCO 5223", "comerc"],
  ["52", "comerc"],
  ["5", "atencio"],
];
for (const [code, want] of cases) check(F.familyForIsco(code) === want, `familyForIsco(${JSON.stringify(code)}) = ${want} (got ${F.familyForIsco(code)})`);
check(JSON.stringify(F.flightsForIsco("4110")) === JSON.stringify(["f-acta", "f-client", "f-registre", "f-correu", "f-agenda"]), "flightsForIsco(4110) = the five administration flights");
check(JSON.stringify(F.flightsForIsco("5223")) === JSON.stringify(["f-comerc-rebaixes"]), "flightsForIsco(5223) = shop flight");
check(JSON.stringify(F.flightsForIsco(null)) === JSON.stringify(F.GENERAL_FLIGHTS) && F.GENERAL_FLIGHTS.every((id) => F.FLIGHT_BY_ID[id]), "flightsForIsco(null) = general set, all existing flights");

// ---------- tower and prompt games ----------
// The pools and the games.ts draws are checked in both languages.
const pools = (lang) => [...F.familiesFor(lang).map((f) => [f.id, F.towerPool(f.id, lang), F.promptPool(f.id, lang)]), [null, F.towerPool(null, lang), F.promptPool(null, lang)]];
for (const lang of ["ca", "en"]) for (const [id, tower, prompts] of pools(lang)) {
  const name = `[${lang}] ${id ?? "general"}`;
  for (const lane of ["ia", "junts", "jo"]) check(tower.filter((t) => t.lane === lane).length >= 2, `${name}: ≥ 2 tower cards in lane ${lane}`);
  check(tower.length >= 8, `${name}: ≥ 8 tower cards`);
  check(new Set(tower.map((t) => t.task)).size === tower.length, `${name}: tower tasks are unique`);
  check(tower.every((t) => t.why.trim().length >= 20), `${name}: every tower card explains why`);
  check(prompts.length >= G.PROMPT_ROUNDS_PER_GAME, `${name}: ≥ ${G.PROMPT_ROUNDS_PER_GAME} prompt situations`);
  for (const r of prompts) check(r.options.length === 3 && r.options.filter((o) => o.best).length === 1 && r.options.every((o) => o.why.trim().length >= 20), `${name}: «${r.task}» has 3 options, exactly one best, all explained`);
  const deck = G.drawTower(id, Math.random, lang);
  check(deck.length === G.TOWER_CARDS_PER_GAME && ["ia", "junts", "jo"].every((l) => deck.filter((c) => c.lane === l).length >= 2), `${name}: drawTower gives 8 cards, ≥ 2 per lane`);
  const own = new Set([...tower, ...F.towerPool(null, lang)].map((t) => t.task));
  check(deck.every((c) => own.has(c.task)), `${name}: drawTower draws from the ${lang} pools`);
  const rounds = G.drawPromptRounds(id, Math.random, lang);
  check(rounds.length === G.PROMPT_ROUNDS_PER_GAME && rounds.every((r) => prompts.some((p) => p.task === r.task)), `${name}: drawPromptRounds draws from its own pool`);
}

// Security check mails: the same structure (segments and which ones are personal data) in both languages.
{
  const ca = G.securityMails("ca");
  const en = G.securityMails("en");
  check(ca.length === en.length, `security mails: ${ca.length} in Catalan, ${en.length} in English`);
  for (const [i, m] of ca.entries()) {
    const e = en[i];
    const shape = (x) => JSON.stringify((x?.segments ?? []).map((s) => (typeof s === "string" ? "t" : s.sensitive ? "s" : "n")));
    check(!!e && e.id === m.id && shape(m) === shape(e), `security mail ${m.id}: same id and segments (text, sensitive, not sensitive) in both languages`);
    check(!!e && e.segments.every((s) => typeof s === "string" || s.why.trim().length >= 20), `security mail ${m.id}: every English segment explains why`);
  }
  for (const lang of ["ca", "en"]) check(!!G.drawMail(Math.random, lang), `[${lang}] drawMail gives a mail`);
}

console.log(`\n${F.FAMILIES.length} families · ${F.FLIGHTS.length} flights · ${variants} wrong variants · kinds ${JSON.stringify(kindCount)}`);
finish();
