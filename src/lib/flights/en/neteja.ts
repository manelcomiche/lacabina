// Family: cleaning and related elementary work (ISCO 91 and 96). English version of ../neteja.ts:
// same structure, ids, figures and dates. Every place and time is made up.

import type { Family } from "../types";

export const NETEJA_EN: Family = {
  id: "neteja",
  name: "Cleaning and maintenance",
  examples: "office and building cleaning, domestic cleaning, laundry, refuse collection",
  isco: ["91", "96"],
  flights: [
    {
      id: "f-neteja-torn",
      title: "Shift handover sheet",
      task: "Leave the shift sheet for the next team",
      brief: "You are finishing the night shift. The copilot has written up your notes for the supervisor and the morning shift. Would you leave them like this?",
      notesTitle: "Your shift notes",
      notes: [
        "Thursday 17/12/2026 · night shift · offices, floors 1 and 2",
        "Floor 2 toilets: there was no soap; restocked",
        "Meeting room 4: stain on the carpet, will not come out with the usual product; the supervisor needs to be told",
        "Floor 1 corridor: broken window, marked off with tape; supervisor told by phone",
        "Entrance hall mopped at 5.30 am; wet floor sign put out",
        "Toilets: usual disinfectant. Never mix bleach and ammonia",
        "10 large rubbish bags left",
      ],
      draftTitle: "SHIFT SHEET · OFFICE CLEANING",
      slots: [
        {
          text: "Floor 2 toilets: there was no soap; it has been restocked.",
          keep: ["soap", "restocked"],
          matters: "The shift sheet is read by whoever comes next: if it says the opposite of what you did, work gets done twice or not at all.",
          yours: "Writing down what you did, exactly as you did it.",
          wrong: [
            { text: "Floor 1 toilets: there was no soap; it has been restocked.", error: "It was floor 2. The next shift will check the wrong floor.", kind: "xifra", keep: ["soap"] },
            { text: "Floor 2 toilets: there was no soap; it needs restocking.", error: "It has already been restocked. Saying it is pending makes someone waste time or order refills that are not needed.", kind: "matis", keep: ["needs restocking"] },
          ],
        },
        {
          text: "Meeting room 4: stain on the carpet that will not come out with the usual product. The supervisor needs to be told.",
          keep: ["carpet", "supervisor"],
          matters: "Knowing what has not worked stops someone from trying products that could damage the material.",
          yours: "Knowing when a problem is beyond what you can fix, and who needs to know.",
          wrong: [
            { text: "Meeting room 4: stain on the carpet, removed with bleach.", error: "The stain did not come out and nobody used bleach. Bleach can discolour the carpet: if someone reads this, they may use it.", kind: "invencio", keep: ["bleach"] },
            { text: "Meeting room 4: stain on the carpet that will not come out with the usual product.", error: "The note to tell the supervisor is missing. If it is not written down, nobody will decide how to deal with the stain.", kind: "omissio", keep: ["carpet"] },
          ],
        },
        {
          text: "Floor 1 corridor: broken window, marked off with tape; the supervisor has been told.",
          keep: ["window", "tape"],
          matters: "A hazard must stay clearly in writing until someone deals with it.",
          yours: "Marking off the hazard and telling whoever has to deal with it.",
          wrong: [
            { text: "Floor 1 corridor: broken window, already repaired.", error: "It is not repaired: it is marked off and pending. If the sheet says it is fixed, nobody will get it fixed and someone could cut themselves.", kind: "matis", keep: ["repaired"] },
            { text: "Floor 1 corridor: broken window; the glazier has been called to come tomorrow.", error: "Nobody has called a glazier: the supervisor has been told, and she is the one who decides. The copilot is making up jobs nobody has ordered.", kind: "decisio", keep: ["glazier"] },
          ],
        },
        {
          text: "Entrance hall: floor mopped at 5.30 am; wet floor sign put out.",
          keep: ["sign"],
          matters: "A wet floor with no sign is one of the most common causes of falls at work.",
          yours: "Putting the sign out and taking it away at the right moment.",
          wrong: [
            { text: "Entrance hall: floor mopped at 7.30 am; wet floor sign put out.", error: "It was mopped at 5.30 am. The time tells people when the sign can be removed: with the time changed, someone may remove it while the floor is wet, or leave it out all morning.", kind: "data", keep: ["sign"] },
            { text: "Entrance hall: floor mopped at 5.30 am.", error: "It no longer says the wet floor sign was put out. That sign is what protects the first people who come in.", kind: "omissio", keep: ["mopped"] },
          ],
        },
        {
          text: "Toilets: usual disinfectant. Reminder: never mix bleach and ammonia.",
          keep: ["ammonia"],
          matters: "Mixing cleaning products can poison the person cleaning and whoever comes in afterwards.",
          yours: "Following the products' safety data sheets, not what an AI suggests.",
          wrong: [
            {
              text: "Toilets: usual disinfectant mixed with bleach and ammonia to disinfect better.",
              error: "Bleach and ammonia must never be mixed: they give off toxic gases. It is the most dangerous error on the sheet, even if it sounds like “cleaning better”.",
              kind: "invencio",
              keep: ["ammonia", "mixed"],
            },
          ],
        },
        {
          text: "Supplies running low: 10 large rubbish bags left.",
          keep: ["bags"],
          matters: "The supplies order depends on what the shift sheet says.",
          yours: "Letting people know what is running out before it runs out.",
          wrong: [
            { text: "Supplies running low: 100 large rubbish bags left.", error: "There are 10 left. With 100 on the sheet, nobody will order more and Monday's shift will run out.", kind: "xifra", keep: ["bags"] },
            { text: "Supplies: 50 large rubbish bags have been bought.", error: "Nobody has bought anything: they are only running low. The copilot has turned a need into a purchase already made.", kind: "decisio", keep: ["bought"] },
          ],
        },
      ],
      tip: "If you write up your shift notes with AI, ask it: “Do not change floors, times or quantities, and do not say something is done unless the notes say so”. And for products, always go by the safety data sheet.",
      practised: ["revisarIA", "incidencies", "organitzar"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Make a grid to tick off the tasks on each floor", lane: "ia", why: "A simple format AI does well; you add the real tasks." },
    { task: "Write the message saying supplies are running low", lane: "ia", why: "A short message: you add what is missing and how much is left." },
    { task: "Summarise the week's incidents for the supervisor", lane: "ia", why: "Putting notes in order is easy. Check that no outstanding hazard has been lost." },
    { task: "Translate the products' safety rules into another language", lane: "junts", why: "AI translates well, but for safety always compare it with the original data sheet." },
    { task: "Prepare the cleaning plan for a new office", lane: "junts", why: "AI suggests a structure; you know how long each job really takes." },
    { task: "Decide which product to use on a stain you do not recognise", lane: "jo", why: "You check the product's data sheet and the material's label, or ask the supervisor." },
    { task: "Decide whether an area is safe to work in (broken glass, slippery floor)", lane: "jo", why: "Safety is judged by the person who is there." },
    { task: "Report an accident or something unusual during the shift", lane: "jo", why: "It is done there and then, to the right person, following the protocol." },
  ],
  prompts: [
    {
      task: "You want to know how to get a stain out of the carpet.",
      options: [
        { text: "Give me the strongest mix of products to remove any stain.", why: "Mixing products can give off toxic gases, and an AI may suggest it with complete confidence." },
        {
          text: "What methods are usually used to remove a coffee stain from a carpet? Tell me what I should check on the product's data sheet and the carpet's label before trying anything.",
          best: true,
          why: "You use AI to get your bearings, and the product's data sheet is the source of truth.",
        },
        { text: "How do I get a stain out?", why: "Too vague: it does not know what the stain is or what the material is." },
      ],
    },
    {
      task: "You want to pass the shift's incidents on to the supervisor.",
      options: [
        {
          text: "Arrange these notes into a list with the place, what is happening and whether anything has already been done. Do not add anything or change the times.",
          best: true,
          why: "A clear format and nothing made up.",
        },
        { text: "Write a complete report of the shift.", why: "“Complete” invites it to fill the gaps with things that did not happen." },
        { text: "Write that everything went well.", why: "It would hide incidents that someone needs to deal with." },
      ],
    },
    {
      task: "You want to understand the safety data sheet for a new product.",
      options: [
        { text: "Is this product dangerous?", why: "Without the data sheet, the AI will guess." },
        { text: "Summarise the data sheet for me in one line.", why: "In one line, the important warnings get lost." },
        {
          text: "Explain the warnings on this safety data sheet in simple words [you paste the sheet]: what protective equipment to use and what it must not be mixed with. Tell me which section each point comes from.",
          best: true,
          why: "A clear explanation with a reference to the section: you can check it.",
        },
      ],
    },
  ],
};
