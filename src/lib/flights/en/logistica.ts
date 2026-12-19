// Family: drivers, transport and storage (ISCO 83, 933, and stock and transport clerks 4321 and 4323).
// English version of ../logistica.ts: same structure, ids, figures and dates. Every company,
// delivery note and number is made up.

import type { Family } from "../types";

export const LOGISTICA_EN: Family = {
  id: "logistica",
  name: "Driving, transport and logistics",
  examples: "lorry and van drivers, delivery, warehouse work, loaders",
  isco: ["83", "933", "4321", "4323"],
  flights: [
    {
      id: "f-logistica-albara",
      title: "Delivery sheet",
      task: "Prepare the sheet for a delivery",
      brief: "You have a delivery tomorrow. The copilot has prepared the route sheet from the order. Would you set off with this sheet?",
      notesTitle: "The order and the office's instructions",
      notes: [
        "Delivery note 7781 · customer: Ferreteria del Pont",
        "12 boxes on 2 pallets",
        "Delivery: Tuesday 15/12/2026, between 8 and 10 am",
        "Unload at bay 3 (not at the shop entrance)",
        "The customer's signature and stamp are needed on the delivery note",
        "Collect 2 empty pallets",
        "If nobody is there, the goods are not left: go back to the warehouse and call the office",
      ],
      draftTitle: "DELIVERY SHEET · DELIVERY NOTE 7781",
      slots: [
        {
          text: "Delivery note 7781 · Ferreteria del Pont: 12 boxes on 2 pallets.",
          keep: ["Ferreteria del Pont"],
          matters: "What the customer signs is the proof of what was delivered.",
          yours: "Counting the load before you set off.",
          wrong: [
            { text: "Delivery note 7871 · Ferreteria del Pont: 12 boxes on 2 pallets.", error: "The delivery note is 7781. With the number changed, the delivery cannot be matched to the order.", kind: "xifra", keep: ["Ferreteria del Pont"] },
            { text: "Delivery note 7781 · Ferreteria del Pont: 21 boxes on 2 pallets.", error: "It is 12 boxes. With 21 on the sheet, the customer will sign for a delivery that does not add up and there will be a complaint.", kind: "xifra", keep: ["Ferreteria del Pont"] },
          ],
        },
        {
          text: "Delivery: Tuesday 15/12, between 8 and 10 am.",
          keep: ["Tuesday"],
          matters: "The time slot is what makes the route and the unloading fit together.",
          yours: "Planning the route and warning them if you will not arrive on time.",
          wrong: [
            { text: "Delivery: Tuesday 15/12, between 10 am and 12 noon.", error: "The slot is from 8 to 10 am. Outside the slot, the bay may be busy and they will not accept the delivery.", kind: "data", keep: ["Tuesday"] },
            { text: "Delivery: Thursday 15/12, between 8 and 10 am.", error: "15/12/2026 is a Tuesday. With the wrong weekday, the route will be planned badly.", kind: "data", keep: ["Thursday"] },
          ],
        },
        {
          text: "Unload at bay 3, not at the shop entrance.",
          keep: ["bay"],
          matters: "Where you unload is a safety matter, not just a matter of convenience.",
          yours: "Knowing each customer and their premises.",
          wrong: [
            { text: "Unload at the main entrance, in front of the counter.", error: "Unloading must be at bay 3. Unloading pallets through the shop entrance blocks the way for customers and is dangerous.", kind: "invencio", keep: ["counter"] },
            { text: "Unload at bay 1, not at the shop entrance.", error: "It is bay 3. At the wrong bay there may be nobody waiting for you.", kind: "xifra", keep: ["bay"] },
          ],
        },
        {
          text: "The customer's signature and stamp are needed on the delivery note.",
          keep: ["signature", "stamp"],
          matters: "Without proof of delivery, the transport company pays for lost goods.",
          yours: "Not leaving without the proof of delivery.",
          wrong: [
            { text: "The customer's signature is needed on the delivery note.", error: "The stamp is needed too. Without the stamp, the customer could say the company never received the delivery.", kind: "omissio", keep: ["signature"] },
            { text: "No signature needed: a photo of the goods is enough.", error: "A signature and a stamp are needed. A photo does not prove who received the goods.", kind: "invencio", keep: ["photo"] },
          ],
        },
        {
          text: "Collect 2 empty pallets.",
          keep: ["empty"],
          matters: "Everything that is loaded has to be documented.",
          yours: "Checking what you are given before you load it.",
          wrong: [
            { text: "Collect 2 empty pallets and the customer's pending returns.", error: "Nobody has asked for returns to be collected. If you load them without a delivery note, the goods will travel with no paperwork at all.", kind: "invencio", keep: ["returns"] },
          ],
        },
        {
          text: "If nobody is there, do not leave the goods: go back to the warehouse and call the office.",
          keep: ["warehouse"],
          matters: "Whoever leaves goods without proof of delivery is answerable if they go missing.",
          yours: "Making decisions on the spot and telling the office when something does not go to plan.",
          wrong: [
            { text: "If nobody is there, leave the goods at the door and take a photo.", error: "Goods are never left without someone to receive them. Leaving them at the door puts the load, and the person who leaves it, at risk.", kind: "decisio", keep: ["door"] },
            { text: "If nobody is there, leave the goods at the shop next door.", error: "The goods are only delivered to the customer on the delivery note. Leaving them with a neighbour is a wrong-recipient error: nobody is answerable for them.", kind: "destinatari", keep: ["next door"] },
          ],
        },
      ],
      tip: "If you ask an AI for a route sheet, give it the order and the office's instructions, and ask it: “Do not change delivery note numbers, quantities or time slots, and do not add instructions”. Before you set off, compare it with the delivery note.",
      practised: ["revisarIA", "precisio", "coordinacio"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Write a delay notice to a customer", lane: "ia", why: "A short routine message: you add the new time and the real reason." },
    { task: "Summarise the week's incidents", lane: "ia", why: "Putting notes in order is easy for AI. Check it has not made up causes or culprits." },
    { task: "Order the stops on a route by distance", lane: "junts", why: "AI can suggest an order; you check it against the satnav, the traffic and the time slots." },
    { task: "Translate the loading instructions for someone who speaks another language", lane: "junts", why: "AI translates well, but for safety matters compare it with the original." },
    { task: "Prepare the week's route schedule", lane: "junts", why: "AI helps fit it together; you look after the compulsory breaks and the agreements with the team." },
    { task: "Decide whether to drive in the snow or stop", lane: "jo", why: "Road safety is decided by the person driving, who can see the conditions." },
    { task: "Check the vehicle before setting off", lane: "jo", why: "Tyres, lights, brakes: you look at them, you do not ask about them." },
    { task: "Work out the total weight of the load so as not to exceed the maximum allowed", lane: "jo", why: "AI does not calculate reliably: it is done with the weighbridge or the load sheet." },
  ],
  prompts: [
    {
      task: "You want to tell a customer you will be late.",
      options: [
        {
          text: "Write a short message: the delivery for delivery note 7781 will arrive at 11 am instead of 10 am because of an accident on the road. Ask if that suits them. Nothing else.",
          best: true,
          why: "Exact facts and a question: the customer can plan around it.",
        },
        { text: "Write a message that explains the delay and blames the traffic.", why: "If you do not know the cause, do not make it up." },
        { text: "Write that we will be there shortly.", why: "A vague promise the customer cannot use to plan." },
      ],
    },
    {
      task: "You want to put the stops on a route in order.",
      options: [
        { text: "Give me the best route for today.", why: "It does not know where you are, what time slots there are or what the traffic is like." },
        {
          text: "Order these 8 addresses (no customer names) by distance starting from the warehouse, and flag the ones with a time slot. I will check it with the satnav afterwards.",
          best: true,
          why: "A suggestion you can check, with no customer data.",
        },
        { text: "Do the route and tell me what time I will arrive at each place.", why: "The times it gives will be made up: it does not know the traffic or the unloading." },
      ],
    },
    {
      task: "You need to write a report on a pallet that arrived damaged.",
      options: [
        { text: "Write a report that makes it clear it was not our fault.", why: "A report must say what happened, not defend one version." },
        {
          text: "Arrange these notes into an incident report: delivery note, what happened, at what time, who saw it and the attached photos. Do not add causes or culprits.",
          best: true,
          why: "Facts in order that can be checked; responsibility is decided by whoever should decide it.",
        },
        { text: "Write a complete report.", why: "“Complete” invites the AI to fill the gaps with things that did not happen." },
      ],
    },
  ],
};
