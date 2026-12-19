// English version of ../salut.ts (health professionals and associate professionals, ISCO 22 and
// 32). Same structure as the Catalan object (see ../shape.ts). On purpose there is no diagnosis,
// dose or clinical instruction here: the flight is an organisational notice, and the only health
// data in it is an example of what must never be passed to an AI tool. Every centre, date and
// number is made up.

import type { Family } from "../types";

export const SALUT_EN: Family = {
  id: "salut",
  name: "Health",
  examples: "nursing, medicine, pharmacy, health technicians, physiotherapy",
  isco: ["22", "32"],
  flights: [
    {
      id: "f-salut-avis",
      title: "Notice to patients",
      task: "Announce an organisational change at the centre",
      brief: "There will be building work at the centre and you have to put up a notice. The copilot has drafted it. Would you put it up like this?",
      notesTitle: "What the centre's management has decided",
      notes: [
        "Building work on the ground floor: from Monday 11/1/2027 to Friday 29/1/2027",
        "Nursing appointments move to the 1st floor, room 4",
        "Opening hours do not change: from 8:00 to 15:00",
        "Appointments already made are kept",
        "To change an appointment: the centre's phone number or the online appointments website",
        "List of patients with appointments on those days: do NOT paste it into the AI (it is health data)",
      ],
      draftTitle: "NOTICE TO THE CENTRE'S PATIENTS",
      slots: [
        {
          text: "From Monday 11 to Friday 29 January 2027 there will be building work on the ground floor.",
          keep: ["building work"],
          matters: "A wrong notice at a health centre means some people will not come to an appointment they need.",
          yours: "Checking the dates and the scope with the centre's management.",
          wrong: [
            { text: "From Monday 18 to Friday 29 January 2027 there will be building work on the ground floor.", error: "The work starts on Monday 11/1. Anyone with an appointment in the first week will go to the ground floor and find it closed.", kind: "data", keep: ["building work"] },
            { text: "From Monday 11 to Friday 29 January 2027 the centre will be closed for building work.", error: "The centre does not close: only the floor changes. A notice like this will make many people miss an appointment they actually had.", kind: "matis", keep: ["closed"] },
          ],
        },
        {
          text: "Nursing appointments will take place on the 1st floor, room 4.",
          keep: ["Nursing"],
          matters: "People who come to the centre are often in pain, in a hurry or have limited mobility: every direction must be exact.",
          yours: "Knowing how the centre is organised and where each service is.",
          wrong: [
            { text: "Nursing appointments will take place on the 2nd floor, room 4.", error: "It is on the 1st floor. With the wrong floor, people with reduced mobility will make an extra trip for nothing.", kind: "xifra", keep: ["Nursing"] },
            { text: "Nursing and family medicine appointments will take place on the 1st floor, room 4.", error: "Only nursing appointments are moving. The copilot has extended the change to a service that is not moving.", kind: "invencio", keep: ["medicine"] },
          ],
        },
        {
          text: "Opening hours do not change: from 8:00 to 15:00.",
          keep: ["hours"],
          matters: "A health service's opening hours shape how people arrange to get there.",
          yours: "Confirming the hours with whoever organises the service.",
          wrong: [{ text: "Opening hours are changing: from 9:00 to 14:00.", error: "The hours stay from 8:00 to 15:00. Invented shorter hours will lead some people not to ask for an appointment.", kind: "matis", keep: ["changing"] }],
        },
        {
          text: "Appointments already made are kept: no action needed.",
          keep: ["kept"],
          matters: "People arrange their work, their transport and who comes with them based on this notice.",
          yours: "Deciding which alternatives the centre offers.",
          wrong: [
            { text: "Appointments already made are cancelled: you need to book a new one.", error: "Appointments are kept. Saying they are cancelled would cause hundreds of calls and missed appointments.", kind: "matis", keep: ["cancelled"] },
            { text: "Appointments already made are kept; if you cannot come, the visit will take place at your home.", error: "Nobody has decided to do home visits. The copilot has added a service the centre cannot offer to everyone.", kind: "decisio", keep: ["home"] },
          ],
        },
        {
          text: "To change an appointment, call the centre or use the online appointments website.",
          keep: ["appointments website"],
          matters: "The ways to change an appointment are what prevent queues and missed visits.",
          yours: "Knowing which channels really work.",
          wrong: [
            { text: "To change an appointment, come to the centre's front desk.", error: "The phone and the website are missing. Making people come to the desk, in the middle of building work, just to change an appointment is the opposite of what is needed.", kind: "omissio", keep: ["front desk"] },
          ],
        },
        {
          text: "Thank you for your understanding. The centre team.",
          keep: ["understanding"],
          matters: "Health data is among the most protected data (GDPR, Article 9): it cannot appear in a notice or leave the clinical system.",
          yours: "Deciding which data leaves the system: to write a notice, none.",
          wrong: [
            {
              text: "Dear patient with diabetes: thank you for your understanding. The centre team.",
              error: "A general notice cannot mention any illness: it reveals health data about whoever reads it. And the list of patients in the notes must never be pasted into an AI tool.",
              kind: "invencio",
              keep: ["diabetes"],
            },
          ],
        },
      ],
      tip: "To write notices with AI you need no patient data: give it only the organisational changes (dates, place, hours, how to change an appointment) and ask: “Plain language and nothing that is not here”.",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Tidy up a poster with the centre's opening hours", lane: "ia", why: "A short, predictable text. You check the hours are right." },
    { task: "Put the ward's supplies order into a table", lane: "ia", why: "Mechanical work. Check the quantities against the original order." },
    { task: "Draft the email inviting the team to a training session", lane: "ia", why: "A routine email: you add the date, the place and who has to attend." },
    { task: "Translate an administrative notice (opening hours and documents to bring) into other languages", lane: "junts", why: "AI translates simple texts well, but it is worth having someone who speaks the language check it before putting it up." },
    { task: "Summarise a scientific article to prepare a session", lane: "junts", why: "AI helps you read; you compare the summary with the article, because it can confuse results." },
    { task: "Prepare an information sheet on healthy habits for the waiting room", lane: "junts", why: "AI writes; the content must be validated by professionals using official sources." },
    { task: "Decide the order in which people arriving at the emergency department are seen", lane: "jo", why: "It is clinical judgement with professional responsibility: it is not delegated." },
    { task: "Decide the dose of a medicine", lane: "jo", why: "Clinical decisions belong to professionals with the training and the responsibility to make them. An AI can be wrong with great confidence." },
    { task: "Paste a patient's record into an AI to get a summary", lane: "jo", why: "It is identifiable health data: it does not leave the clinical system for a tool the centre has not authorised." },
    { task: "Break bad news to a family", lane: "jo", why: "Presence, time and care: this is human." },
  ],
  prompts: [
    {
      task: "You want a sheet for the waiting room explaining how to book an appointment.",
      options: [
        {
          text: "Write a short sheet in plain language: appointments can be booked by phone, on the online appointments website or at the front desk, and you need to bring your health card. Do not include opening hours or phone numbers: I will add them.",
          best: true,
          why: "Exact content and blanks for the details you have to add: it will not invent phone numbers.",
        },
        { text: "Write a complete sheet with all the centre's services and phone numbers.", why: "The AI does not know your centre: it will invent plausible services and phone numbers." },
        { text: "Make an attractive information sheet.", why: "Attractive, but it does not say what the sheet has to explain." },
      ],
    },
    {
      task: "You want to summarise for the team what is new in a protocol.",
      options: [
        { text: "Explain the new protocol and what we have to do.", why: "Without the document, the AI may mix up versions or protocols from elsewhere." },
        {
          text: "Summarise in 5 points what changes from the previous version of this protocol [you paste the public document]. Say which section each change appears in and do not add recommendations of your own.",
          best: true,
          why: "It works from the official document, with references so you can check it.",
        },
        { text: "Summarise the protocol and adapt it to our patients [you paste real cases].", why: "Real cases are health data: they do not get pasted into an AI tool." },
      ],
    },
    {
      task: "Someone asks by email how to change their named health professional.",
      options: [
        { text: "Reply to them [you paste the email, with their medical history and their reasons].", why: "The AI needs no health data to explain a procedure." },
        {
          text: "Write a short reply: the change is requested at the front desk or on the website with the health card, and we will let them know when it is done. Do not mention any personal details or anything about their health.",
          best: true,
          why: "The exact content of the procedure and no sensitive data.",
        },
        { text: "Reply that we will process it right away.", why: "It promises a deadline nobody has confirmed." },
      ],
    },
  ],
};
