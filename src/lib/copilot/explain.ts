// "explain": three sentences on what the published reading of a task means for the person. The
// only figure the answer may write is that task's ILO score, from the 4110 catalogue or, in the
// general mode, from the atlas.

import { CATALOG_BY_ID, dataFor, LEVELS } from "../data";
import { fmtNum, type Lang } from "../i18n";
import { ILO_BANDS, iloBands, iloLevel } from "../instruments";
import { STILL_YOURS_BY_LEVEL, stillYoursByLevel } from "../occupation-journey";
import { boundedText, hasPlaceholder, looksCatalan, looksEnglish, polish, unknownFigures } from "./gate";
import type { ActionSpec, ExplainIn, ExplainOut } from "./types";

const ILO_BAND_NAME = { 1: ILO_BANDS[1].name, 2: ILO_BANDS[2].name, 3: ILO_BANDS[3].name, 4: ILO_BANDS[4].name } as const;

function promptCa(i: ExplainIn): string {
  const g = i.occ?.tasks.find((x) => x.id === i.taskId);
  if (i.occ && g) {
    const lvl = LEVELS[iloLevel(g.score)];
    return [
      `Tasca: "${i.text}".`,
      `Tasca de referència de l'OIT (ISCO-08 ${i.occ.code}): "${g.ca}".`,
      `Lectura de l'OIT: ${fmtNum(g.score, "ca")} sobre 1, franja «${lvl.name}» (${lvl.plain}).`,
      "Per a aquesta tasca només hi ha la lectura de l'OIT: no hi ha cap altra font ni cap altre estudi.",
      `Què continua sent de la persona, segons la franja: ${STILL_YOURS_BY_LEVEL[iloLevel(g.score)]}`,
      "",
      "Escriu exactament 3 frases (màxim 60 paraules en total), parlant-li de tu:",
      "1) què vol dir aquesta lectura per a aquesta tasca (quina part podria fer la IA, sense exagerar-ho);",
      `2) que és una estimació de l'OIT per a tota l'ocupació, no una mesura de la seva feina. L'única xifra que pots escriure és «${fmtNum(g.score, "ca")}»; no escriguis percentatges;`,
      "3) quina part continua sent seva.",
      "No expliquis com s'ha de fer la tasca ni donis consells. No diguis que la feina desapareixerà ni que està segura.",
      'Exemple (per a una altra tasca): {"explanation":"La IA podria preparar l\'esborrany de les comandes, però no parlar amb la clientela. L\'OIT li dona 0,41 sobre 1, una estimació per a tota l\'ocupació. Decidir què cal fer quan hi ha un imprevist continua sent cosa teva."}',
    ].join("\n");
  }
  const t = CATALOG_BY_ID[i.taskId];
  const lvl = t?.level ? LEVELS[t.level] : null;
  const readings = t?.readings.length ? t.readings.map((r) => `${r.source} (${r.date}): ${r.value}, ${r.meaning}`).join("; ") : "cap font pública la mesura per separat";
  return [
    `Tasca: "${i.text}".`,
    `Lectura de l'OIT: ${t?.score != null && lvl ? `${fmtNum(t.score, "ca")} sobre 1, franja «${lvl.name}» (${lvl.plain})` : "sense dades"}.`,
    `Lectures de les fonts: ${readings}.`,
    t && t.readings.length > 1 ? `Les fonts ${t.disagree ? "NO coincideixen" : "coincideixen"} en si la tasca està exposada a la IA.` : null,
    `Què continua sent de la persona: ${t?.stillYours ?? "el criteri humà"}`,
    "",
    "Escriu exactament 3 frases (màxim 60 paraules en total), parlant-li de tu:",
    "1) què vol dir aquesta lectura per a aquesta tasca (quina part podria fer la IA);",
    `2) si les fonts coincideixen o no, i que són estimacions. L'única xifra que pots escriure és ${t?.score != null ? `«${fmtNum(t.score, "ca")}»` : "cap"}; no escriguis percentatges;`,
    "3) quina part continua sent seva.",
    "No expliquis com s'ha de fer la tasca ni donis consells.",
    'Exemple (per a una altra tasca): {"explanation":"La IA podria preparar l\'esborrany de les cartes, però no decidir-ne el to. L\'OIT li dona 0,65 sobre 1 i els dos anotadors d\'Eloundou també la veuen exposada, tot i que són estimacions. Triar què s\'ha de dir i què no continua sent cosa teva."}',
  ]
    .filter((l) => l !== null)
    .join("\n");
}

