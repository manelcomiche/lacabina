// English version of ../empresa.ts (business, administration and sales professionals and
// associates, ISCO 24 and 33, and the fallback for managers and other professionals). Same
// structure as the Catalan object (see ../shape.ts). Every company and figure is made up.

import type { Family } from "../types";

export const EMPRESA_EN: Family = {
  id: "empresa",
  name: "Management, sales and business professionals",
  examples: "sales staff, business administration specialists, human resources, marketing, senior management",
  isco: ["24", "33"],
  flights: [
    {
      id: "f-empresa-pressupost",
      title: "Proposal to a client",
      task: "Prepare a price proposal",
      brief: "A client wants a training day. The copilot has drafted the proposal from your notes. Would you send it?",
      notesTitle: "Your notes from the meeting",
      notes: [
        "Client: Bodegues Serra, SL",
        "2 training sessions of 4 h for 18 people",
        "Price: €1,400.00 + VAT · 5% discount approved by management",
        "Payment: 50% on signing and 50% when the training ends",
        "Proposal valid for: 30 days",
        "Dates: January 2027, to be agreed with the client",
      ],
      draftTitle: "PRICE PROPOSAL · TRAINING DAY",
      slots: [
        {
          text: "Proposal for Bodegues Serra, SL: 2 training sessions of 4 hours for 18 people.",
          keep: ["Bodegues Serra"],
          matters: "An accepted proposal is a contract: the client can demand everything it says.",
          yours: "Defining the scope: what is included and what is not.",
          wrong: [
            { text: "Proposal for Bodegues Serra, SL: 3 training sessions of 4 hours for 18 people.", error: "There are 2 sessions. With an extra session, the client will expect work the price does not cover.", kind: "xifra", keep: ["Bodegues Serra"] },
            {
              text: "Proposal for Bodegues Serra, SL: 2 training sessions of 4 hours for 18 people, with materials and lunch included.",
              error: "Neither the materials nor lunch are part of the request. The copilot fills out proposals with what usually appears in others, and the client will expect it.",
              kind: "invencio",
              keep: ["Bodegues Serra", "lunch"],
            },
          ],
        },
        {
          text: "Price: €1,400.00 + VAT.",
          matters: "The written price is the one the client will accept, and it cannot be raised afterwards.",
          yours: "Setting the price using the rates and with whoever can approve it.",
          wrong: [
            { text: "Price: €1,400.00, VAT included.", error: "It is €1,400.00 plus VAT. With “VAT included”, the company loses 21% at a stroke: €294.", kind: "matis", keep: ["included"] },
            { text: "Price: €14,000.00 + VAT.", error: "The price is €1,400.00. One extra zero and the client will not even finish reading the proposal.", kind: "xifra", keep: ["VAT"] },
          ],
        },
        {
          text: "5% discount approved by management: total €1,330.00 + VAT.",
          keep: ["management"],
          matters: "Discounts have a limit that someone with responsibility decides.",
          yours: "Calculating the total with the spreadsheet and having the approval in writing.",
          wrong: [
            {
              text: "10% discount approved by management: total €1,260.00 + VAT.",
              error: "Management approved 5%. The copilot has doubled the discount and recalculated the total: now the proposal commits to a discount nobody has authorised.",
              kind: "decisio",
              keep: ["management"],
            },
            { text: "5% discount approved by management: total €1,300.00 + VAT.", error: "5% off €1,400 leaves a total of €1,330.00, not €1,300.00. The copilot writes round figures that look right.", kind: "xifra", keep: ["management"] },
          ],
        },
        {
          text: "Payment: 50% on signing the proposal and 50% when the training ends.",
          keep: ["signing"],
          matters: "Payment terms affect the whole company's cash flow.",
          yours: "Negotiating the terms and knowing how far you can give way.",
          wrong: [
            { text: "Payment: 100% when the training ends.", error: "Payment is half and half. Changing the payment terms is a decision for the company, not the copilot.", kind: "decisio", keep: ["ends"] },
            { text: "Payment: 50% on signing the proposal and 50% at 90 days.", error: "The second 50% is collected when the training ends, not at 90 days. Three more months of waiting is a loan nobody has decided to make.", kind: "data", keep: ["signing"] },
          ],
        },
        {
          text: "Proposal valid for: 30 days.",
          keep: ["valid"],
          matters: "The validity period protects the company if costs change.",
          yours: "Deciding how long prices are held.",
          wrong: [{ text: "Proposal valid for: 6 months.", error: "The proposal is valid for 30 days. If the client accepts it in six months' time, the prices may no longer hold.", kind: "matis", keep: ["months"] }],
        },
        {
          text: "Dates: January 2027, to be agreed with the client.",
          keep: ["to be agreed"],
          matters: "A date put in writing becomes a commitment.",
          yours: "Agreeing the dates with the client and with the team that will deliver the training.",
          wrong: [
            { text: "Dates: Wednesday 13 and Thursday 14 January 2027.", error: "The dates still have to be agreed with the client. The copilot has picked some days and now the client will count on them.", kind: "invencio", keep: ["Wednesday"] },
          ],
        },
      ],
      tip: "Give the AI the scope, the prices and the approved terms, and ask: “Do not add services, discounts or dates that are not here, and do not recalculate any amount”.",
      practised: ["revisarIA", "negociacio", "criteri"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Summarise a 30-page report in one page for senior management", lane: "ia", why: "Summarising is a strength of AI. Check the figures in the summary are the ones in the report." },
    { task: "Write up the notes from a meeting with a client", lane: "ia", why: "Sorting notes is quick. Check it has not turned a comment into a commitment." },
    { task: "Suggest titles for a presentation", lane: "ia", why: "Generating options is easy for AI; you choose the one that fits." },
    { task: "Analyse the open answers in a satisfaction survey", lane: "junts", why: "AI can group themes; you check it does not invent trends and that the answers are anonymous." },
    { task: "Write a job advert", lane: "junts", why: "AI does the draft; you make sure there are no discriminatory requirements (age, gender, origin)." },
    { task: "Prepare your arguments for a meeting with a difficult client", lane: "junts", why: "AI can be your sparring partner; you decide the strategy and what can be conceded." },
    { task: "Decide which candidate goes through to the next stage of a selection process", lane: "jo", why: "Using AI to choose people in recruitment is high-risk under the AI Act. The decision is human and must be explainable." },
    { task: "Set the final price of an offer for an important client", lane: "jo", why: "It is a decision with consequences for the company and for the relationship with the client." },
    { task: "Tell a client you will not be able to meet a deadline", lane: "jo", why: "Bad news is given in person and with a proposal: it is about the relationship and responsibility." },
  ],
  prompts: [
    {
      task: "You want a summary of a long report for senior management.",
      options: [
        {
          text: "Summarise this report in 5 points for senior management. Copy the figures exactly as they appear in the document, give the page for each one and do not calculate new ones.",
          best: true,
          why: "Format, audience and traceability: you can check each figure on its page.",
        },
        { text: "Give me a punchy executive summary.", why: "“Punchy” invites exaggeration; without instructions about the figures, it may invent some." },
        { text: "Summarise it and add your recommendations.", why: "Recommendations mixed into the summary mean you will not know what the report says and what the AI says." },
      ],
    },
    {
      task: "You have to prepare a job advert for a vacancy.",
      options: [
        { text: "Write an advert to attract the best man for the job, young and dynamic.", why: "“Young” discriminates by age and “the best man” leaves out half of the people. The AI reproduces these biases if you ask for them." },
        {
          text: "Write an advert with these duties and requirements [you paste the list]. Use gender-neutral language and do not add requirements that are not there.",
          best: true,
          why: "Content decided by you, inclusive language and no invented requirements.",
        },
        { text: "Write a job advert for an administrative post.", why: "Too vague: it will invent duties, requirements and conditions." },
      ],
    },
    {
      task: "You want to prepare a price negotiation with a supplier.",
      options: [
        {
          text: "Give me a list of possible questions and objections for a price negotiation with a transport supplier. Do not use data from any real company; I will add the figures myself.",
          best: true,
          why: "The AI helps you prepare without receiving confidential information; the strategy is yours.",
        },
        { text: "I am pasting the whole contract with the agreed price: how can I put pressure on them?", why: "A contract with agreed prices is confidential information belonging to two companies." },
        { text: "Write to the supplier telling them to cut their prices by 20% or we will switch supplier.", why: "The AI should not negotiate for you or make threats the company has not decided on." },
      ],
    },
  ],
};
