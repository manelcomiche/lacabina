// English version of ../atencio.ts (customer service and reception, ISCO 42). Same structure as
// the Catalan object (see ../shape.ts). Every name, number and place is made up.

import type { Family } from "../types";

export const ATENCIO_EN: Family = {
  id: "atencio",
  name: "Customer service and reception",
  examples: "hotel reception, telephone support, travel agencies, information desks",
  isco: ["42"],
  flights: [
    {
      id: "f-atencio-reserva",
      title: "Booking confirmation",
      task: "Confirm a booking to a customer",
      brief: "Someone has booked two nights at the hotel and asked about parking. The copilot has written the confirmation. Would you send it?",
      notesTitle: "What the booking system says",
      notes: [
        "Booking 58213 · double room · 2 people",
        "Check-in: Friday 11/12/2026 · check-out: Sunday 13/12/2026 (2 nights)",
        "Total price: €236 · breakfast included",
        "Free cancellation up to 48 h before arrival",
        "Check-in from 15:00 · check-out by 12:00",
        "Asks about parking: the hotel has none; there is a public car park 200 m away",
      ],
      draftTitle: "CONFIRMATION OF BOOKING 58213",
      slots: [
        { text: "Thank you for your booking. We confirm the details:" },
        {
          text: "Double room for 2 people, from Friday 11 to Sunday 13 December (2 nights).",
          keep: ["double"],
          matters: "The confirmation is what the guest will show at the desk: if it does not match the system, the argument will happen at reception.",
          yours: "Checking the dates and the room type against the booking system before sending.",
          wrong: [
            { text: "Double room for 2 people, from Friday 11 to Monday 14 December (3 nights).", error: "Check-out is on Sunday 13/12: that is 2 nights. The copilot has added a night to the stay, and the bill will not match.", kind: "data", keep: ["double", "Monday"] },
            { text: "Single room for 2 people, from Friday 11 to Sunday 13 December (2 nights).", error: "It is a double room. One word changed and the guest will arrive to a room that is not the one they booked.", kind: "matis", keep: ["single"] },
          ],
        },
        {
          text: "Total price: €236, breakfast included.",
          keep: ["breakfast"],
          matters: "The price confirmed in writing is the one that will have to be charged.",
          yours: "Copying the price from the system and knowing what each rate includes.",
          wrong: [
            { text: "Total price: €263, breakfast included.", error: "The price is €236. The copilot has swapped two digits, and the guest will claim the difference when leaving.", kind: "xifra", keep: ["breakfast"] },
            { text: "Price: €236 per night, breakfast included.", error: "€236 is the price for the whole stay, not per night. With “per night”, the guest will think they have to pay double, or will complain on seeing the bill.", kind: "matis", keep: ["per night"] },
          ],
        },
        {
          text: "Free cancellation up to 48 hours before arrival.",
          matters: "Written cancellation terms are a commitment: if there is a dispute, what the email says prevails.",
          yours: "Knowing the hotel's policy and when an exception can be made.",
          wrong: [
            { text: "Free cancellation up to the day of arrival.", error: "Free cancellation is up to 48 h before. If you promise more leeway, the hotel will have to absorb it or argue about it with the guest.", kind: "matis", keep: ["day of arrival"] },
            { text: "Free cancellation up to 24 hours before arrival.", error: "It is 48 hours. The copilot has put the deadline most common in other hotels.", kind: "xifra", keep: ["24"] },
          ],
        },
        {
          text: "Check-in from 15:00 and check-out by 12:00.",
          keep: ["check-out"],
          matters: "Check-in and check-out times organise the work of the whole housekeeping team.",
          yours: "Deciding whether an exception to the times can be made, and when.",
          wrong: [
            { text: "Check-in from 11:00 and check-out by 12:00.", error: "Check-in is from 15:00. If the guest arrives at 11:00, the room will not be ready.", kind: "data", keep: ["check-out"] },
            { text: "Check-in from 15:00 and check-out by 14:00, at no extra cost.", error: "Check-out is by 12:00. A free late check-out is for the hotel to decide, not the copilot.", kind: "decisio", keep: ["no extra cost"] },
          ],
        },
        {
          text: "Parking: the hotel does not have any, but there is a public car park 200 m away.",
          keep: ["public"],
          matters: "Answering what the guest wants to hear instead of what is true leads to the worst complaint: the one on arrival.",
          yours: "Saying no kindly and offering an alternative that exists.",
          wrong: [
            { text: "Parking: the hotel has its own car park for guests.", error: "The hotel has no car park. The copilot has answered what the guest wanted to hear, and they will arrive by car with nowhere to leave it.", kind: "invencio", keep: ["own"] },
            { text: "Parking: there is a public car park 200 m away and we will reserve a space for you.", error: "Nobody can reserve a space in a public car park. The copilot has promised a service that does not exist.", kind: "decisio", keep: ["reserve"] },
          ],
        },
        { text: "We look forward to welcoming you. Kind regards, the reception team." },
      ],
      tip: "Paste into the AI only the booking details it needs (no name, phone number or card) and ask: “Use only these details; if they ask about a service that is not listed here, say we will check”.",
      practised: ["revisarIA", "client", "precisio"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Translate the directions to the office into English", lane: "ia", why: "It is a short, neutral text that AI translates well. Check the street names and numbers." },
    { task: "Correct the spelling of a notice for the waiting room", lane: "ia", why: "Correcting is easy for AI and can be checked at a glance." },
    { task: "Summarise the shift notes (without personal data) for the afternoon shift", lane: "ia", why: "Sorting notes is quick with AI. Check no pending task has been lost." },
    { task: "Reply to a negative online review", lane: "junts", why: "AI gives you a calm draft; you decide what to acknowledge and what to offer." },
    { task: "Prepare a script for appointment reminder calls", lane: "junts", why: "AI organises the script; you add what can and cannot be said, and the house tone." },
    { task: "Deal with someone who gets angry because their booking does not show up", lane: "jo", why: "Calming an angry person and finding a solution takes presence and judgement: it is not delegated." },
    { task: "Decide whether to make an exception to the cancellation policy", lane: "jo", why: "It is a decision with a cost for the company: it depends on the case and on who is responsible." },
    { task: "Explain to an older person how booking an appointment by phone works", lane: "jo", why: "Patience, listening and adapting to the person: this is human work." },
  ],
  prompts: [
    {
      task: "Someone asks by email whether they can come to the hotel with their dog.",
      options: [
        { text: "Tell them yes, we are a pet-friendly hotel.", why: "The AI does not know your policy: it may promise conditions that do not exist." },
        {
          text: "Write a short reply: dogs up to 10 kg are allowed, with a supplement of €15 per night, and guests must let us know before arriving. Use only these details.",
          best: true,
          why: "It gives the exact conditions and a clear limit: the AI only supplies the words.",
        },
        { text: "Write the perfect reply to win this customer's loyalty.", why: "“Perfect” says nothing about the conditions: the AI will fill the gap with promises." },
      ],
    },
    {
      task: "You want a script for handling calls about delayed deliveries.",
      options: [
        {
          text: "Write a short phone script: the delay is 3 days because of a transport strike, new orders are not affected, and anyone who wants to cancel can do so at no cost. Do not promise any date that is not listed here.",
          best: true,
          why: "Facts, options and a limit: the script will not promise what you cannot deliver.",
        },
        { text: "Write a script that calms people down.", why: "Without the facts, the AI will calm people with invented promises." },
        { text: "Write every possible answer to any complaint.", why: "Too broad: you will get generic pages that are no use for this case." },
      ],
    },
    {
      task: "Someone writes to you in English and you want to reply in the same language.",
      options: [
        { text: "Reply to them yourself in English with whatever you think is best.", why: "You are letting it decide the content of the reply: that is exactly what should not be delegated." },
        {
          text: "Translate this message into Catalan. Then translate my reply into English without adding anything or changing dates or amounts.",
          best: true,
          why: "The AI translates both ways and you decide the content.",
        },
        { text: "Translate my reply and improve it so it sounds more commercial.", why: "If you ask it to improve the reply, it will change what you say: translating and rewriting are different jobs." },
      ],
    },
  ],
};
