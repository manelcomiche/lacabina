// Downloads the passport PDF and the Europass XML through the UI and checks what they carry:
// the AI Act art. 50(2) marking (XMP + Info) when texts were drafted by the copilot, none
// when they were not, and a well-formed Europass Candidate XML with the ESCO URIs. It also checks
// the final flight plan: its steps in the PDF (text and XMP), in the .ics reminder, in the JSON
// export and, without the employment-service step, in Europass.
// Usage: npm run qa:passport -- [baseUrl]   (a production build: npm run build && npm start)
// The language comes from the URL: http://localhost:3000 (or …/passaport) checks the Catalan
// passport; http://localhost:3000/en (or …/en/passport) checks the English one, with its own
// labels, file names and metadata wording. The downloaded files are kept in the system's
// temporary folder (lc-check-*). Exits with 1 if any check fails.
import { readFileSync } from "node:fs";
import { launchBrowser } from "./lib/browser.mjs";
import { appPath, readJson, tmpPath } from "./lib/paths.mjs";
import { checklist } from "./lib/report.mjs";
import { siteAndLang } from "./lib/server.mjs";

const { base, lang } = siteAndLang(process.argv[2]);
const { check, finish } = checklist();

// A journey whose profile was drafted by a real model (meta.simulated = false). Made-up person.
const aiState = {
  checklist: ["ia", "dades", "local"],
  tasks: [
    { id: "a", text: "Respondre consultes de clients", origin: "persona", kept: true, catalogId: "t-consultes" },
    { id: "b", text: "Gestionar agendes i cites", origin: "persona", kept: true, catalogId: "t-agenda" },
  ],
  confirmed: ["client", "coordinacio", "tacit"],
  log: [{ date: "20/11/2026", flightId: "f-agenda", min: 15, ai: true }],
  stamps: ["f-agenda"],
  seen: ["passaport"],
  profile: {
    name: "Marta Puig Soler",
    headline: "Administració i atenció a clients · practicant amb IA",
    about: "Atenc clients i organitzo agendes. Ara practico la revisió de textos fets amb IA.",
    cv: ["Atenc i informo clients de manera clara", "Coordino terminis i persones"],
    meta: { model: "test", simulated: false, at: "2026-11-20T10:00:00Z" },
  },
  flightPlan: { aprendre: "cibernarium-ia", practicar: "f-agenda", parlar: "badalona" },
};
// The same journey written in English (the person's own texts are shown as written).
const aiStateEn = {
  ...aiState,
  tasks: [
    { id: "a", text: "Answering customer queries", origin: "persona", kept: true, catalogId: "t-consultes" },
    { id: "b", text: "Managing diaries and appointments", origin: "persona", kept: true, catalogId: "t-agenda" },
  ],
  profile: {
    ...aiState.profile,
    headline: "Administration and customer service · practising with AI",
    about: "I deal with customers and organise diaries. Now I am practising reviewing texts written with AI.",
    cv: ["I deal with and inform customers clearly", "I coordinate deadlines and people"],
  },
};

// What those plan ids must turn into (titles from the catalogues, as the app resolves them).
const catalogue = readJson(appPath("src", "data", "recursos.json"));
const towns = readJson(appPath("src", "data", "serveis-ocupacio-amb.json"));
const learn = catalogue.resources.find((r) => r.id === "cibernarium-ia");
const town = towns.municipalities.find((m) => m.id === "badalona");
const courses = catalogue.resources.find((r) => r.id === "soc-cercador-cursos").title;

