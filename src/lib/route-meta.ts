import type { Metadata } from "next";
import type { Lang, PagePath } from "./i18n";
import { pageMeta } from "./seo";

// Every page of the site and whether search engines may index it: the sitemap (app/sitemap.ts)
// and the robots meta of the client pages both read it, so they always agree. The client pages
// also keep here their title and description in both languages, which their route files in
// app/(ca) and app/(en) export: a page without its English entry fails typecheck.

type Meta = { title: string | null; description: string };

/**
 * Pages that only show the visitor's own data stay out of search results (`index: false`); the
 * others are listed in the sitemap with their relative weight.
 */
type Indexing = { index: false } | { priority: number };

/**
 * Pages whose metadata lives elsewhere, all indexed: the home page uses the site's own title and description
 * (rootMetadata, in the root layout); the legal pages and /professionals keep theirs in the page, in each language.
 */
type ServerPage = "/" | "/professionals" | "/privacitat" | "/avis-legal" | "/transparencia-ia";
type ClientPage = Exclude<PagePath, ServerPage>;

const SERVER_PAGES: Record<ServerPage, { priority: number }> = {
  "/": { priority: 1 },
  "/professionals": { priority: 0.6 },
  "/transparencia-ia": { priority: 0.4 },
  "/privacitat": { priority: 0.3 },
  "/avis-legal": { priority: 0.3 },
};

const ROUTES: Record<ClientPage, Indexing & Record<Lang, Meta>> = {
  "/punt-de-partida": {
    priority: 0.8,
    ca: {
      title: "Explica la teva feina",
      description: "Escriu què vas fer ahir a la feina i LaCabina ho converteix en una llista de tasques que tu revises i corregeixes. Sense càrrec ni registre.",
    },
    en: {
      title: "Tell us about your job",
      description: "Write what you did at work yesterday and LaCabina turns it into a list of tasks that you check and correct. No job title, no sign-up.",
    },
  },
  "/lectura": {
    index: false,
    ca: {
      title: "Com pot canviar cada tasca amb la IA",
      description: "Tasca per tasca, què diuen els estudis públics sobre com la IA pot automatitzar o ajudar el que fas, sense cap predicció sobre la teva feina.",
    },
    en: {
      title: "How AI could change each task",
      description: "Task by task, what public studies say about how AI could automate or support what you do, with no prediction about your job.",
    },
  },
  "/capital": {
    index: false,
    ca: {
      title: "Les teves competències",
      description: "Les competències que ja fas servir a la feina, extretes de les teves tasques i segellades per tu al passaport professional.",
    },
    en: {
      title: "Your skills",
      description: "The skills you already use at work, drawn from your tasks and stamped by you in your professional passport.",
    },
  },
  "/destinacio": {
    priority: 0.6,
    ca: {
      title: "On vols anar amb la teva feina",
      description: "Decideix què vols de la teva feina d'aquí a uns anys: el sentit, el ritme i el que vols aprendre. Ningú ho calcula per tu.",
    },
    en: {
      title: "Where you want to go with your job",
      description: "Decide what you want from your work in a few years' time: what matters to you, the pace and what you want to learn. Nobody works it out for you.",
    },
  },
  "/rutes": {
    priority: 0.7,
    ca: {
      title: "Rutes professionals des d'on ets",
      description: "Explora rutes realistes per créixer des de la teva feina actual, amb missions curtes, recursos de formació i cap recomanació imposada.",
    },
    en: {
      title: "Career routes from where you are",
      description: "Explore realistic routes to grow from your current job, with short missions, training resources and no recommendation imposed on you.",
    },
  },
  "/vol": {
    priority: 0.8,
    ca: {
      title: "Simulador: practica amb un copilot d'IA",
      description: "Exercicis curts per aprendre a revisar textos fets amb IA, detectar errors, protegir dades personals i donar bones instruccions.",
    },
    en: {
      title: "Simulator: practise with an AI copilot",
      description: "Short exercises to learn how to review texts written with AI, spot mistakes, protect personal data and give good instructions.",
    },
  },
  "/taller": {
    priority: 0.7,
    ca: {
      title: "Taller de pilotatge: escriu instruccions per a una IA",
      description:
        "Escriu tu la instrucció, mira què en fa un model d'IA real sobre un document d'exemple i revisa'n el resultat. Sense nota, en català i sense dades personals.",
    },
    en: {
      title: "Piloting workshop: write instructions for an AI",
      description: "Write the instruction yourself, see what a real AI model does with it on a sample document and review the result. No marks and no personal data.",
    },
  },
  "/passaport": {
    index: false,
    ca: {
      title: "El teu passaport professional",
      description: "El teu perfil professional: tasques, competències, hores de pràctica amb IA i frases per al CV o LinkedIn, en un PDF per descarregar.",
    },
    en: {
      title: "Your professional passport",
      description: "Your professional profile: tasks, skills, hours of practice with AI and sentences for your CV or LinkedIn, in a PDF you can download.",
    },
  },
  "/manual": {
    priority: 0.6,
    ca: {
      title: "Manual de vol: com funciona",
      description: "Què fa la IA a LaCabina, què no fa i què passa amb el que escrius: fonts públiques, dades al teu navegador i transparència segons el Reglament d'IA.",
    },
    en: {
      title: "Flight manual: how it works",
      description: "What AI does in LaCabina, what it doesn't do and what happens to what you write: public sources, data kept in your browser and transparency under the AI Act.",
    },
  },
  "/recursos": {
    priority: 0.7,
    ca: {
      title: "Recursos i cursos públics per formar-te",
      description:
        "Cursos, orientació professional i acreditacions públiques de Catalunya i de l'àrea metropolitana, i el servei d'ocupació de cada municipi. Comprovats a mà i en ordre alfabètic.",
    },
    en: {
      title: "Public courses and resources for training",
      description:
        "Public courses, career guidance and accreditations in Catalonia and the Barcelona metropolitan area, and the employment service of each town. Checked by hand and listed alphabetically.",
    },
  },
  "/eines-ia": {
    priority: 0.6,
    ca: {
      title: "Quina IA faig servir per a cada tasca de la feina?",
      description:
        "Actes de reunions, correus, documents llargs, fulls de càlcul, presentacions o traduccions: quines eines d'IA ho fan, sense rànquing, primer les que ja tens a la feina. Comprovat a les webs oficials.",
    },
    en: {
      title: "Which AI should I use for each task at work?",
      description:
        "Meeting minutes, emails, long documents, spreadsheets, presentations or translations: which AI tools do it, with no ranking, starting with the ones you already have at work. Checked on the official websites.",
    },
  },
};

/** Metadata of a client page, for its layout: `export const metadata = routeMeta("/manual", "en")`. */
export function routeMeta(path: ClientPage, lang: Lang): Metadata {
  const r = ROUTES[path];
  return pageMeta({ ...r[lang], path, index: "priority" in r, lang });
}

/** Every page search engines may index, by its Catalan path, with its weight in the sitemap. */
export function indexedPages(): { path: PagePath; priority: number }[] {
  const all: [PagePath, Indexing][] = [...Object.entries(SERVER_PAGES), ...Object.entries(ROUTES)] as [PagePath, Indexing][];
  return all.flatMap(([path, r]) => ("priority" in r ? [{ path, priority: r.priority }] : []));
}
