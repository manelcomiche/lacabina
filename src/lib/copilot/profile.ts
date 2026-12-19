// "profile": the professional profile of the passport (headline, summary and CV sentences),
// written only from the tasks and competences the person confirmed.

import { COMPETENCES, dataFor } from "../data";
import { messages } from "../i18n";
import { boundedText, hasPlaceholder, looksCatalan, looksEnglish, polish } from "./gate";
import type { ActionSpec, ProfileIn, ProfileOut } from "./types";

const TEXT = messages({
  ca: { route: (name: string) => `Ara exploro la ruta «${name}».`, noRoute: "Estic explorant cap on vull créixer." },
  en: { route: (name: string) => `I am now exploring the route «${name}».`, noRoute: "I am exploring where I want to grow." },
});

function promptCa(i: ProfileIn): string {
  const comps = [...(i.escoNames ?? []).map((k) => k.label), ...i.competences.map((c) => COMPETENCES[c]?.name).filter(Boolean)].join(", ");
  return [
    "Escriu el perfil professional d'una persona per al seu propi passaport (com un perfil de LinkedIn), en primera persona del singular.",
    `Tasques que fa, tal com les ha escrit la persona: ${i.tasks.join("; ")}.`,
    `Competències que ha confirmat: ${comps || "cap encara"}.`,
    "No parlis de pràctiques, formació, rutes ni plans de futur: només de la feina que fa ara.",
    "",
    "Regles:",
    "- Fes servir només aquestes dades. No inventis títols, anys, empreses, xifres ni èxits.",
    "- To sobri i concret: res de «àgil», «estratègic», «excel·lència», «rigor i empatia».",
    "- No afegeixis marques de gènere pròpies (evita «professional enfocat», «experta», etc.). Si una tasca ja en porta perquè la persona l'ha escrita així (p. ex. «la coordinadora», «el coordinador»), conserva-la igual, tant si és femenina com masculina.",
    "- Al titular, no posis cap nom d'ofici ni de càrrec («conductor», «cambrera», «infermer», «programadora»...): parla de l'activitat («Conducció de vehicles pesants», «Servei de sala», «Cures d'infermeria»). A l'extracte i a les frases, segueix la regla anterior: no n'afegeixis cap, però conserva tal com és, en femení o en masculí, el que la persona hagi escrit en una tasca.",
    "- Registre professional per a tothom: no copiïs mai expressions col·loquials o d'argot de les tasques; reformula-les com en un currículum sense canviar-ne el sentit (p. ex. «fer els papers del banc» → «Preparo la documentació bancària»; «el jefe» → «la direcció»; «el whatsapp de la feina» → «la missatgeria interna»).",
    "- Català central, primera persona: «gestiono, redacto, detecto, resolc, atenc, prioritzo, col·laboro» (mai «gestione, redacte, detecte, resole, atencione»).",
    "- headline: màxim 12 paraules. about: 2 o 3 frases, màxim 60 paraules. cv: 3 a 5 frases de menys de 18 paraules que comencin amb un verb en primera persona (Atenc, Redacto, Resolc...) i que descriguin feina feta, no preferències ni desitjos.",
    'Format: {"headline":"...","about":"...","cv":["...","...","..."]}',
  ]
    .filter((l) => l !== "")
    .join("\n");
}

function promptEn(i: ProfileIn): string {
  const D = dataFor("en");
  const comps = [...(i.escoNames ?? []).map((k) => k.label), ...i.competences.map((c) => D.COMPETENCES[c]?.name).filter(Boolean)].join(", ");
  return [
    "Write the professional profile of a person for their own passport (like a LinkedIn profile), in the first person singular.",
    `Tasks they do, as the person wrote them: ${i.tasks.join("; ")}.`,
    `Skills they have confirmed: ${comps || "none yet"}.`,
    "Do not talk about practice, training, routes or future plans: only about the work they do now.",
    "",
    "Rules:",
    "- Use only these data. Do not invent qualifications, years, companies, figures or achievements.",
    "- Sober, concrete tone: no «agile», «strategic», «excellence», «passionate», «rigour and empathy».",
    "- Do not add gendered words of your own. If a task already has one because the person wrote it that way, keep it as it is.",
    "- In the headline, do not use any job title or role («driver», «waitress», «nurse», «programmer»...): describe the activity («Driving heavy goods vehicles», «Table service», «Nursing care»). In the summary and the sentences, do not add any either.",
    "- Professional register for everyone: never copy colloquial or slang expressions from the tasks; rephrase them as in a CV without changing their meaning (e.g. «do the bank stuff» → «I prepare the bank documentation»; «the boss» → «management»).",
    "- headline: 12 words at most. about: 2 or 3 sentences, 60 words at most. cv: 3 to 5 sentences of fewer than 18 words, each starting with «I» and a verb (I answer, I draft, I resolve...), describing work done, not preferences or wishes.",
    'Format: {"headline":"...","about":"...","cv":["...","...","..."]}',
  ]
    .filter((l) => l !== "")
    .join("\n");
}

