// English version of ../comptabilitat.ts (accounting, payroll and finance clerks, ISCO 43). Same
// structure as the Catalan object (see ../shape.ts). Every company, invoice and amount is made up.

import type { Family } from "../types";

export const COMPTABILITAT_EN: Family = {
  id: "comptabilitat",
  name: "Accounting and finance",
  examples: "accounting assistants, payroll, invoicing, treasury",
  isco: ["43"],
  flights: [
    {
      id: "f-comptabilitat-pagaments",
      title: "Payment forecast",
      task: "Prepare the week's payment forecast",
      brief: "The copilot has prepared the payment forecast from the list in the accounting software. Would you pass it to management like this?",
      notesTitle: "The list from the accounting software",
      notes: [
        "Week from Monday 14/12/2026 to Friday 18/12/2026",
        "Fusteria Vall, SL · invoice F-0912 · €1,210.00 · due Tuesday 15/12 · bank transfer",
        "Neteges Clar, SCCL · invoice 2026/388 · €484.00 · due Thursday 17/12 · direct debit (the bank collects it)",
        "Rent for the premises · €1,850.00 · Friday 18/12 · direct debit",
        "Transports Mir, SL · invoice 731 · €302.50 · disputed over a wrong amount: not to be paid until they send the credit note",
        "The forecast is internal: for management only",
      ],
      draftTitle: "PAYMENT FORECAST · WEEK OF 14/12",
      slots: [
        {
          text: "Tuesday 15/12: Fusteria Vall, SL, invoice F-0912, €1,210.00 by bank transfer.",
          keep: ["Fusteria Vall", "transfer"],
          matters: "A transfer, once made, cannot be undone with a click: the amount and the date must be checked beforehand.",
          yours: "Checking each payment against the invoice and the due date in the software.",
          wrong: [
            { text: "Tuesday 15/12: Fusteria Vall, SL, invoice F-0912, €1,120.00 by bank transfer.", error: "The amount is €1,210.00. The copilot has swapped two digits, and a transfer for less leaves the invoice partly unpaid.", kind: "xifra", keep: ["Fusteria Vall"] },
            { text: "Thursday 17/12: Fusteria Vall, SL, invoice F-0912, €1,210.00 by bank transfer.", error: "It is due on Tuesday 15/12. Paying it two days late can mean late-payment interest and an annoyed supplier.", kind: "data", keep: ["Fusteria Vall", "Thursday"] },
          ],
        },
        {
          text: "Thursday 17/12: Neteges Clar, SCCL, invoice 2026/388, €484.00, direct debit (no action needed).",
          keep: ["direct debit"],
          matters: "Knowing what is paid automatically and what must be paid by hand avoids paying twice.",
          yours: "Knowing how each supplier is paid.",
          wrong: [
            { text: "Thursday 17/12: Neteges Clar, SCCL, invoice 2026/388, €484.00: a bank transfer must be made.", error: "It is a direct debit: the bank collects it automatically. If you also make a transfer, you will pay it twice.", kind: "matis", keep: ["transfer"] },
            { text: "Thursday 17/12: Neteges Clar, SCCL, invoice 2026/388, €448.00, direct debit (no action needed).", error: "The amount is €484.00. If you write down €448.00, the forecast balance will not match the real charge.", kind: "xifra", keep: ["direct debit"] },
          ],
        },
        {
          text: "Friday 18/12: rent for the premises, €1,850.00, direct debit.",
          keep: ["rent"],
          matters: "The forecast is there to show whether there will be enough money in the account: every line counts.",
          yours: "Checking that the forecast balance makes sense with what you know about the company.",
          wrong: [
            { text: "Friday 18/12: rent for the premises, €18,500.00, direct debit.", error: "The rent is €1,850.00. An extra zero turns the cash forecast upside down.", kind: "xifra", keep: ["rent"] },
            { text: "Friday 18/12: rent for the premises, €1,850.00, direct debit, and the December payroll.", error: "Payroll is not on this week's list. The copilot has added a usual end-of-month payment that does not belong here and inflates the forecast.", kind: "invencio", keep: ["rent", "payroll"] },
          ],
        },
        {
          text: "Transports Mir, SL, invoice 731: on hold until they send the credit note for the wrong amount.",
          keep: ["on hold", "credit note"],
          matters: "Exceptions (disputes, holds) are what most easily gets lost when someone summarises.",
          yours: "Remembering why an invoice is on hold and who has to release it.",
          wrong: [
            { text: "Transports Mir, SL, invoice 731, €302.50: to be paid on Tuesday 15/12 by bank transfer.", error: "This invoice is disputed and is not paid until the credit note arrives. The copilot has scheduled for payment an invoice that someone had stopped.", kind: "decisio", keep: ["paid"] },
            { text: "Transports Mir, SL, invoice 731: cancelled.", error: "It is not cancelled: it is on hold until the credit note arrives. If you cancel it, the debt disappears from the books but not from reality.", kind: "matis", keep: ["cancelled"] },
          ],
        },
        {
          text: "Total to pay by bank transfer this week: €1,210.00.",
          keep: ["transfer"],
          matters: "The total decides whether everything can be paid or something has to be postponed.",
          yours: "Adding up with the spreadsheet or the software, never with the AI.",
          wrong: [
            { text: "Total to pay by bank transfer this week: €3,544.00.", error: "Only the Fusteria Vall invoice (€1,210.00) is paid by transfer. The copilot has also added the direct debits (€484.00 and €1,850.00), which the bank already collects.", kind: "xifra", keep: ["transfer"] },
            { text: "Total to pay by bank transfer this week: €1,512.50.", error: "€1,512.50 includes the Transports Mir invoice that is on hold. Only €1,210.00 is to be paid by transfer.", kind: "xifra", keep: ["transfer"] },
          ],
        },
        {
          text: "To: management, for approval.",
          keep: ["management"],
          matters: "A payment forecast reveals the company's financial situation and the terms agreed with other companies.",
          yours: "Deciding who may see financial information.",
          wrong: [
            {
              text: "To: management and all the suppliers on the list, so they know when they will be paid.",
              error: "The forecast is internal. Sending it to the suppliers exposes what is paid to each one, what is held back and the company's cash position.",
              kind: "destinatari",
              keep: ["suppliers"],
            },
          ],
        },
      ],
      tip: "If you ask an AI to sort payments, give it the list without bank account numbers and ask: “Do not add anything up and do not change any amount or date”. Totals go in the spreadsheet.",
      practised: ["revisarIA", "precisio", "confidencialitat"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Write a polite payment reminder to a customer", lane: "ia", why: "It is a routine text. You add the invoice, the amount and the date, and check it." },
    { task: "Explain in simple words what a corrective invoice is", lane: "ia", why: "AI explains general concepts well. If you have to apply it, check against the regulations or with the accountants." },
    { task: "Make an email template to request missing invoices", lane: "ia", why: "A template with blanks is easy for AI; you fill in the details." },
    { task: "Spot possible duplicate invoices in a long list", lane: "junts", why: "AI can point out candidates; you confirm each one in the software before touching anything." },
    { task: "Prepare the letter claiming an overdue debt", lane: "junts", why: "AI does the draft; you (or whoever is responsible) decide the tone, the amounts and the consequences." },
    { task: "Calculate the late-payment interest on an invoice", lane: "jo", why: "AI does not calculate reliably: it is done with the spreadsheet or the software, and you check it." },
    { task: "Decide whether to postpone a payment when the balance is too low", lane: "jo", why: "It is a decision with consequences for the company and for a supplier." },
    { task: "Check the payroll before sending it to the bank", lane: "jo", why: "It is personal, confidential data, and a mistake affects someone's pay." },
  ],
  prompts: [
    {
      task: "You want the AI to help you write a payment reminder to a customer.",
      options: [
        {
          text: "Write a short, polite reminder: invoice 2026-305, €726.00, due on 30/11. Ask when they will pay it. Do not mention interest or legal action.",
          best: true,
          why: "Exact details, the tone and limits: it will not threaten anything nobody has decided.",
        },
        { text: "Write a firm reminder so they pay right away.", why: "Without details and with that tone, the AI may threaten consequences the company has not decided." },
        { text: "I am pasting the customer's whole invoice history: write them a reminder.", why: "The AI does not need the whole history: give it only the outstanding invoice." },
      ],
    },
    {
      task: "You have to record a transaction you have never handled before.",
      options: [
        { text: "Book this invoice for me and give me the final journal entries.", why: "The AI will give you entries with great confidence, even if they are wrong. The responsibility would be yours." },
        {
          text: "Explain how an invoice with equivalence surcharge is normally recorded, with an example using made-up figures, and tell me which section of the regulations covers it so I can check.",
          best: true,
          why: "You use the AI to understand, with a fictitious example and a source to verify it.",
        },
        { text: "What is the equivalence surcharge?", why: "It will answer, but without telling you where to check it or whether it applies to your case." },
      ],
    },
    {
      task: "You have 200 bank transactions and want to find the ones that are not reconciled.",
      options: [
        { text: "Reconcile the bank for me.", why: "Too vague: it does not know what to compare against or what to do with the differences." },
        { text: "Tell me which transactions are wrong and correct them.", why: "The AI should not correct entries: it should only help you find where to look." },
        {
          text: "Compare these two lists (bank transactions and entries in the software, without people's names) and make a table of the ones with no match by amount and date. Do not add up or correct anything.",
          best: true,
          why: "A mechanical, checkable task, without personal data; deciding what to do is up to you.",
        },
      ],
    },
  ],
};
