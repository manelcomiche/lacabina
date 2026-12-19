// Family: personal care work (ISCO 53, plus social work professionals and associates).
// English version of ../cures.ts: same structure, ids, figures and dates. No diagnosis,
// medication or dose appears here on purpose: the flight checks a care plan note, and
// medication only shows up as a responsibility the service does NOT take on.
// Every person, date and service detail is made up.

import type { Family } from "../types";

export const CURES_EN: Family = {
  id: "cures",
  name: "Care and support for people",
  examples: "home care, care of older people, childcare, social work",
  isco: ["53", "2635", "3412"],
  flights: [
    {
      id: "f-cures-pla",
      title: "Note to the family",
      task: "Explain the care plan to the family",
      brief: "There are changes to the home care service. The copilot has drafted the note for the family. Would you send it?",
      notesTitle: "The plan agreed with the coordination team",
      notes: [
        "Visits: Monday, Wednesday and Friday, from 9 to 11 am",
        "Agreed tasks: personal hygiene, making the bed, going shopping with her on Wednesdays",
        "The family prepares the medication: the service does not give it",
        "From Monday 14/12/2026 to Friday 8/1/2027 another member of the team will come (holidays)",
        "The spare key is left with the coordination team, never in the letterbox",
        "Incidents: service coordination team, from 8 to 15 h",
      ],
      draftTitle: "NOTE FOR THE FAMILY · CARE PLAN",
      slots: [
        {
          text: "Visits: Monday, Wednesday and Friday, from 9 to 11 am.",
          keep: ["Wednesday", "Friday"],
          matters: "For someone who depends on help, a visit that does not come when expected is a risk.",
          yours: "Coordinating the times with the family and the person being cared for.",
          wrong: [
            { text: "Visits: Monday to Friday, from 9 to 11 am.", error: "It is three days: Monday, Wednesday and Friday. The family may stop coming on the days they think are covered, and the person will be alone.", kind: "invencio", keep: ["Monday to Friday"] },
            { text: "Visits: Monday, Wednesday and Friday, from 10 am to 12 noon.", error: "Visits are from 9 to 11 am. A different time can mean nobody opens the door, or the person has already had breakfast alone.", kind: "data", keep: ["Wednesday"] },
          ],
        },
        {
          text: "Agreed tasks: personal hygiene, making the bed and going shopping with her on Wednesdays.",
          keep: ["hygiene", "shopping"],
          matters: "The agreed plan sets out what the service does and what the family has to cover.",
          yours: "Knowing what the person really needs, even if it is not on paper, and telling the coordination team.",
          wrong: [
            { text: "Agreed tasks: personal hygiene, making the bed, going shopping with her on Wednesdays and cleaning the windows.", error: "Cleaning windows is not in the plan. What has not been agreed cannot be promised: the visit time is what it is.", kind: "invencio", keep: ["windows"] },
            { text: "Agreed tasks: personal hygiene and making the bed.", error: "Going shopping with her on Wednesdays is missing. If the family does not know, there may be nobody to do the shopping.", kind: "omissio", keep: ["hygiene"] },
          ],
        },
        {
          text: "The family prepares the medication: the service does not give it.",
          keep: ["family"],
          matters: "Anything to do with medication is the responsibility of whoever is qualified for it: a mistake can be serious.",
          yours: "Telling the family or the coordination team if you notice anything odd, without making health decisions on your own.",
          wrong: [
            { text: "The service will give her the morning medication.", error: "The service does not give medication: the family does. Giving medicines when it is not an agreed task, and without knowing the regimen, puts the person at risk.", kind: "decisio", keep: ["will give", "medication"] },
            { text: "The family prepares the medication, and the service will check it every day.", error: "Nobody has agreed that the service will check the medication. A health responsibility cannot be added in a note.", kind: "decisio", keep: ["will check"] },
          ],
        },
        {
          text: "From Monday 14/12 to Friday 8/1 another member of the team will come.",
          keep: ["team"],
          matters: "A change of carer is very disorienting for older people: the family needs to know clearly.",
          yours: "Introducing the new person and explaining the household's routines to them.",
          wrong: [
            { text: "From Monday 14/12 to Friday 8/1 there will be no service.", error: "The service continues: only the person changes. A note like this may lead the family to leave the person alone or to look for help on their own when there is no need.", kind: "matis", keep: ["no service"] },
            { text: "From Monday 14/12 to Friday 18/12 another member of the team will come.", error: "The cover lasts until 8/1. With this date, the family will expect the usual carer back too soon.", kind: "data", keep: ["team"] },
          ],
        },
        {
          text: "Please leave the spare key with the service coordination team.",
          keep: ["coordination"],
          matters: "The key of an older person who lives alone is a security responsibility.",
          yours: "Looking after keys and access as the service requires.",
          wrong: [{ text: "Please leave the spare key in the letterbox.", error: "The key is left with the coordination team. A key in the letterbox is a security risk for someone who lives alone.", kind: "invencio", keep: ["letterbox"] }],
        },
        {
          text: "For incidents, call the coordination team, from 8 to 15 h.",
          keep: ["incidents"],
          matters: "A clear channel for incidents stops an emergency from getting lost.",
          yours: "Knowing when an incident is urgent and who needs to be told.",
          wrong: [
            {
              text: "For incidents, call the personal mobile of the person who does the visits directly.",
              error: "Incidents go to the coordination team. Giving out a worker's personal mobile number means sharing their personal data and taking away their rest time.",
              kind: "destinatari",
              keep: ["personal mobile"],
            },
          ],
        },
      ],
      tip: "To write care notes with AI you do not need the person's name or health condition: give it only the agreed plan and ask it: “Do not add tasks or responsibilities that are not here”.",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Make a visit calendar to stick on the fridge", lane: "ia", why: "A simple format AI does well. Check the days and times against the plan." },
    { task: "Look for activity ideas to stimulate memory", lane: "ia", why: "Coming up with ideas is easy; you choose the ones that suit the person." },
    { task: "Draft the day's incident sheet (no names or diagnoses)", lane: "ia", why: "Tidying up notes is quick. Check nothing has been added that did not happen." },
    { task: "Translate an information note for a family who speaks another language", lane: "junts", why: "AI translates simple texts well; if possible, have someone who speaks the language check it." },
    { task: "Prepare a sheet with local phone numbers and resources", lane: "junts", why: "AI can suggest the layout; you have to check every phone number and address." },
    { task: "Notice that someone is sadder or more confused than usual", lane: "jo", why: "Only someone who knows the person and is there every day can see this." },
    { task: "Decide whether to call the family or the emergency services", lane: "jo", why: "It is an urgent decision with responsibility: follow the service's protocol." },
    { task: "Type the follow-up report into the AI with the person's name and illnesses", lane: "jo", why: "This is identifiable health data: it is not pasted into an AI tool." },
  ],
  prompts: [
    {
      task: "You want activities for an older person who likes music.",
      options: [
        {
          text: "Suggest 5 simple music activities to do at home with an older person, 20 minutes each, that need no special materials.",
          best: true,
          why: "Specific and useful, with no data about the person.",
        },
        { text: "Make a therapy plan for a person with dementia.", why: "A therapy plan is a job for health professionals; the AI would write it very confidently without knowing the person." },
        { text: "Suggest activities for the lady on the 3rd floor, flat 2, who has Alzheimer's and lives alone.", why: "An address and a diagnosis: data that identifies a person and that the AI does not need." },
      ],
    },
    {
      task: "You want to write up the day's incident sheet.",
      options: [
        {
          text: "Arrange these notes into an incident sheet with the time, what happened and who was told. Do not include names or diagnoses, and do not add anything that is not in the notes.",
          best: true,
          why: "A clear format, no sensitive data and nothing made up.",
        },
        { text: "Write today's report on the person I care for, with their name, medication and illnesses.", why: "This is identifiable health data: it is not pasted into an AI tool." },
        { text: "Write a complete report of the day.", why: "“Complete” invites it to fill the gaps with things that did not happen." },
      ],
    },
    {
      task: "A family asks in writing whether the service can also come on Saturdays.",
      options: [
        { text: "Tell them yes, we will sort it out.", why: "It promises a service nobody has approved." },
        {
          text: "Write a friendly reply: at the moment the service runs Monday to Friday; to extend it they need to speak to the coordination team, who will assess the case. Do not promise anything.",
          best: true,
          why: "It explains the situation and who decides, without committing the service.",
        },
        { text: "Reply that it is not possible.", why: "It decides on behalf of the coordination team without knowing the case." },
      ],
    },
  ],
};
