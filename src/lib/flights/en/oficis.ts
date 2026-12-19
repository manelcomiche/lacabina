// Family: building, metal, electrical and other trades, and industrial operators
// (ISCO 71–75, 31, 81, 82 and 931–932). English version of ../oficis.ts: same structure,
// ids, figures and dates. Every address, part and price is made up.

import type { Family } from "../types";

export const OFICIS_EN: Family = {
  id: "oficis",
  name: "Construction and industrial trades",
  examples: "plumbing, electrical work, mechanics, bricklaying, industrial production",
  isco: ["71", "72", "73", "74", "75", "31", "81", "82", "931", "932"],
  flights: [
    {
      id: "f-oficis-full",
      title: "Job sheet",
      task: "Fill in the job sheet for a repair",
      brief: "You have repaired a leak in a block of flats. The copilot has written up the job sheet from your notes. Would you sign it?",
      notesTitle: "Your notes on site",
      notes: [
        "Tuesday 1/12/2026 · residents' association (staircase B)",
        "Leak in the cold water pipe from the main meter",
        "Materials: 1 length of 50 cm copper pipe and 2 elbows",
        "2.5 h of work · hourly rate €38 · call-out charge €20",
        "Pending: the main stopcock does not close properly; it needs replacing (separate quote)",
        "Repair guarantee: 6 months",
      ],
      draftTitle: "JOB SHEET · LEAK REPAIR",
      slots: [
        {
          text: "Tuesday 1/12/2026: repair of a leak in the cold water pipe from the main meter.",
          keep: ["leak", "cold water"],
          matters: "The job sheet is read by whoever works on it next and by whoever pays.",
          yours: "Describing the fault as you saw it.",
          wrong: [
            {
              text: "Tuesday 1/12/2026: repair of a leak in the hot water pipe from the main meter.",
              error: "It is the cold water. With the wrong circuit, whoever comes next will look for the fault in the wrong place.",
              kind: "matis",
              keep: ["leak", "hot water"],
            },
          ],
        },
        {
          text: "Materials: 1 length of 50 cm copper pipe and 2 elbows.",
          keep: ["copper", "elbows"],
          matters: "The materials invoiced must be the ones actually fitted.",
          yours: "Writing down the materials there and then, on site.",
          wrong: [
            { text: "Materials: 1 length of 50 cm copper pipe, 2 elbows and 1 new stopcock.", error: "The stopcock has not been replaced: it is pending. If it is listed in the materials, a part that was never fitted will be charged.", kind: "invencio", keep: ["stopcock"] },
            { text: "Materials: 1 length of 50 cm PVC pipe and 2 elbows.", error: "The pipe is copper. With the wrong material, the price and the guarantee no longer match the work done.", kind: "matis", keep: ["PVC", "elbows"] },
          ],
        },
        {
          text: "Labour: 2.5 h × €38 = €95.00.",
          keep: ["Labour"],
          matters: "The hours charged are what the residents will compare with what they saw.",
          yours: "Doing the sums with a calculator and checking the real hours.",
          wrong: [
            { text: "Labour: 2.5 h × €38 = €76.00.", error: "2.5 × 38 = €95.00. €76 would be 2 hours: the copilot does not calculate, it writes a figure that looks right.", kind: "xifra", keep: ["Labour"] },
            { text: "Labour: 3.5 h × €38 = €133.00.", error: "It was 2.5 hours. Charging a residents' association an extra hour is a guaranteed complaint.", kind: "xifra", keep: ["Labour"] },
          ],
        },
        {
          text: "Call-out charge: €20.00.",
          keep: ["Call-out"],
          matters: "Fixed charges that go unbilled eat into the margin on the job.",
          yours: "Deciding when a discount is given, and to whom.",
          wrong: [{ text: "Call-out charge: free.", error: "The call-out is charged: €20.00. Giving it away is a decision for whoever runs the business, not for the copilot.", kind: "decisio", keep: ["free"] }],
        },
        {
          text: "Pending: the main stopcock does not close properly and needs replacing (separate quote).",
          keep: ["Pending", "quote"],
          matters: "A risk that is not written down does not exist for whoever has to decide.",
          yours: "Pointing out the risks you see, even if nobody asked you.",
          wrong: [
            { text: "The main stopcock works properly.", error: "The stopcock does not close properly. If the sheet says it works, nobody will replace it, and at the next fault the water cannot be turned off.", kind: "matis", keep: ["works properly"] },
            { text: "Pending: the main stopcock does not close properly.", error: "It no longer says that the stopcock needs replacing and that a separate quote will follow. Without that, the residents do not know they have a decision to make.", kind: "omissio", keep: ["Pending"] },
          ],
        },
        {
          text: "Repair guarantee: 6 months.",
          keep: ["guarantee"],
          matters: "A written guarantee is a commitment by the business.",
          yours: "Knowing what guarantee the business gives for each job.",
          wrong: [{ text: "Repair guarantee: 2 years.", error: "The guarantee is 6 months. Writing 2 years commits the business to coming back for free for much longer.", kind: "xifra", keep: ["guarantee"] }],
        },
      ],
      tip: "Use AI to write up your notes, but ask it: “Do not change any material or any figure, and do not calculate anything”. Work out the amounts with a calculator, and read the whole sheet again before you sign it.",
      practised: ["revisarIA", "precisio", "incidencies"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Write a message confirming the time of the visit", lane: "ia", why: "A routine message. You add the day and the time slot." },
    { task: "Make the materials list for a job from your notes", lane: "ia", why: "Putting a list in order is easy for AI. Check the quantities." },
    { task: "Write up the quote from your notes", lane: "junts", why: "AI does the formatting; you enter and check the items and amounts." },
    { task: "Look up what a boiler error code means", lane: "junts", why: "AI gives you clues; the right answer is in the manufacturer's manual for that model." },
    { task: "Summarise a long technical standard to know what to look at", lane: "junts", why: "It helps you find your way, but what counts is the text of the standard in force." },
    { task: "Decide whether an installation is safe to put back into service", lane: "jo", why: "It is a safety decision with professional responsibility." },
    { task: "Work out the cross-section of a cable or the load on a beam", lane: "jo", why: "Safety calculations are done with the regulations and calculation tools, and signed by whoever is qualified." },
    { task: "Explain to the customer why the repair costs more than expected", lane: "jo", why: "Trust and transparency: this is done in person." },
  ],
  prompts: [
    {
      task: "You want a clean copy of a quote for a customer.",
      options: [
        {
          text: "Write up this quote with these items and amounts [list]. Do not change or calculate any amount; leave the total blank, I will fill it in.",
          best: true,
          why: "AI does the format; the numbers are yours.",
        },
        { text: "Make me a quote for replacing a boiler.", why: "It does not know your prices or the installation: it will make up items and amounts." },
        { text: "Do the quote and put a competitive price on it.", why: "Setting prices is a decision for you or the business." },
      ],
    },
    {
      task: "A customer's boiler shows an error code you do not know.",
      options: [
        { text: "How do I fix error E-27?", why: "It will give you a very confident answer, perhaps for another model or another manufacturer." },
        {
          text: "What does an E-27 code usually mean on gas boilers? Give me the possible causes and remind me that I must check it in the manufacturer's manual for the specific model.",
          best: true,
          why: "You use AI to get your bearings, and the manual is the source of truth.",
        },
        { text: "Tell me whether the boiler is safe.", why: "The AI cannot see the installation: safety is judged by someone who is there and is qualified." },
      ],
    },
    {
      task: "You want to message the customer to confirm the visit.",
      options: [
        { text: "Write a message to arrange a visit next week.", why: "With no day or time, the AI will make them up." },
        {
          text: "Write a short message: the visit is on Thursday 3/12 between 9 and 11 am; someone needs to be at home and the meter must be accessible. Nothing else.",
          best: true,
          why: "Day, time slot and what needs preparing, with nothing added.",
        },
        { text: "Write a long, formal message explaining the whole repair.", why: "To confirm a visit, the shorter and clearer, the better." },
      ],
    },
  ],
};
