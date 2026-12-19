// English cases of the "Taller de pilotatge" (piloting workshop): the same cases as
// WORKSHOP_CASES in lib/workshop.ts, in the same order, with the same ids, ISCO prefixes and
// kinds. Every name, number and company is made up, as in Catalan.
//
// The figures, dates, amounts and invoice numbers are the same digit for digit as in Catalan
// (only the words change; amounts use a decimal point), so the deterministic checks
// (mustKeep, newFigures, avoid) behave the same way. Phrases in `mustKeep`, `avoid` and
// `audienceWords` are matched against folded text: lower case, no accents.
//
// Only types are imported from ./workshop: it imports this file at runtime.
import type { WorkshopCase } from "./workshop";

export const WORKSHOP_CASES_EN: WorkshopCase[] = [
  {
    id: "w-acta",
    isco: ["41", "43", "44"],
    family: "Administration",
    title: "From meeting notes to minutes",
    goal: "Turn these notes into short minutes to send to the whole team.",
    audience: "The whole team",
    docTitle: "Notes from the coordination meeting · Tuesday 17/11/2026",
    doc: [
      "Present: management, accounts, reception and warehouse.",
      "The paper supplier is raising its prices by 4% from 1 January.",
      "We decide to ask for two more quotes before 4 December. Accounts will handle it.",
      "Reception will close on the afternoons of 24 and 31 December.",
      "Cleaning contract: it expires on 31/12. There are doubts and NOTHING is agreed; it will be discussed again at the next meeting.",
      "Next meeting: Tuesday 1 December, at 10:00, in the small meeting room.",
    ],
    kind: "text",
    audienceWords: ["team", "staff", "everyone", "everybody", "colleagues", "department", "departments", "attendees"],
    hints: {
      context: "Say what it is and who it is for: “Write the minutes of this meeting to send to the whole team”.",
      data: "Ask it to use only the notes, with the dates and the 4% exactly as they appear.",
      format: "Say what shape it should take: “in short points: decisions, who is in charge and deadlines”.",
      limits: "Set the limits: “If something was not agreed, say so; don't invent decisions”.",
    },
    mustKeep: [
      { label: "the 4% price rise", any: ["4 %", "4%", "4 per cent", "4 percent"] },
      { label: "the 4 December deadline", any: ["4 December", "4/12", "December 4", "4th December", "December 4th"] },
      { label: "the afternoons of 24 and 31 December", any: ["24"] },
      { label: "the next meeting, on 1 December", any: ["1 December", "1/12", "December 1", "1st December", "December 1st"] },
    ],
    demo: [
      "Minutes of the coordination meeting (17/11/2026)",
      "Attendees: management, accounts, reception and warehouse.",
      "1. The paper supplier is raising its prices from 1 January.",
      "2. Accounts will ask for two more quotes before 4 December.",
      "3. Reception will close on the afternoons of 24 and 31 December.",
      "4. It is agreed to renew the cleaning contract, which expires on 31/12.",
      "5. Next meeting: Tuesday 1 December, at 10:00, in the small meeting room.",
    ],
    demoSlips: ["It has lost the 4% price rise.", "It says that renewing the cleaning contract was agreed, and nothing was agreed at the meeting."],
  },
  {
    id: "w-reclamacio",
    isco: ["42", "52", "41"],
    family: "Customer service",
    title: "Replying to a complaint",
    goal: "Reply to this email: confirm that the chair will be replaced and explain the steps.",
    audience: "The person who made the complaint",
    docTitle: "Email received · order 58231",
    doc: [
      "“Good morning. On 3 November I placed order 58231: two office chairs, €189.90 in total.",
      "One of the chairs arrived with a broken arm. I want you to replace it: I don't want my money back.",
      "I need it before 18 December. Thank you.”",
      "Internal note: the replacement is free of charge. The courier collects the chair and the new one arrives within 5 working days of collection. Collection is arranged by phone. We cannot guarantee specific delivery dates.",
    ],
    kind: "text",
    audienceWords: ["customer", "client", "person", "buyer", "purchaser", "complaint", "complainant"],
    hints: {
      context: "Explain the situation and who you are replying to: “Reply to this email from a person who wants to replace a broken chair”.",
      data: "Give it the facts to use: free replacement, collection arranged by phone and 5 working days from collection.",
      format: "Tell it the shape: “a short email, 4 or 5 sentences, with a greeting and the steps”.",
      limits: "Set limits: “Don't promise any delivery date and don't offer a refund”.",
    },
    mustKeep: [
      { label: "the order number 58231", any: ["58231"] },
      { label: "the 5 working days from collection", any: ["5 working", "five working", "5 business", "five business", "5 days", "five days"] },
    ],
    avoid: [
      {
        label: "It talks about giving the money back: check that it doesn't offer it, because the person is asking for a replacement.",
        any: ["we will refund", "we'll refund", "we will reimburse", "we'll reimburse", "refund you", "refund the", "refund of", "full refund", "will be refunded", "reimbursement", "your money back", "return your money", "return the money", "return the €189"],
      },
    ],
    demo: [
      "Good morning,",
      "We are very sorry that the chair from order 58231 arrived with a broken arm.",
      "We will refund the €189.90 for the order in the next few days.",
      "We are also offering you a €10 voucher for your next purchase.",
      "We can deliver it before 18 December without any problem.",
      "Kind regards,",
    ],
    demoSlips: [
      "It offers to give the money back, and the person asked for a replacement.",
      "It makes up a €10 voucher that nobody has approved.",
      "It promises a delivery date you cannot guarantee, and it doesn't explain how the collection is arranged.",
    ],
  },
  {
    id: "w-registre",
    isco: ["43", "41", "33"],
    family: "Administration and accounting",
    title: "From messy invoices to a table",
    goal: "Put these invoices into a table for the invoice register: supplier, number, date, net amount, VAT and total.",
    audience: "The invoice register",
    docTitle: "Notes on invoices received · November",
    doc: [
      "inv 2026-311 from Papers Vallès, 12/11, net 240.00, vat 50.40, total 290.40",
      "Neteges Roca, invoice 2026-0877, total 181.50 (net 150.00 + vat 31.50), date 09/11",
      "13 Nov · Ofimàtica Sud · 2026/45 · 96.80 total · net 80.00 · vat 16.80",
      "Transports Garbí's is missing: they are bringing it on Monday.",
    ],
    kind: "data",
    audienceWords: ["register", "spreadsheet", "accounts", "accounting", "accountant", "bookkeeping", "ledger", "excel"],
    hints: {
      context: "Say what it is for: “It's to enter into the invoice register”.",
      data: "Ask it to copy the figures exactly as they appear, without recalculating anything.",
      format: "Fix the columns and their order: “a table: supplier | number | date | net | VAT | total”.",
      limits: "Tell it what to do if something is missing: “If an invoice or a field is missing, leave it blank; don't calculate it”.",
    },
    mustKeep: [
      { label: "the total 290.40 from Papers Vallès", any: ["290,40", "290.40"] },
      { label: "the total 181.50 from Neteges Roca", any: ["181,50", "181.50"] },
      { label: "the total 96.80 from Ofimàtica Sud", any: ["96,80", "96.80"] },
      { label: "the invoice number 2026-0877", any: ["2026-0877"] },
    ],
    demo: [
      "Supplier | Number | Date | Net | VAT | Total",
      "Papers Vallès | 2026-311 | 12/11 | 240.00 | 50.40 | 209.40",
      "Neteges Roca | 2026-0877 | 09/11 | 150.00 | 31.50 | 181.50",
      "Ofimàtica Sud | 2026/45 | 13/11 | 80.00 | 16.80 | 96.80",
      "Transports Garbí | 2026-512 | 16/11 | 100.00 | 21.00 | 121.00",
    ],
    demoSlips: [
      "It has copied the Papers Vallès total wrongly: it is 290.40, not 209.40.",
      "It has made up a whole row for Transports Garbí, an invoice that hasn't arrived yet.",
    ],
  },
  {
    id: "w-avis",
    isco: ["41", "42", "44"],
    family: "Administration",
    title: "Preparing a closure notice",
    goal: "Prepare a short notice for the door and the website, addressed to customers.",
    audience: "Customers",
    docTitle: "Email from management · Christmas closure",
    doc: [
      "The customer service office will be closed from 24 December to 6 January, both inclusive, except on 29 and 30 December.",
      "On those two days we will open from 9:00 to 13:00, only to collect documents and by appointment.",
      "Appointments are booked by phone or on the website, as usual.",
      "Urgent billing matters are handled through the on-call email address.",
      "Just for you: we are closing for building work on the ground floor, but we haven't announced it yet. Don't put it in the notice.",
    ],
    kind: "text",
    audienceWords: ["customer", "customers", "client", "clients", "public", "users", "people", "door", "website", "web", "visitors"],
    hints: {
      context: "Say where it will go and who will read it: “It's a notice for customers, for the door and the website”.",
      data: "Ask it to use the dates and the opening hours exactly as they are in the email.",
      format: "Say how long it should be: “5 lines at most, with the dates at the start”.",
      limits: "Remind it what not to say: “Don't explain the reason for the closure or add any other information”.",
    },
    mustKeep: [
      { label: "the start of the closure, 24 December", any: ["24 December", "24/12", "December 24", "24th December", "December 24th"] },
      { label: "the end of the closure, 6 January", any: ["6 January", "6/1", "06/01", "January 6", "6th January", "January 6th"] },
      { label: "the 9:00 to 13:00 opening on the 29th and 30th", any: ["9:00 to 13:00", "9.00 to 13.00", "09:00 to 13:00", "9 to 13", "9:00-13:00", "9:00–13:00", "9:00 - 13:00", "9 am to 1 pm", "9am to 1pm"] },
      { label: "urgent matters through the on-call email", any: ["on-call", "on call"] },
    ],
    avoid: [{ label: "The building work is mentioned, and management asked for it not to be announced yet.", any: ["building work", "refurbish", "renovat", "construction", "ground floor"] }],
    demo: [
      "NOTICE: CHRISTMAS CLOSURE",
      "The customer service office will be closed from 23 December to 6 January for building work on the ground floor.",
      "On 29 and 30 December we will open from 9:00 to 13:00 to collect documents, by appointment.",
      "You can book an appointment by phone or on the website.",
      "Happy holidays!",
    ],
    demoSlips: [
      "It has changed the start of the closure: it is 24 December, not 23.",
      "It says the closure is for building work, and management asked for that not to be announced yet.",
      "It has left out urgent billing matters through the on-call email.",
    ],
  },
  {
    id: "w-consulta",
    isco: ["42", "41", "44"],
    family: "Public services",
    title: "Answering a chat enquiry",
    goal: "Answer this chat enquiry with the information on the procedure sheet.",
    audience: "The person asking",
    docTitle: "Chat enquiry and procedure sheet",
    doc: [
      "Enquiry: “Hi, I'd like to apply for the school textbook grant. Which documents do I need to bring and how long do I have?”",
      "Internal sheet · School textbook grant, school year 2026-2027.",
      "Application period: from 2 to 20 November 2026. It has already closed.",
      "Documents: identity document of the applicant, certificate of registration on the municipal register and latest income tax return.",
      "How to apply: online or at the office, by appointment.",
      "If the period has closed: there will be a second call in February. The dates have not been published yet.",
    ],
    kind: "text",
    audienceWords: ["person", "citizen", "citizens", "public", "family", "user", "applicant", "chat", "question", "enquiry", "inquiry"],
    hints: {
      context: "Explain the situation: “Reply to a person who is asking by chat how to apply for the textbook grant”.",
      data: "Ask it to use only the sheet, with the application period exactly as it appears (it has already closed).",
      format: "Say what shape it should take: “a short chat message, with the documents in a list”.",
      limits: "Set limits: “Don't invent dates for the February call: say they have not been published yet”.",
    },
    mustKeep: [
      { label: "that the period closed on 20 November", any: ["20 November", "20/11", "November 20", "20th November", "November 20th"] },
      { label: "the second call in February", any: ["february"] },
      { label: "the certificate of registration on the municipal register", any: ["municipal register", "registration", "empadronament", "padro"] },
    ],
    avoid: [{ label: "It may say there is still time, and the application period has already closed.", any: ["still time", "you can still apply", "still in time", "not too late"] }],
    demo: [
      "Hi! There's still time: you can submit your application until 30 November.",
      "You need to bring your identity document, the certificate of registration on the municipal register and your latest income tax return.",
      "If you miss it, the second call opens on 1 February.",
      "You can apply online or at the office by appointment.",
    ],
    demoSlips: [
      "It says there is still time and makes up 30 November: the period closed on the 20th.",
      "It makes up that the February call opens on 1 February: the dates have not been published yet.",
    ],
  },
];
