import type { PostSource } from "../types";

// English version of ../ca/que-no-fa-lacabina.ts. Based on /privacitat, /transparencia-ia and
// fase3/guia-orientadors/guia-orientadors.md (section 2). Nothing here may promise more than
// those pages: keep both language versions in sync with them.

export const post: PostSource = {
  key: "what-lacabina-does-not-do",
  lang: "en",
  slug: "what-lacabina-does-not-do",
  title: "What LaCabina does not do",
  description:
    "No accounts, no marks or rankings, your journey on your device and no figure calculated by an AI. What LaCabina does not do, and what leaves your browser.",
  date: "2026-12-05",
  updated: "2026-12-05",
  author: "Manel Comiche",
  tags: ["privacy", "transparency", "AI Act"],
  body: [
    {
      type: "p",
      text: "When a tool talks about AI and your job, it is reasonable to ask what it does with you and with what you write in it. Here is what LaCabina does not do. These are not promises for the future: they are design decisions, and they are technically built into the tool that is already working.",
    },
    { type: "h2", text: "It does not ask you for an account" },
    {
      type: "p",
      text: "You do not need to sign up or install anything. It does not ask for your email, employer, age or CV, and your name is optional. There are no accounts, no access for organisations and no public links: there is no way for a third party to see what you have done.",
    },
    { type: "h2", text: "It does not score you or compare you" },
    {
      type: "list",
      items: [
        "There are no marks, levels or rankings of people.",
        "The simulator and workshop exercises give no mark, pass or certificate.",
        "Routes to other occupations are listed in alphabetical order: a route is not a recommendation, and the tool does not tell you which one is “the best”.",
        "It does not look for job vacancies or match you with any employer.",
        "It does not ask for or infer your gender, age, health or origin, and does not use them to calculate anything.",
      ],
    },
    { type: "h2", text: "It does not predict your future" },
    {
      type: "p",
      text: [
        "The cockpit readings are public estimates about ",
        { b: "tasks" },
        ", not predictions about you or your job. LaCabina does not tell you whether you will lose your job, and no screen ends in a diagnosis.",
      ],
    },
    { type: "h2", text: "It does not keep your journey" },
    {
      type: "p",
      text: "Everything you do on the journey (tasks, skills, destination, route, logbook and profile) is saved only in your browser. LaCabina has no copy of it. You can download it or delete it all from the passport, with “Delete everything”. There are no cookies, advertising or third-party analytics.",
    },
    { type: "p", text: "What does leave your device, and when:" },
    {
      type: "list",
      items: [
        [
          { b: "The text you send to the copilot," },
          " only when you press one of its buttons. Before it is sent you see what will be sent, and names, email addresses, phone numbers, ID numbers (DNI), IBANs and addresses are hidden. The LaCabina server does not save it.",
        ],
        [
          { b: "The code of your occupation," },
          " if you have chosen one (for example, 5131), so that the server can add the public tasks and skills of that occupation.",
        ],
        [
          { b: "Anonymous counters," },
          " to measure whether the tool works: each event adds 1 to a counter for the day, without any text, name, identifier, IP address or time, and of the occupation only the first digit of the code. You can switch them off in the ",
          { text: "privacy policy", href: "/privacitat#comptadors" },
          ", and nothing is counted on the example journey or if your browser asks not to be tracked.",
        ],
      ],
    },
    { type: "h2", text: "The copilot's text is processed in Europe" },
    {
      type: "p",
      text: "The copilot runs on open language models from third parties (DeepSeek, GLM and Qwen) that Munito AI runs on servers in the European Union, without keeping the texts or using them to train models. LaCabina does not train or modify them. The copilot's texts are processed in the European Economic Area.",
    },
    {
      type: "p",
      text: "To be precise: the website goes through Cloudflare, a US company, which protects it from attacks. Requests pass through it on their way to the server, but are not stored there. If it ever had to access data from outside the EEA, it would do so with the safeguards provided for in the GDPR.",
    },
    { type: "h2", text: "No figure is calculated by an AI" },
    {
      type: "list",
      items: [
        [
          { b: "The exposure readings" },
          " come from public sources pinned to a version: the ILO (Working Paper 140, 2025), Eloundou et al. (2024) for the pilot occupation, and the European ESCO classification v1.2.1. Each reading shows its source.",
        ],
        [{ b: "The skills and the routes" }, " come from ESCO with a fixed rule, explained on the routes screen."],
        [{ b: "The mistakes in the exercises" }, " come from a repertoire reviewed by hand. The AI only rewords their text."],
        [
          { b: "The copilot" },
          " understands what you write, explains and drafts. Each answer is checked before it is shown (format, the language of the page and no invented data); if it does not pass the check, another model is tried or a prepared answer is used.",
        ],
      ],
    },
    { type: "h2", text: "It does not replace anyone" },
    {
      type: "p",
      text: "LaCabina does not replace career guidance: it is a first step or a support, not a diagnosis. It gives no results to employers or public services, and it must not be used to select, assess or make decisions about workers.",
    },
    {
      type: "callout",
      title: "And the limits",
      text: "AI models make mistakes: they can leave things out, make things up or write with errors, and the filter that hides personal data does not catch all of it. Always check what the copilot suggests, and do not write anything confidential in it.",
    },
    {
      type: "p",
      text: [
        "The details are in the ",
        { text: "privacy policy", href: "/privacitat" },
        ", the sheet on ",
        { text: "how AI is used", href: "/transparencia-ia" },
        " and the ",
        { text: "page for guidance professionals", href: "/professionals" },
        ", where you can download the guide as a PDF (in Catalan).",
      ],
    },
    {
      type: "stage",
      href: "/",
      label: "Try it without signing up",
      text: "A journey of about 20 minutes, at your own pace. What you do stays on your device.",
    },
  ],
  disclosure: "Text written with the help of AI and reviewed by the owner.",
};