// Everything the check expects in each language. The English practice and SOC titles are the
// ones in lib/flight-plan.ts (PRACTICE_TEXT, SOC_TEXT); resources and municipal services keep their names.
const L = {
  ca: {
    page: "/passaport",
    state: aiState,
    pdfButton: /Descarrega PDF/,
    xmlButton: /Descarrega per a Europass/,
    planTab: /Pla de vol/,
    icsButton: /Descarrega el recordatori/,
    menu: "Menú i preferències",
    exportButton: /Exporta les meves dades/,
    plan: [learn.title, "Vol «Convocatòria de reunió»", town.service],
    demoPlan: [courses, "Taller de pilotatge", "Oficina de Treball del SOC"],
    flight: "Convocatòria de reunió",
    pdfFile: "passaport-lacabina-marta-puig-soler.pdf",
    xmlFile: "passaport-lacabina-marta-puig-soler-europass.xml",
    legal: "article 50.2",
    kwAi: /generat_per_ia=parcialment/,
    kwNone: /generat_per_ia=no/,
    planHeading: "PLA DE VOL · PROPERS PASSOS",
    skills: "Competències (ESCO v1.2.1)",
    summaryStart: "<p><strong>Administració",
    aiComment: /Conté textos generats amb IA/,
    noAiComment: /No conté textos generats amb IA/,
    learningPlan: "Pla d'aprenentatge",
    icsSummary: "Torna al teu pla de vol",
    noName: "Nom",
  },
  en: {
    page: "/en/passport",
    state: aiStateEn,
    pdfButton: /Download PDF/,
    xmlButton: /Download for Europass/,
    planTab: /Flight plan/,
    icsButton: /Download the reminder/,
    menu: "Menu and preferences",
    exportButton: /Export my data/,
    plan: [learn.title, "Flight “Meeting invitation”", town.service],
    demoPlan: [courses, "Piloting workshop", "Oficina de Treball del SOC (public employment office)"],
    flight: "Meeting invitation",
    pdfFile: "lacabina-passport-marta-puig-soler.pdf",
    xmlFile: "lacabina-passport-marta-puig-soler-europass.xml",
    legal: "Article 50(2)",
    kwAi: /ai_generated=partially/,
    kwNone: /ai_generated=no/,
    planHeading: "FLIGHT PLAN · NEXT STEPS",
    skills: "Skills (ESCO v1.2.1)",
    summaryStart: "<p><strong>Administration",
    aiComment: /Contains AI-generated texts/,
    noAiComment: /Contains no AI-generated texts/,
    learningPlan: "Learning plan",
    icsSummary: "Back to your flight plan",
    noName: "Name",
  },
}[lang];

// jsPDF escapes parentheses and backslashes inside its text strings.
const pdfText = (raw) => raw.replace(/\\([()\\])/g, "$1");
// Curly quotes are not Latin-1 (the PDF is read as Latin-1): look for the text around them.
const inPdf = (pdf, text) => text.split(/[“”]/).filter(Boolean).every((part) => pdf.includes(part));
// An iCalendar file unfolded and unescaped, to read the description as text.
const icsText = (raw) => raw.replace(/\r\n /g, "").replace(/\\n/g, "\n").replace(/\\([,;\\])/g, "$1");

const browser = await launchBrowser();

