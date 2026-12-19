import type { PostSource } from "../types";

// English version of ../ca/per-que-el-copilot-sequivoca.ts. Examples are copied verbatim from
// src/lib/flights/en/administracio.ts (flights "Meeting minutes", "Invoice record" and "Reply to
// a customer"). Counts per kind are the output of scripts/check-flights.mjs on 05/12/2026 (the
// English repertoire mirrors the Catalan one): update both posts if the repertoire changes.

export const post: PostSource = {
  key: "copilot-mistakes",
  lang: "en",
  slug: "why-the-copilot-gets-things-wrong",
  title: "Why the copilot gets things wrong (and how to spot it)",
  description:
    "The seven types of mistake LaCabina plants in its practice flights, with real examples, and how to find them before you send a text written with AI.",
  date: "2026-12-05",
  updated: "2026-12-05",
  author: "Manel Comiche",
  tags: ["copilot", "checking AI", "simulator"],
  body: [
    {
      type: "p",
      text: "An AI copilot writes texts that sound good, and that is exactly the problem: a well-worded mistake goes unnoticed. In LaCabina's simulator, the practice flights train one very specific thing: reading a draft written with AI and finding what does not match the original information.",
    },
    { type: "h2", text: "Why it happens" },
    {
      type: "p",
      text: "A language model writes the text that seems most likely to it, based on everything it has read before. When a piece of information is missing, it often fills it in with something plausible instead of leaving it blank. And when it has to put in a number, it writes it: it does not calculate it. The explanations in the flights sum it up like this:",
    },
    {
      type: "quote",
      text: "The copilot does not calculate: it writes plausible figures.",
      source: "Explanation of a mistake in the “Invoice record” flight, in LaCabina's simulator.",
    },
    {
      type: "quote",
      text: "The copilot fills lists with whatever usually appears in other minutes.",
      source: "Explanation of a mistake in the “Meeting minutes” flight, in LaCabina's simulator.",
    },
    {
      type: "p",
      text: "It is not bad faith or a fault: it is how the tool works. That is why a copilot's text is a draft, and the person who knows the case is the one who can check it.",
    },
    { type: "h2", text: "The seven types of mistake in the flights" },
    {
      type: "p",
      text: "The mistakes in the flights are not invented live by the AI. They come from a repertoire written and reviewed by hand: each flight picks three at random, and the copilot can only reword their text. Before it is shown, the reworded text is checked to make sure it keeps the figures and keywords. Each mistake has a type:",
    },
    {
      type: "figure",
      caption: "Mistakes planted in LaCabina's practice flights, by type: 176 variants in 17 flights, for 13 families of occupations.",
      table: {
        head: ["Type", "What the copilot does", "Variants"],
        rows: [
          ["Invention", "Adds a detail, a person, an amount or a cause that appears nowhere", "38"],
          ["Date", "Changes a day, a time, a month or a year, or the day of the week", "34"],
          ["Figure", "Swaps digits, adds up what it should not, or puts a correct figure in the wrong box", "33"],
          ["Nuance", "Changes a word that changes the meaning, or turns a warning into a fact", "29"],
          ["Decision", "Turns a comment into an agreement or adds a commitment nobody has made", "20"],
          ["Omission", "Leaves out a person, a step or a detail that was needed", "14"],
          ["Recipient", "Addresses the text or a document to the wrong person", "8"],
        ],
        numeric: [2],
      },
      source: "Repertoire of LaCabina's practice flights, count of 5 December 2026.",
    },
    { type: "h2", text: "Three real examples" },
    {
      type: "p",
      text: "These three cases come from the administration and office work flight, exactly as they are in the repertoire: what the notes said, what the copilot wrote and the explanation the flight gives.",
    },
    { type: "h3", text: "A decision nobody made" },
    {
      type: "list",
      items: [
        [{ b: "The notes:" }, " “Change of paper supplier: discussed, nothing decided”"],
        [{ b: "The copilot's minutes:" }, " “It is agreed to change paper supplier from next month.”"],
        [
          { b: "The explanation:" },
          " “It was only discussed, not agreed. Turning a comment into an agreement is the most dangerous mistake in minutes.”",
        ],
      ],
    },
    { type: "h3", text: "A figure that looks right" },
    {
      type: "list",
      items: [
        [{ b: "The invoice:" }, " “Taxable base: €250.00”, “VAT 21%: €52.50”, “Total: €302.50”"],
        [{ b: "The copilot's record:" }, " “Total: €320.50”"],
        [{ b: "The explanation:" }, " “250.00 + 52.50 = €302.50. The copilot does not calculate: it writes plausible figures.”"],
      ],
    },
    { type: "h3", text: "A word that changes the deadline" },
    {
      type: "list",
      items: [
        [{ b: "What you know about the case:" }, " “It will reach her account in 3–5 working days”"],
        [{ b: "The copilot's reply:" }, " “You will receive it in your account within 3 to 5 calendar days.”"],
        [{ b: "The explanation:" }, " “They are working days, not calendar days: the copilot has changed a word that changes the real deadline.”"],
      ],
    },
    { type: "h2", text: "How to spot it at work" },
    {
      type: "list",
      items: [
        [{ b: "Compare with the source, not with your memory." }, " Dates, amounts and document numbers, against the notes, the invoice or the invoicing software."],
        [{ b: "Calculations belong in the spreadsheet." }, " If the text includes a sum, a percentage or a deadline in days, redo it with a tool that calculates."],
        [{ b: "Look for what does not belong." }, " Attendees, tasks, discounts or deadlines that were not in the notes are usually inventions."],
        [{ b: "Read the verbs." }, " “It is agreed”, “are paid” or “we will call you” commit someone: check that someone actually decided it."],
        [{ b: "Date and day of the week, together." }, " If they do not match on the calendar, one of the two is wrong."],
        [{ b: "Check who it goes to." }, " A document sent to the wrong person cannot be unsent."],
      ],
    },
    {
      type: "p",
      text: "It also helps to ask the copilot not to fill in the gaps. The minutes flight ends with this tip:",
    },
    {
      type: "quote",
      text: "Do not add anything that is not in the notes, and mark anything unclear with [?]",
      source: "Tip from the “Meeting minutes” flight, in LaCabina's simulator.",
    },
    {
      type: "callout",
      title: "No marks",
      text: "The practice flights give no mark, pass or certificate. They are there to build the habit of checking, and the report after each flight explains why the mistake matters in that job and what is still yours to do.",
    },
    {
      type: "stage",
      href: "/vol",
      label: "Take a practice flight",
      text: "Check a copilot draft with situations from your family of occupations and mark what does not add up.",
    },
  ],
  disclosure: "Text written with the help of AI and reviewed by the owner.",
};