function promptEn(i: ExplainIn): string {
  const D = dataFor("en");
  const g = i.occ?.tasks.find((x) => x.id === i.taskId);
  if (i.occ && g) {
    const lvl = D.LEVELS[iloLevel(g.score)];
    const score = fmtNum(g.score, "en");
    return [
      `Task: "${i.text}".`,
      `ILO reference task (ISCO-08 ${i.occ.code}): "${g.en}".`,
      `ILO reading: ${score} out of 1, band «${lvl.name}» (${lvl.plain}).`,
      "For this task there is only the ILO reading: there is no other source or study.",
      `What is still the person's, according to the band: ${stillYoursByLevel("en")[iloLevel(g.score)]}`,
      "",
      "Write exactly 3 sentences (60 words at most in total), speaking to the person as «you»:",
      "1) what this reading means for this task (which part AI could do, without exaggerating);",
      `2) that it is an ILO estimate for the whole occupation, not a measure of their job. The only figure you may write is «${score}»; do not write percentages;`,
      "3) which part is still theirs.",
      "Do not explain how to do the task and do not give advice. Do not say the job will disappear or that it is safe.",
      'Example (for another task): {"explanation":"AI could prepare a draft of the orders, but it cannot talk to the customers. The ILO gives it 0.41 out of 1, an estimate for the whole occupation. Deciding what to do when something unexpected happens is still up to you."}',
    ].join("\n");
  }
  const t = D.CATALOG_BY_ID[i.taskId];
  const lvl = t?.level ? D.LEVELS[t.level] : null;
  const readings = t?.readings.length ? t.readings.map((r) => `${r.source} (${r.date}): ${r.value}, ${r.meaning}`).join("; ") : "no public source measures it separately";
  const score = t?.score != null ? fmtNum(t.score, "en") : null;
  return [
    `Task: "${i.text}".`,
    `ILO reading: ${score != null && lvl ? `${score} out of 1, band «${lvl.name}» (${lvl.plain})` : "no data"}.`,
    `Readings of the sources: ${readings}.`,
    t && t.readings.length > 1 ? `The sources ${t.disagree ? "DO NOT agree" : "agree"} on whether the task is exposed to AI.` : null,
    `What is still the person's: ${t?.stillYours ?? "human judgement"}`,
    "",
    "Write exactly 3 sentences (60 words at most in total), speaking to the person as «you»:",
    "1) what this reading means for this task (which part AI could do);",
    `2) whether the sources agree or not, and that they are estimates. The only figure you may write is ${score != null ? `«${score}»` : "none"}; do not write percentages;`,
    "3) which part is still theirs.",
    "Do not explain how to do the task and do not give advice.",
    'Example (for another task): {"explanation":"AI could prepare a draft of the letters, but not decide their tone. The ILO gives it 0.65 out of 1 and both Eloundou annotators also see it as exposed, although these are estimates. Choosing what to say and what not to is still up to you."}',
  ]
    .filter((l) => l !== null)
    .join("\n");
}

/** The ILO score the explanation of a task may quote: from the 4110 catalogue or, in the general mode, from the atlas. */
function explainScore(i: ExplainIn | undefined, lang: Lang): number | null {
  if (!i) return null;
  if (i.occ) return i.occ.tasks.find((t) => t.id === i.taskId)?.score ?? null;
  return (lang === "en" ? dataFor("en").CATALOG_BY_ID : CATALOG_BY_ID)[i.taskId]?.score ?? null;
}