async function run(label, state) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}${L.page}${state ? "" : "?demo"}`, { waitUntil: "load", timeout: 120000 });
  if (state) {
    await page.evaluate((s) => localStorage.setItem("lacabina.v2", JSON.stringify(s)), state);
    await page.reload({ waitUntil: "load" });
  }
  await page.waitForTimeout(1500);

  const [pdfDl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: L.pdfButton }).click()]);
  const pdfPath = tmpPath(`lc-check-${label}.pdf`);
  await pdfDl.saveAs(pdfPath);
  const raw = readFileSync(pdfPath).toString("latin1");
  const xmp = raw.match(/<x:xmpmeta[\s\S]*?<\/x:xmpmeta>/)?.[0] ?? "";
  const info = raw.match(/\/Keywords \(([^)]*)\)/)?.[1] ?? "";

  const [xmlDl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: L.xmlButton }).click()]);
  const xmlPath = tmpPath(`lc-check-${label}.xml`);
  await xmlDl.saveAs(xmlPath);
  const xml = readFileSync(xmlPath, "utf8");

  // The calendar reminder and the JSON export of the plan.
  await page.getByRole("tab", { name: L.planTab }).click();
  const [icsDl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: L.icsButton }).click()]);
  const icsPath = tmpPath(`lc-check-${label}.ics`);
  await icsDl.saveAs(icsPath);
  const ics = readFileSync(icsPath, "utf8");
  await page.getByRole("button", { name: L.menu }).click();
  const [jsonDl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: L.exportButton }).click()]);
  const jsonPath = tmpPath(`lc-check-${label}.json`);
  await jsonDl.saveAs(jsonPath);
  const json = JSON.parse(readFileSync(jsonPath, "utf8"));
  const parsed = await page.evaluate((text) => {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    const ns = "http://www.europass.eu/1.0";
    return {
      error: doc.getElementsByTagName("parsererror").length > 0,
      root: doc.documentElement.localName + " " + doc.documentElement.namespaceURI,
      given: doc.getElementsByTagNameNS("http://www.openapplications.org/oagis/9", "GivenName")[0]?.textContent ?? null,
      sections: [...doc.getElementsByTagNameNS(ns, "Others")].map((o) => o.getElementsByTagNameNS(ns, "Title")[0]?.textContent),
      summary: doc.getElementsByTagNameNS("http://www.hr-xml.org/3", "ExecutiveSummary")[0]?.textContent ?? "",
      language: doc.getElementsByTagNameNS(ns, "CandidateProfile")[0]?.getAttribute("languageCode") ?? null,
    };
  }, xml);
  await ctx.close();
  return { pdfName: pdfDl.suggestedFilename(), xmlName: xmlDl.suggestedFilename(), raw, xmp, info, xml, parsed, errors, pdf: pdfText(raw), ics, json };
}

const prefix = lang === "en" ? "en-" : "";
const ai = await run(`${prefix}ia`, L.state);
console.log(`\n[${lang} · copilot drafted] ${ai.pdfName} · ${ai.xmlName}`);
check(ai.pdfName === L.pdfFile && ai.xmlName === L.xmlFile, `file names: ${L.pdfFile} · ${L.xmlFile}`);
check(ai.xmp.length > 0, "PDF has an XMP metadata packet");
check(/\/Type \/Metadata \/Subtype \/XML/.test(ai.raw) && /\/Metadata \d+ 0 R/.test(ai.raw), "catalog points to the metadata stream");
check(ai.xmp.includes(`<dc:language><rdf:Bag><rdf:li>${lang}</rdf:li></rdf:Bag></dc:language>`), `XMP: dc:language = ${lang}`);
check(ai.xmp.includes("<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType>"), "XMP: IPTC digitalSourceType = compositeWithTrainedAlgorithmicMedia");
check(/<lacabina:aiGeneratedParts><rdf:Bag><rdf:li>headline<\/rdf:li><rdf:li>about<\/rdf:li><rdf:li>cv-phrases<\/rdf:li><\/rdf:Bag>/.test(ai.xmp), "XMP: AI-drafted parts listed (headline, about, cv-phrases)");
check(ai.xmp.includes("<lacabina:aiGenerated>partial</lacabina:aiGenerated>") && ai.xmp.includes("<lacabina:aiVisibleMarker>*</lacabina:aiVisibleMarker>"), "XMP: aiGenerated = partial, visible marker *");
check(ai.xmp.includes(L.legal), `XMP: legal basis (AI Act ${L.legal})`);
check(L.kwAi.test(ai.info) && /digitalSourceType=/.test(ai.info), "Info /Keywords repeat the marking");
check(!ai.parsed.error && ai.parsed.root === "Candidate http://www.europass.eu/1.0", "Europass XML is well-formed, root Candidate in the Europass namespace");
check(ai.parsed.language === (lang === "en" ? "en" : "es"), `Europass XML: CV language ${ai.parsed.language}`);
check(ai.parsed.given === "Marta", "Europass XML: given name");
check(ai.parsed.sections.includes(L.skills) && ai.xml.includes("http://data.europa.eu/esco/skill/0da516ee-e70e-4384-be13-f5ff80be8127"), "Europass XML: competences with ESCO URIs");
check(ai.parsed.summary.startsWith(L.summaryStart), "Europass XML: summary as escaped HTML");
check(L.aiComment.test(ai.xml), "Europass XML: AI disclosure comment");
check(L.plan.every((t) => inPdf(ai.pdf, t)) && ai.pdf.includes(L.planHeading), `PDF: the plan's three steps are printed (${L.plan.join(" · ")})`);
check(/<lacabina:flightPlan[^>]*><lacabina:chosenBy>person<\/lacabina:chosenBy><lacabina:aiGenerated>none<\/lacabina:aiGenerated>/.test(ai.xmp) && ai.xmp.includes(learn.url.replace(/&/g, "&amp;")), "XMP: flight plan chosen by the person, not AI, with its links");
check(/aiGeneratedParts><rdf:Bag><rdf:li>headline<\/rdf:li><rdf:li>about<\/rdf:li><rdf:li>cv-phrases<\/rdf:li><\/rdf:Bag>/.test(ai.xmp), "XMP: the plan is not among the AI-drafted parts");
check(/^BEGIN:VCALENDAR\r\n/.test(ai.ics) && ai.ics.includes(`SUMMARY:${L.icsSummary}\r\n`) && /DTSTART;VALUE=DATE:\d{8}\r\n/.test(ai.ics), `.ics: an all-day event «${L.icsSummary}»`);
check(L.plan.every((t) => icsText(ai.ics).includes(t)) && icsText(ai.ics).includes(learn.url) && icsText(ai.ics).includes(town.url), ".ics: the three steps with their links");
check(!/Marta|Puig|ISCO/.test(icsText(ai.ics)), ".ics: no name or other data the person did not put in the plan");
check(ai.ics.split("\r\n").every((l) => Buffer.byteLength(l) <= 75), ".ics: lines folded at 75 octets");
check(ai.json.pla_de_vol?.generat_per_ia === false && ai.json.pla_de_vol?.triat_per_la_persona === true && ai.json.pla_de_vol.passos.map((s) => s.titol).join("|") === L.plan.join("|"), "JSON export: pla_de_vol with the three steps, chosen by the person, not AI");
check(ai.parsed.sections.includes(L.learningPlan) && ai.xml.includes(L.flight) && !ai.xml.includes("badalona.cat"), "Europass XML: learning plan section, without the employment service");
check(!ai.errors.length, `no page errors ${ai.errors.join(" | ")}`);

const demo = await run(`${prefix}demo`, null);
console.log(`\n[${lang} · demo, prepared texts] ${demo.pdfName} · ${demo.xmlName}`);
check(demo.xmp.length > 0 && !demo.xmp.includes("DigitalSourceType"), "XMP present, no AI source type when no text came from a model");
check(demo.xmp.includes("<lacabina:aiGenerated>none</lacabina:aiGenerated>"), "XMP: aiGenerated = none");
check(L.kwNone.test(demo.info), `Info /Keywords: ${L.kwNone.source}`);
check(!demo.parsed.error && demo.parsed.given === L.noName, "Europass XML without a name uses a placeholder");
check(L.noAiComment.test(demo.xml), "Europass XML: no-AI comment");
check(L.demoPlan.every((t) => inPdf(demo.pdf, t)) && L.demoPlan.every((t) => icsText(demo.ics).includes(t)), `?demo: the example plan in the PDF and the .ics (${L.demoPlan.join(" · ")})`);
check(demo.json.pla_de_vol?.passos.length === 3, "?demo: the example plan in the JSON export");
check(!demo.errors.length, `no page errors ${demo.errors.join(" | ")}`);

await browser.close();
finish();