function validateCa(v: Record<string, unknown>): ProfileOut | null {
  const h = boundedText(v.headline, 140);
  const ab = boundedText(v.about, 600);
  const headline = h ? polish(h) : null;
  const about = ab ? ab.split(/(?<=\.)\s+/).map(polish).join(" ") : null;
  const cv = Array.isArray(v.cv) ? (v.cv as unknown[]).map((c) => boundedText(c, 200)).filter((c): c is string => !!c && !hasPlaceholder(c)).map(polish).slice(0, 5) : [];
  if (!headline || !about || cv.length < 2) return null;
  // The ILO tasks are written in the infinitive and models sometimes copy them as they are:
  // a CV sentence must start with a verb in the first person ("Condueixo", not "Conduir").
  const infinitive = (t: string) => /^[A-ZÀ-Ú][a-zà-ú·]+(ar|er|ir|re)\b/.test(t) && !/^(Faig|Sé|Tinc)\b/.test(t);
  if (cv.filter(infinitive).length >= 2 || infinitive(about)) return null;
  const all = [headline, about, ...cv].join(" ");
  return !hasPlaceholder(all) && looksCatalan(all) ? { headline, about, cv } : null;
}

function validateEn(v: Record<string, unknown>): ProfileOut | null {
  const headline = boundedText(v.headline, 140);
  const about = boundedText(v.about, 600);
  const cv = Array.isArray(v.cv) ? (v.cv as unknown[]).map((c) => boundedText(c, 200)).filter((c): c is string => !!c && !hasPlaceholder(c)).slice(0, 5) : [];
  if (!headline || !about || cv.length < 2) return null;
  // The ILO tasks are written as gerunds or bare verbs and models sometimes copy them:
  // CV sentences must be in the first person ("I drive…", not "Driving…").
  if (cv.filter((c) => /^I\s/.test(c)).length < 2) return null;
  const all = [headline, about, ...cv].join(" ");
  return !hasPlaceholder(all) && looksEnglish(all) ? { headline, about, cv } : null;
}

function fallbackCa(i: ProfileIn): ProfileOut {
  if (i.occ) {
    // General mode: built only from the person's tasks and confirmed ESCO skills.
    const names = i.escoNames ?? [];
    const top = names.slice(0, 2).map((k) => k.label);
    const headline = `${i.occ.title} (ISCO ${i.occ.code})${top.length ? ` · ${top.join(" i ")}` : ""}${i.flights ? " · practicant amb IA" : ""}`;
    const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
    const about = `Faig ${i.tasks.length === 1 ? "una tasca" : `${i.tasks.length || "diverses"} tasques`} del dia a dia de la meva feina${
      i.tasks[0] ? `, com ara ${i.tasks.slice(0, 2).map(lower).join(" o ")}` : ""
    }. ${top.length ? `El que més aporto és saber ${top.join(" i ")}.` : ""} ${i.route ? TEXT.ca.route(i.route) : TEXT.ca.noRoute}`.replace(/\s+/g, " ").trim();
    const cv = [
      ...names.map((k) => (k.knowledge ? `Tinc coneixements de ${k.label}` : `Sé ${k.label}`)),
      ...(names.length < 2 ? i.tasks.slice(0, 3).map((t) => `Sé ${lower(t)}`) : []),
      ...(i.flights ? [COMPETENCES.revisarIA.cv] : []),
    ];
    return { headline, about, cv: [...new Set(cv)].slice(0, 5) };
  }
  const top = i.competences.slice(0, 2).map((c) => COMPETENCES[c].name.toLowerCase());
  const headline = `Professional d'administració${top.length ? ` · ${top.join(" i ")}` : ""}${i.flights ? " · practicant amb IA" : ""}`;
  const about = `Faig ${i.tasks.length === 1 ? "una tasca" : `${i.tasks.length || "diverses"} tasques`} del dia a dia d'una oficina${i.tasks[0] ? `, com ara ${i.tasks.slice(0, 2).map((t) => t.toLowerCase()).join(" o ")}` : ""}. ${
    top.length ? `El que més aporto és ${top.join(" i ")}.` : ""
  } ${i.route ? TEXT.ca.route(i.route) : TEXT.ca.noRoute}`.trim();
  const cv = [...new Set([...i.competences.map((c) => COMPETENCES[c].cv), ...(i.flights ? [COMPETENCES.revisarIA.cv] : [])])];
  return { headline, about, cv: (cv.length ? cv : [COMPETENCES.organitzar.cv, COMPETENCES.client.cv]).slice(0, 5) };
}

