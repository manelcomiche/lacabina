// English version of ../general.ts: simulator content for occupations without a family of their
// own (agriculture, armed forces, unknown codes). Same structure as the Catalan pools (see ../shape.ts).

import type { PromptRound, TowerCard } from "../types";

export const GENERAL_TOWER_EN: TowerCard[] = [
  { task: "Summarise a long document you have been given", lane: "ia", why: "Summarising is a strength of AI. Check the dates and figures are the ones in the document." },
  { task: "Correct the spelling of a notice", lane: "ia", why: "Easy for AI and easy to check." },
  { task: "Translate a simple message", lane: "ia", why: "AI translates short texts well. Read it before sending it." },
  { task: "Write an email asking for a change of working hours", lane: "junts", why: "AI does the draft; you decide the reason and the tone." },
  { task: "Find out how an official procedure works", lane: "junts", why: "AI points you in the right direction, but it can get requirements or deadlines wrong: check on the official website." },
  { task: "Decide how to deal with an angry person", lane: "jo", why: "Listening and calming someone down take judgement and presence." },
  { task: "Tell the team you made a mistake", lane: "jo", why: "Owning up to a mistake is about relationships and trust: it is not delegated." },
  { task: "Paste colleagues' or customers' personal data into the AI", lane: "jo", why: "Personal data does not get pasted into an AI tool: if you need to, describe the case without names." },
];

export const GENERAL_PROMPTS_EN: PromptRound[] = [
  {
    task: "You want to understand how to ask for leave at work.",
    options: [
      { text: "Do the procedure for me.", why: "The AI cannot do the procedure for you, and it may invent the steps." },
      {
        text: "Explain in 5 steps how leave for personal matters is normally requested and tell me where to check what my collective agreement says. If you are not sure, say so.",
        best: true,
        why: "An explanation to point you in the right direction and the source to check it: the collective agreement is what counts.",
      },
      { text: "What rights do I have at work?", why: "Too broad: the answer will be generic and may not apply to you." },
    ],
  },
  {
    task: "You want to write to your manager to ask for a day off.",
    options: [
      {
        text: "Write a short, friendly message asking for Friday 18/12 off for a personal matter. Do not explain the reason.",
        best: true,
        why: "The exact day, the tone and no personal details that are not needed.",
      },
      { text: "Write a convincing message so she cannot say no.", why: "The AI may exaggerate or invent reasons." },
      { text: "Write a message explaining that I have an appointment with the psychiatrist.", why: "A piece of health data you do not need to give the AI, or your employer either." },
    ],
  },
  {
    task: "You want to summarise a long document you have been sent.",
    options: [
      { text: "Summarise it.", why: "It will work, but you will not know what it has left out." },
      {
        text: "Summarise this document in 5 points, copy the figures and dates exactly as they appear and mark anything unclear with [?].",
        best: true,
        why: "A fixed format, figures left intact and doubts marked.",
      },
      { text: "Summarise it and tell me what I have to do.", why: "What you have to do is your decision: the AI does not know your job." },
    ],
  },
];
