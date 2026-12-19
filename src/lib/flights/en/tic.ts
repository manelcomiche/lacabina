// English version of ../tic.ts (ICT professionals and technicians, ISCO 25 and 35). Same
// structure as the Catalan object (see ../shape.ts). Every service and time is made up.

import type { Family } from "../types";

export const TIC_EN: Family = {
  id: "tic",
  name: "IT and telecommunications",
  examples: "software development, systems, technical support, networks",
  isco: ["25", "35"],
  flights: [
    {
      id: "f-tic-incidencia",
      title: "Incident report",
      task: "Write the report on a service outage",
      brief: "The booking website went down this morning. The copilot has drafted the report for senior management from your notes. Would you sign it off?",
      notesTitle: "Your notes on the incident",
      notes: [
        "Thursday 3/12/2026 · booking website down from 10:42 to 11:17 (35 min)",
        "Confirmed cause: expired TLS certificate",
        "No data was lost",
        "Fix: certificate renewed and automatic renewal enabled",
        "Pending: decide who checks the other certificates",
        "The notice to customers is written by the customer service team, not IT",
      ],
      draftTitle: "INCIDENT REPORT · BOOKING WEBSITE",
      slots: [
        {
          text: "Thursday 3/12/2026: the booking website was down from 10:42 to 11:17 (35 minutes).",
          keep: ["booking"],
          matters: "The length of an outage is what gets compared with the service commitments.",
          yours: "Taking the times from the system logs, not from memory.",
          wrong: [
            { text: "Thursday 3/12/2026: the booking website was down from 10:42 to 11:17 (25 minutes).", error: "From 10:42 to 11:17 is 35 minutes. The copilot does not count: it writes a duration that looks right, and this figure will end up in the service indicators.", kind: "xifra", keep: ["booking"] },
            { text: "Thursday 3/12/2026: the booking website was down from 10:42 to 12:17 (35 minutes).", error: "It was restored at 11:17. With the wrong end time, the report no longer matches the system logs.", kind: "data", keep: ["booking"] },
          ],
        },
        {
          text: "Cause: the server's TLS certificate had expired.",
          keep: ["certificate"],
          matters: "The cause written down decides which measures are taken.",
          yours: "Making the diagnosis and knowing what is confirmed and what is not.",
          wrong: [
            { text: "Cause: a cyberattack on the server.", error: "The cause was an expired certificate. Talking about an attack that never happened can trigger security protocols and unnecessary legal notifications.", kind: "invencio", keep: ["attack"] },
            { text: "Cause: probably an expired certificate or a server overload.", error: "The cause is confirmed: the certificate. Adding hypotheses that were ruled out makes management doubt the diagnosis.", kind: "matis", keep: ["probably"] },
          ],
        },
        {
          text: "No data was lost: bookings made before the outage have been kept.",
          keep: ["lost"],
          matters: "If personal data is lost, the supervisory authority must be notified within 72 hours (GDPR, Art. 33): getting it wrong in writing has legal consequences.",
          yours: "Confirming with the logs whether anything was lost and knowing who has to report it.",
          wrong: [
            { text: "The bookings made during the outage were lost.", error: "No data was lost. Saying it was would mean warning customers and, if personal data is involved, the data protection authority.", kind: "matis", keep: ["were lost"] },
            { text: "No data was lost and the system is completely secure.", error: "The report cannot guarantee the system is “completely secure”: nobody has checked it and it is an impossible promise.", kind: "invencio", keep: ["completely secure"] },
          ],
        },
        {
          text: "Fix: the certificate was renewed and automatic renewal was enabled.",
          keep: ["renewed", "automatic"],
          matters: "The measures written down are the ones that later get budgeted and audited.",
          yours: "Deciding which measures are really needed.",
          wrong: [
            { text: "Fix: the certificate was renewed.", error: "The key measure is missing: automatic renewal. Without it, the report does not explain why it will not happen again.", kind: "omissio", keep: ["renewed"] },
            {
              text: "Fix: the certificate was renewed, automatic renewal was enabled and we will change hosting provider.",
              error: "Nobody has decided to change provider. The copilot adds big actions that sound like a definitive solution.",
              kind: "decisio",
              keep: ["provider"],
            },
          ],
        },
        {
          text: "Pending: decide who checks the other certificates.",
          keep: ["Pending"],
          matters: "A task with an invented owner is a task nobody will do.",
          yours: "Assigning owners and deadlines with the team.",
          wrong: [
            { text: "Pending: the systems team will check the other certificates this week.", error: "It has not been assigned to anyone yet. The copilot has chosen an owner and a deadline, and now it looks as if someone has already committed to it.", kind: "decisio", keep: ["this week"] },
          ],
        },
        {
          text: "Customer notice: prepared by the customer service team.",
          keep: ["customer service"],
          matters: "A technical report in the wrong hands can give clues to anyone who wants to attack the system.",
          yours: "Deciding what is explained to whom.",
          wrong: [
            {
              text: "Customer notice: send this report to all affected customers.",
              error: "The report is internal: it talks about certificates and configuration. Customers get a notice written for them, prepared by the customer service team.",
              kind: "destinatari",
              keep: ["all"],
            },
          ],
        },
      ],
      tip: "When you ask an AI for an incident report, give it the confirmed facts (no logs with personal data, no keys) and ask: “Do not add causes, owners or measures that are not here”.",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Write comments for a function that already works", lane: "ia", why: "AI documents existing code well. Read the comments: sometimes it describes what it thinks the code does, not what it does." },
    { task: "Generate made-up test data for the test environment", lane: "ia", why: "Fictitious data, no risk. Better than copying real production data." },
    { task: "Explain a long error message", lane: "ia", why: "A good starting point, as long as you remove keys, addresses and customer data." },
    { task: "Review a code change before merging it", lane: "junts", why: "AI can spot things; the review and the responsibility for merging are yours." },
    { task: "Write a script to move files between servers", lane: "junts", why: "AI does the draft; you read it line by line and try it in a test environment." },
    { task: "Write the user guide", lane: "junts", why: "AI writes; you check every step matches what the software does." },
    { task: "Decide whether to deploy to production on a Friday afternoon", lane: "jo", why: "It is a risky decision that depends on the team, the service and who will be on call." },
    { task: "Give administrator permissions to a new person", lane: "jo", why: "Access is a security responsibility: it is decided and recorded." },
    { task: "Paste logs with customer data to find a bug", lane: "jo", why: "Logs can contain emails, IP addresses and personal data: anonymise them first or look yourself." },
  ],
  prompts: [
    {
      task: "You want the AI to help you understand a production error.",
      options: [
        { text: "Why isn't the website working?", why: "Without context, the AI will guess." },
        { text: "Fix this for me: [you paste the configuration file with the passwords]", why: "Passwords and keys are never pasted into an AI tool." },
        {
          text: "Explain what could cause this error [you paste the stack trace without customer data or keys]. Give me hypotheses ordered by likelihood and how to check each one.",
          best: true,
          why: "Clean context and a format that lets you check: you make the diagnosis.",
        },
      ],
    },
    {
      task: "You want to write tests for a function.",
      options: [
        {
          text: "Write tests for this function [code]. Cover the edge cases (empty list, negative values) and do not change the function.",
          best: true,
          why: "A clear scope and an important ban: tests must not hide errors.",
        },
        { text: "Make the tests pass.", why: "The AI may “make the tests pass” by changing them or hiding the bug." },
        { text: "Write lots of tests.", why: "Quantity is not quality: you will get repeated tests and none for the case that matters." },
      ],
    },
    {
      task: "You have to tell staff about a scheduled email outage.",
      options: [
        { text: "Write a detailed technical notice with all the server changes.", why: "Staff do not need it, and describing the infrastructure in a general notice is a risk." },
        {
          text: "Write a short notice for staff: email will not work on Saturday 12/12 from 8:00 to 10:00 for maintenance; no action needed. Use only these details.",
          best: true,
          why: "What, when and what they need to do, in plain language.",
        },
        { text: "Announce that there will be an outage this weekend.", why: "Without a day or time, the AI will invent them or write a useless notice." },
      ],
    },
  ],
};