function fallbackEn(i: ProfileIn): ProfileOut {
  const D = dataFor("en");
  const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  const route = i.route ? TEXT.en.route(i.route) : TEXT.en.noRoute;
  const count = i.tasks.length === 1 ? "one task" : `${i.tasks.length || "several"} tasks`;
  if (i.occ) {
    const names = i.escoNames ?? [];
    const top = names.slice(0, 2).map((k) => k.label);
    const headline = `${i.occ.titleEn} (ISCO ${i.occ.code})${top.length ? ` · ${top.join(" and ")}` : ""}${i.flights ? " · practising with AI" : ""}`;
    const about = `I do ${count} in my everyday work${i.tasks[0] ? `, such as ${i.tasks.slice(0, 2).map(lower).join(" or ")}` : ""}. ${
      top.length ? `What I bring most is knowing how to ${top.join(" and ")}.` : ""
    } ${route}`
      .replace(/\s+/g, " ")
      .trim();
    const cv = [
      ...names.map((k) => (k.knowledge ? `I have knowledge of ${k.label}` : `I can ${k.label}`)),
      ...(names.length < 2 ? i.tasks.slice(0, 3).map((t) => `I can ${lower(t)}`) : []),
      ...(i.flights ? [D.COMPETENCES.revisarIA.cv] : []),
    ];
    return { headline, about, cv: [...new Set(cv)].slice(0, 5) };
  }
  const top = i.competences.slice(0, 2).map((c) => D.COMPETENCES[c].name.toLowerCase());
  const headline = `Office administration${top.length ? ` · ${top.join(" and ")}` : ""}${i.flights ? " · practising with AI" : ""}`;
  const about = `I do ${count} of everyday office work${i.tasks[0] ? `, such as ${i.tasks.slice(0, 2).map((t) => t.toLowerCase()).join(" or ")}` : ""}. ${
    top.length ? `What I bring most is ${top.join(" and ")}.` : ""
  } ${route}`
    .replace(/\s+/g, " ")
    .trim();
  const cv = [...new Set([...i.competences.map((c) => D.COMPETENCES[c].cv), ...(i.flights ? [D.COMPETENCES.revisarIA.cv] : [])])];
  return { headline, about, cv: (cv.length ? cv : [D.COMPETENCES.organitzar.cv, D.COMPETENCES.client.cv]).slice(0, 5) };
}

export const profile: ActionSpec<"profile"> = {
  prompt: (i, lang) => (lang === "en" ? promptEn(i) : promptCa(i)),
  validate: (v, _input, lang) => (lang === "en" ? validateEn(v) : validateCa(v)),
  fallback: (i, lang) => (lang === "en" ? fallbackEn(i) : fallbackCa(i)),

  // Facts the model must not reword into invented experience: the practice sentence after a
  // flight and the chosen route. CV sentences lose their final full stop.
  complete(answer, i, lang) {
    const reviewCv = dataFor(lang).COMPETENCES.revisarIA.cv;
    const cv = i.flights && !answer.cv.includes(reviewCv) ? [...answer.cv.slice(0, 4), reviewCv] : answer.cv;
    const about = i.route ? `${answer.about} ${TEXT[lang].route(i.route)}` : answer.about;
    return { headline: answer.headline, about, cv: cv.map((c) => c.replace(/\.$/, "")) };
  },
};