function fallbackCa(i: ExplainIn): ExplainOut {
  const g = i.occ?.tasks.find((x) => x.id === i.taskId);
  if (g) {
    const l = iloLevel(g.score);
    const yours = STILL_YOURS_BY_LEVEL[l];
    return {
      explanation: `${LEVELS[l].plain} L'OIT li dona ${fmtNum(g.score, "ca")} sobre 1 (franja ${ILO_BAND_NAME[l]}), una estimació per a tota l'ocupació; per a aquesta tasca no hi ha cap altra font. El que continua sent teu: ${yours.charAt(0).toLowerCase()}${yours.slice(1)}`,
    };
  }
  const t = CATALOG_BY_ID[i.taskId];
  if (!t) return { explanation: "Aquesta tasca l'has afegida tu i encara no la tenim relacionada amb cap font pública. El teu criteri és, de moment, l'únic instrument." };
  const yours = `El que continua sent teu: ${t.stillYours.charAt(0).toLowerCase()}${t.stillYours.slice(1)}`;
  const ilo = t.readings.find((r) => r.id === "ilo");
  if (!t.level || !ilo) return { explanation: `Cap font pública mesura aquesta tasca per separat: és criteri. ${yours}` };
  const gpt = t.readings.find((r) => r.id === "elo-gpt4");
  const hum = t.readings.find((r) => r.id === "elo-human");
  const sources = !gpt || !hum
    ? `L'OIT li dona ${ilo.value} sobre 1, una estimació.`
    : t.disagree
      ? `Les fonts no coincideixen: l'OIT li dona ${ilo.value} sobre 1 (franja ${ILO_BAND_NAME[t.level]}), i a Eloundou et al. GPT-4 la veu «${gpt.meaning}» i les persones, «${hum.meaning}». Pren-ho com un escenari, no com una certesa.`
      : `Les fonts coincideixen: l'OIT li dona ${ilo.value} sobre 1 i Eloundou et al. ${ilo.exposed ? "també la veuen exposada" : "tampoc la veuen exposada"}, tot i que són estimacions.`;
  return { explanation: `${LEVELS[t.level].plain} ${sources} ${yours}` };
}

function fallbackEn(i: ExplainIn): ExplainOut {
  const D = dataFor("en");
  const bands = iloBands("en");
  const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  const g = i.occ?.tasks.find((x) => x.id === i.taskId);
  if (g) {
    const l = iloLevel(g.score);
    const yours = stillYoursByLevel("en")[l];
    return {
      explanation: `${D.LEVELS[l].plain} The ILO gives it ${fmtNum(g.score, "en")} out of 1 (${bands[l].name} band), an estimate for the whole occupation; for this task there is no other source. What is still yours: ${lower(yours)}`,
    };
  }
  const t = D.CATALOG_BY_ID[i.taskId];
  if (!t) return { explanation: "You added this task yourself and we have not yet linked it to any public source. For now, your own judgement is the only instrument." };
  const yours = `What is still yours: ${lower(t.stillYours)}`;
  const ilo = t.readings.find((r) => r.id === "ilo");
  if (!t.level || !ilo) return { explanation: `No public source measures this task separately: it is a matter of judgement. ${yours}` };
  const gpt = t.readings.find((r) => r.id === "elo-gpt4");
  const hum = t.readings.find((r) => r.id === "elo-human");
  const sources = !gpt || !hum
    ? `The ILO gives it ${ilo.value} out of 1, an estimate.`
    : t.disagree
      ? `The sources do not agree: the ILO gives it ${ilo.value} out of 1 (${bands[t.level].name} band), while in Eloundou et al. GPT-4 sees it as «${gpt.meaning}» and the human annotators as «${hum.meaning}». Take it as a scenario, not a certainty.`
      : `The sources agree: the ILO gives it ${ilo.value} out of 1 and Eloundou et al. ${ilo.exposed ? "also see it as exposed" : "do not see it as exposed either"}, although these are estimates.`;
  return { explanation: `${D.LEVELS[t.level].plain} ${sources} ${yours}` };
}

export const explain: ActionSpec<"explain"> = {
  prompt: (i, lang) => (lang === "en" ? promptEn(i) : promptCa(i)),

  // In the page's language, no placeholder and no figure but the task's own score.
  validate(v, input, lang) {
    const raw = boundedText(v.explanation, 600);
    const e = raw && lang === "ca" ? polish(raw) : raw;
    const right = (text: string) => (lang === "en" ? looksEnglish(text) : looksCatalan(text));
    return e && !hasPlaceholder(e) && right(e) && !unknownFigures(e, explainScore(input, lang), lang).length ? { explanation: e } : null;
  },

  fallback: (i, lang) => (lang === "en" ? fallbackEn(i) : fallbackCa(i)),
};
