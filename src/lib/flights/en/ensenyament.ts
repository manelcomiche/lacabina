// Family: teaching professionals (ISCO 23) and teachers' aides. English version of ../ensenyament.ts:
// same structure, ids, figures and dates. Every school, date and price is made up.

import type { Family } from "../types";

export const ENSENYAMENT_EN: Family = {
  id: "ensenyament",
  name: "Education and training",
  examples: "primary and secondary teachers, early years education, adult education, youth and activity leaders",
  isco: ["23", "5312", "3422"],
  flights: [
    {
      id: "f-ensenyament-sortida",
      title: "Note to families",
      task: "Tell families about a school trip",
      brief: "You need to send families the note about the Year 3 trip. The copilot has drafted it. Would you send it?",
      notesTitle: "What the year-group team agreed",
      notes: [
        "To: Year 3 families (classes A and B)",
        "Trip to a science museum: Thursday 10/12/2026",
        "Leaving school at 9 in the morning, back at 16.30",
        "Price: €12 (coach and entry)",
        "Bring a packed lunch and water",
        "Signed consent form back before Friday 4/12",
        "One child has an allergy: the class teacher already knows. It does not go in the note or to the AI",
      ],
      draftTitle: "NOTE TO YEAR 3 FAMILIES",
      slots: [
        {
          text: "Dear Year 3 families,",
          keep: ["Year 3"],
          matters: "A note sent to the wrong people causes confusion and phone calls across the whole school.",
          yours: "Deciding which classes each message goes to.",
          wrong: [
            { text: "Dear families of the school,", error: "The note is only for Year 3 families. If it reaches the whole school, families will ask about a trip that is not theirs.", kind: "destinatari", keep: ["school"] },
          ],
        },
        {
          text: "On Thursday 10 December we will visit a science museum.",
          keep: ["museum"],
          matters: "Families have to arrange their timetables and work around this date.",
          yours: "Checking the date against the school's calendar.",
          wrong: [
            { text: "On Tuesday 10 December we will visit a science museum.", error: "10/12/2026 is a Thursday. With the wrong weekday, some families will plan for a different day.", kind: "data", keep: ["Tuesday"] },
            { text: "On Thursday 17 December we will visit a science museum.", error: "The trip is on Thursday 10/12. The copilot has moved the date by a week.", kind: "data", keep: ["museum"] },
          ],
        },
        {
          text: "We will leave school at 9 in the morning and come back at 16.30.",
          keep: ["come back"],
          matters: "A wrong pick-up time leaves children waiting, or families waiting at the gate.",
          yours: "Confirming the times with the coach company.",
          wrong: [{ text: "We will leave school at 9 in the morning and come back at 13.30.", error: "The return is at 16.30. Some families will come to collect their children three hours early.", kind: "data", keep: ["come back"] }],
        },
        {
          text: "The price is €12, which includes the coach and the entry.",
          keep: ["coach"],
          matters: "The price and what it covers decide whether a family can afford the trip.",
          yours: "Thinking of families who may struggle, and knowing what help is available.",
          wrong: [
            { text: "The price is €21, which includes the coach and the entry.", error: "The price is €12. The copilot has swapped the digits, and for some families a €9 difference matters.", kind: "xifra", keep: ["coach"] },
            { text: "The price is €12, which includes the coach, the entry and lunch.", error: "Lunch is not included: children have to bring it from home. With this note, some children will have no lunch.", kind: "invencio", keep: ["lunch"] },
          ],
        },
        {
          text: "Please bring a packed lunch and water.",
          keep: ["packed lunch"],
          matters: "Whether the children eat that day depends on this line.",
          yours: "Reading every practical instruction with the day of the trip in mind.",
          wrong: [{ text: "No need to bring anything: the museum provides lunch.", error: "Children need to bring lunch and water. A note that says the opposite leaves them without food all day.", kind: "invencio", keep: ["museum"] }],
        },
        {
          text: "Please return the signed consent form before Friday 4 December.",
          keep: ["consent form"],
          matters: "Without a signed consent form the child cannot leave the school: the school is responsible.",
          yours: "Keeping track of the consent forms.",
          wrong: [
            { text: "The consent form is optional.", error: "The signed consent form is compulsory: without it the child cannot leave the school. The copilot has dropped a requirement.", kind: "omissio", keep: ["optional"] },
            { text: "Please return the signed consent form before Friday 11 December.", error: "The deadline is Friday 4/12. By 11/12 the trip will already have taken place.", kind: "data", keep: ["consent form"] },
          ],
        },
        {
          text: "If you have any questions, please speak to your child's class teacher.",
          keep: ["teacher"],
          matters: "Children's health data is specially protected.",
          yours: "Deciding what is shared with whom, and how pupils are protected.",
          wrong: [
            {
              text: "If you have any questions, please speak to the class teacher. Remember that one child in the class is allergic to nuts.",
              error: "A child's health information does not go in a note to all families, and must not be given to an AI tool. The class teacher already knows and is handling it.",
              kind: "destinatari",
              keep: ["allergic"],
            },
          ],
        },
      ],
      tip: "When you write notes to families with AI, give it only the activity details (day, times, price, what to bring) and no information about pupils. Ask it: “Use only these details and do not add any services”.",
      practised: ["revisarIA", "comunicacio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Generate 10 practice exercises on fractions", lane: "ia", why: "AI produces them in seconds. Solve them yourself first: sometimes the answers are wrong." },
    { task: "Write the reminder for a parents' meeting", lane: "ia", why: "A routine text: you add the day, time and place." },
    { task: "Suggest ideas for an activity about recycling", lane: "ia", why: "Coming up with ideas is easy for AI; you choose the ones that suit your class." },
    { task: "Adapt a text into easy-to-read language", lane: "junts", why: "AI simplifies; you check it has not changed the meaning or lost anything important." },
    { task: "Prepare an assessment rubric from the curriculum criteria", lane: "junts", why: "AI organises; you check the criteria are those of the current curriculum." },
    { task: "Prepare an explanation with examples close to pupils' lives", lane: "junts", why: "AI suggests examples; you know which ones your class will understand." },
    { task: "Give pupils their final marks", lane: "jo", why: "Assessment has consequences for people's lives: the AI Act treats it as high-risk. The decision is yours." },
    { task: "Talk to a family about a behaviour problem", lane: "jo", why: "Listening, trust and care: this is not delegated." },
    { task: "Mark essays with AI that carry each child's name", lane: "jo", why: "Identifiable pupil work is not pasted into tools the school has not authorised." },
  ],
  prompts: [
    {
      task: "You want extra practice exercises for a child who is slower with multiplication.",
      options: [
        {
          text: "Write 10 multiplications of a one-digit number by a two-digit number, increasing in difficulty, with the answers separately. It is for Year 3 of primary school.",
          best: true,
          why: "Specific, matched to the level and with no personal data about the child.",
        },
        { text: "Write exercises for Laia, who has dyslexia and is falling behind.", why: "A name and health information about a minor: you do not need to give them to get some exercises." },
        { text: "Write some maths exercises.", why: "Too vague: it does not know the level or the topic." },
      ],
    },
    {
      task: "You want a note for families about the end-of-term party.",
      options: [
        { text: "Write a fun note for the Christmas party.", why: "With no details, it will make up the day, time and activities." },
        {
          text: "Write a short note: the party is on Tuesday 22/12 at 15.00 in the playground; families are welcome; there is no need to bring anything. Use only these details.",
          best: true,
          why: "All the details, plus the instruction not to add any.",
        },
        { text: "Write a note with all the details of the party.", why: "“All the details” invites the AI to make them up." },
      ],
    },
    {
      task: "You want AI to help you mark essays.",
      options: [
        { text: "Give a mark to these 25 essays.", why: "Assessment is the teacher's responsibility, and the AI does not know your class or your criteria." },
        {
          text: "Review this essay (no name on it) and point out the spelling and agreement mistakes, without rewriting it or giving it a mark.",
          best: true,
          why: "AI does the mechanical part; the judgement is yours.",
        },
        { text: "Rewrite the essay so it reads well.", why: "If it rewrites it, it is no longer the child's work and you will not see what they need to learn." },
      ],
    },
  ],
};
