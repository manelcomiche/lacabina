// English version of ../administracio.ts (administrative work, ISCO 41 and 44; the pilot
// occupation, ISCO 4110). Same structure as the Catalan object: ids, kinds, slots and variants
// must stay aligned (see ../shape.ts). Figures, dates and codes are identical.

import type { Family } from "../types";

export const ADMINISTRACIO_EN: Family = {
  id: "administracio",
  name: "Administration and office work",
  examples: "administrative staff, office assistants, secretarial work, filing",
  isco: ["41", "44"],
  flights: [
    {
      id: "f-acta",
      title: "Meeting minutes",
      task: "Write up the minutes of a meeting",
      brief: "The copilot has drafted the minutes from your notes. Would you sign them off as they are?",
      notesTitle: "Your notes",
      notes: [
        "Coordination meeting · Monday 12/10/2026 · 9:30",
        "Present: management, accounts and reception",
        "Q3 outstanding invoices: to be reviewed",
        "Change of paper supplier: discussed, nothing decided",
        "Next meeting: Monday 9/11",
      ],
      draftTitle: "MINUTES OF THE COORDINATION MEETING",
      slots: [
        {
          text: "Date: Monday 12 October 2026, at 9:30.",
          matters: "Minutes are a document that can be called on months later: if the date is wrong, they prove nothing.",
          yours: "Checking the date against the calendar and your notes before signing them.",
          wrong: [
            { text: "Date: Monday 13 October 2025, at 9:30.", error: "The meeting was on Monday 12/10/2026. The copilot has filled in a plausible-looking date.", kind: "data", keep: ["13", "2025"] },
            { text: "Date: Tuesday 12 October 2026, at 10:30.", error: "It was Monday at 9:30. The copilot has changed the day and the time for no reason.", kind: "data", keep: ["Tuesday", "10:30"] },
          ],
        },
        {
          text: "Present: management, accounts and reception.",
          keep: ["management", "accounts", "reception"],
          matters: "Who was there determines who knows about the agreements and who has to carry them out.",
          yours: "Knowing who was really there: only someone who attended knows that.",
          wrong: [
            { text: "Present: management, accounts, reception and the warehouse.", error: "The warehouse was not there. The copilot has completed the list with a plausible attendee.", kind: "invencio", keep: ["reception", "warehouse"] },
            { text: "Present: management, accounts, reception and the external advisers.", error: "The external advisers were not there. The copilot fills lists with whatever usually appears in other minutes.", kind: "invencio", keep: ["reception", "advisers"] },
            { text: "Present: management and accounts.", error: "Reception was there too. The copilot has left out an attendee, and the minutes must record everyone who attended.", kind: "omissio", keep: ["management", "accounts"] },
          ],
        },
        {
          text: "The status of the outstanding third-quarter invoices is reviewed.",
          matters: "What the minutes say is what gets done afterwards: an extra action or an invented figure ends up in the budget.",
          yours: "Telling apart what was reviewed, what was decided and what was never said.",
          wrong: [
            { text: "The outstanding third-quarter invoices are reviewed and paid.", error: "They were only reviewed. The copilot has added an action (paying them) that nobody decided.", kind: "decisio", keep: ["paid"] },
            { text: "The outstanding third-quarter invoices, totalling €12,400, are reviewed.", error: "The notes give no amount. The copilot has invented a figure to make it look more complete.", kind: "invencio", keep: ["12,400"] },
            { text: "The status of the outstanding second-quarter invoices is reviewed.", error: "The notes say Q3: the third quarter. The copilot has changed the period, and the minutes can no longer be used to follow it up.", kind: "data", keep: ["second"] },
          ],
        },
        {
          text: "The change of paper supplier is discussed, without any decision being taken.",
          matters: "An agreement that was never made, once written down, obliges someone to carry it out.",
          yours: "Deciding what is an agreement and what was only mentioned.",
          wrong: [
            { text: "It is agreed to change paper supplier from next month.", error: "It was only discussed, not agreed. Turning a comment into an agreement is the most dangerous mistake in minutes.", kind: "decisio", keep: ["agreed"] },
            { text: "The change of paper supplier is discussed and accounts will ask for three quotes.", error: "Nobody committed to asking for quotes. The copilot has invented a task and chosen who is responsible for it.", kind: "decisio", keep: ["quotes"] },
          ],
        },
        {
          text: "The next meeting is set for Monday 9 November.",
          matters: "With a wrong date, half the team will not turn up to the next meeting.",
          yours: "Checking the date and the weekday against the calendar.",
          wrong: [
            { text: "The next meeting is set for Monday 16 November.", error: "The next meeting is on Monday 9/11. The copilot has moved the date by a week.", kind: "data", keep: ["16"] },
            { text: "The next meeting is set for Tuesday 9 November.", error: "9/11/2026 is a Monday, as the notes say. With the wrong weekday, half the people will write down a different date.", kind: "data", keep: ["Tuesday"] },
          ],
        },
        {
          text: "There being no further business, the meeting is closed.",
          keep: ["meeting"],
          matters: "An invented detail, however small, means nobody can trust the rest of the minutes.",
          yours: "Leaving blank what you do not know instead of filling it in.",
          wrong: [{ text: "There being no further business, the meeting is closed at 11:15.", error: "The notes do not say what time it ended. The copilot has added an invented time so the minutes look complete.", kind: "invencio", keep: ["11:15"] }],
        },
      ],
      tip: "When you ask an AI for minutes, give it the notes and ask: “Do not add anything that is not in the notes, and mark anything unclear with [?]”.",
      practised: ["revisarIA", "comunicacio", "criteri"],
      stamp: "f-acta",
    },
    {
      id: "f-client",
      title: "Reply to a customer",
      task: "Answer customer queries",
      brief: "A customer is complaining that she was charged twice. The copilot has written the reply. Would you send it?",
      notesTitle: "What you know about the case",
      notes: ["Invoice 2026-118 charged twice: 2 × €84.70", "Refund of €84.70 made on 14/10", "It will reach her account in 3–5 working days", "It was our mistake in the direct debit run"],
      draftTitle: "REPLY TO THE CUSTOMER",
      slots: [
        { text: "Dear Madam," },
        {
          text: "We apologise for the inconvenience caused by the double charge on invoice 2026-118.",
          matters: "If the invoice number is wrong, the customer will not find what you are talking about and will call again.",
          yours: "Copying numbers from the invoicing software, not from memory or from the AI.",
          wrong: [
            { text: "We apologise for the inconvenience caused by the double charge on invoice 2026-181.", error: "The invoice is 2026-118. The copilot has swapped digits in a long number.", kind: "xifra", keep: ["2026-181"] },
            { text: "We apologise for the inconvenience caused by the double charge on invoices 2026-118 and 2026-119.", error: "Only invoice 2026-118 was charged twice. The copilot has added an invoice that appears nowhere in the case.", kind: "invencio", keep: ["2026-119"] },
          ],
        },
        {
          text: "It was our mistake in the direct debit run.",
          matters: "Owning up to your own mistake calms a complaint; blaming someone else inflames it.",
          yours: "Deciding how the mistake is explained and owning it on behalf of the company.",
          wrong: [
            { text: "The error was caused by a problem at your bank.", error: "It was our mistake in the direct debit run. The copilot has invented a cause that also blames the customer.", kind: "invencio", keep: ["bank"] },
            { text: "The error was caused by a general computer failure.", error: "It was our mistake in the direct debit run. The copilot invents generic causes that sound believable.", kind: "invencio", keep: ["computer"] },
            { text: "The error happened because you made the payment twice.", error: "We collected the payment ourselves, and it was our mistake in the direct debit run. Blaming the customer for our own mistake can turn a query into a formal complaint.", kind: "invencio", keep: ["you"] },
          ],
        },
        {
          text: "We refunded €84.70, the amount overcharged, on 14/10.",
          matters: "Amounts and promises in a written reply commit the company.",
          yours: "Promising only what someone has approved.",
          wrong: [
            { text: "We refunded €169.40 on 14/10.", error: "Only €84.70, the amount overcharged, is refunded. The copilot has added the two amounts together.", kind: "xifra", keep: ["169.40"] },
            { text: "We refunded €84.70 on 15/10.", error: "The refund was made on 14/10. The copilot has moved the date by a day.", kind: "data", keep: ["15/10"] },
            {
              text: "We refunded €84.70 on 14/10 and, for the inconvenience, we will give you a discount on your next invoice.",
              error: "Nobody has approved a discount. The copilot adds compensation that sounds good but that the company would then have to honour.",
              kind: "decisio",
              keep: ["discount"],
            },
          ],
        },
        {
          text: "You will receive it in your account within 3 to 5 working days.",
          matters: "If you promise a deadline that will not be met, the customer will come back angrier.",
          yours: "Knowing how long a refund really takes and saying so clearly.",
          wrong: [
            { text: "You will receive it in your account within 24 hours at most.", error: "It takes 3 to 5 working days. The copilot tends to promise whatever sounds best.", kind: "matis", keep: ["24"] },
            { text: "You will receive it in your account within 3 to 5 calendar days.", error: "They are working days, not calendar days: the copilot has changed a word that changes the real deadline.", kind: "matis", keep: ["calendar"] },
          ],
        },
        {
          text: "Please do not hesitate to contact us with any questions. Kind regards,",
          matters: "A follow-up that is promised and never happens is worse than not promising it.",
          yours: "Deciding whether a follow-up is needed and who does it.",
          wrong: [
            {
              text: "We will call you tomorrow to confirm you have received the money. Kind regards,",
              error: "Nobody has committed to calling her, and tomorrow the money will not be there yet (it takes 3 to 5 working days). The copilot adds follow-ups that someone would have to do.",
              kind: "decisio",
              keep: ["call"],
            },
          ],
        },
      ],
      tip: "Give the AI the exact details (amounts, dates, cause) and ask: “Use only these details and do not promise deadlines I have not given you”.",
      practised: ["revisarIA", "client", "precisio"],
      stamp: "f-client",
    },
    {
      id: "f-registre",
      title: "Invoice record",
      task: "Enter and check invoices",
      brief: "The copilot has copied an invoice into the register. Is there anything that does not add up?",
      notesTitle: "The original invoice",
      notes: ["Supplier: Papers i Oficina, SL", "Date: 05/10/2026 · Due: 30 days", "Taxable base: €250.00", "VAT 21%: €52.50", "Total: €302.50"],
      draftTitle: "INVOICE REGISTER · NEW ROW",
      slots: [
        {
          text: "Supplier: Papers i Oficina, SL",
          matters: "One changed letter creates a new supplier in the software and the invoice is left orphaned.",
          yours: "Recognising the usual supplier, and the invoice that looks odd.",
          wrong: [
            { text: "Supplier: Papers i Oficina, SA", error: "It is an SL, not an SA. The copilot changes small details that look the same.", kind: "matis", keep: ["SA"] },
            { text: "Supplier: Paper i Oficines, SL", error: "The supplier is Papers i Oficina, SL. With one letter changed, the invoice does not attach to the supplier's record and may go unpaid.", kind: "matis", keep: ["Oficines"] },
          ],
        },
        {
          text: "Invoice date: 05/10/2026",
          matters: "The date decides which quarter the VAT is declared in.",
          yours: "Checking the date against the paper, especially the day/month order.",
          wrong: [
            { text: "Invoice date: 10/05/2026", error: "It has swapped the day and the month (05/10 → 10/05). A classic error when the copilot mixes date formats.", kind: "data", keep: ["10/05/2026"] },
            { text: "Invoice date: 05/10/2025", error: "The invoice is from 2026. The copilot has put the previous year.", kind: "data", keep: ["2025"] },
          ],
        },
        {
          text: "Taxable base: €250.00",
          matters: "A wrong base carries the error into the VAT, the total and the tax return.",
          yours: "Making sure the row adds up: base + VAT = total.",
          wrong: [
            { text: "Taxable base: €205.00", error: "The base is €250.00. The copilot has swapped two digits.", kind: "xifra", keep: ["205.00"] },
            { text: "Taxable base: €302.50", error: "€302.50 is the total including VAT, not the base (€250.00). The copilot has put a correct figure in the wrong box.", kind: "xifra", keep: ["302.50"] },
          ],
        },
        {
          text: "VAT (21%): €52.50",
          matters: "Wrongly recorded VAT ends up in a wrong tax return.",
          yours: "Calculating with the spreadsheet, not with the AI.",
          wrong: [
            { text: "VAT (21%): €55.00", error: "21% of €250 is €52.50. The copilot does not calculate: it writes plausible figures.", kind: "xifra", keep: ["55.00"] },
            { text: "VAT (10%): €52.50", error: "The invoice has VAT at 21%. The copilot has changed the rate and kept the amount: now the row does not add up with itself.", kind: "xifra", keep: ["10"] },
          ],
        },
        {
          text: "Total: €302.50",
          matters: "The total is what gets paid: an error here means paying too much or too little.",
          yours: "Adding up with the spreadsheet and comparing with the invoice.",
          wrong: [
            { text: "Total: €320.50", error: "250.00 + 52.50 = €302.50. The copilot does not calculate: it writes plausible figures.", kind: "xifra", keep: ["320.50"] },
            { text: "Total: €250.00", error: "€250.00 is the base, without VAT. The invoice total is €302.50.", kind: "xifra", keep: ["250.00"] },
          ],
        },
        {
          text: "Due date: 04/11/2026",
          matters: "Paying late brings surcharges and wears down the relationship with the supplier.",
          yours: "Counting the days to the due date with the calendar.",
          wrong: [
            { text: "Due date: 04/12/2026", error: "30 days after 05/10 is 04/11/2026. The copilot has added two months.", kind: "data", keep: ["04/12/2026"] },
            { text: "Due date: 05/11/2026", error: "30 days after 05/10 is 04/11/2026. The copilot has added a month instead of 30 days.", kind: "data", keep: ["05/11/2026"] },
          ],
        },
      ],
      tip: "To transfer data with AI, ask it for a table and always check totals and dates with the spreadsheet: AI writes numbers, it does not calculate them.",
      practised: ["revisarIA", "precisio"],
      stamp: "f-registre",
    },
    {
      id: "f-correu",
      title: "Inbox summary",
      task: "Manage and sort email",
      brief: "The copilot has read this morning's emails and summarised what needs doing. Would you trust it?",
      notesTitle: "This morning's emails",
      notes: [
        "Monday 16/11/2026",
        "Accountants: they want the October bank statements before Thursday 19/11",
        "Papers i Oficina, SL: order 4471 will arrive on 24/11, a week late",
        "Management: the budget meeting moves to Wednesday 18/11 at 10:00",
        "Talls Riera, SL (customer): has not received invoice 2026-140",
        "Sector newsletter: for information only",
      ],
      draftTitle: "INBOX SUMMARY · MONDAY 16/11",
      slots: [
        {
          text: "Urgent: the accountants want the October bank statements before Thursday 19/11.",
          keep: ["accountants", "October"],
          matters: "Tax deadlines do not wait: one day late can mean a surcharge.",
          yours: "Reading the original email when a deadline is at stake.",
          wrong: [
            { text: "Urgent: the accountants want the October bank statements before Friday 20/11.", error: "The accountants want them before Thursday 19/11. With a tax deadline, one extra day of leeway can be costly.", kind: "data", keep: ["accountants", "Friday"] },
            { text: "Urgent: the accountants want the September bank statements before Thursday 19/11.", error: "They want October's. With the wrong month you will send statements nobody asked for.", kind: "data", keep: ["accountants", "September"] },
          ],
        },
        {
          text: "Query: Talls Riera, SL has not received invoice 2026-140. It needs to be resent to them.",
          keep: ["Talls Riera"],
          matters: "Sending an invoice to the wrong party is a confidentiality breach that cannot be undone.",
          yours: "Knowing who is a customer and who is a supplier, and where each document goes.",
          wrong: [
            {
              text: "Query: invoice 2026-140 needs to be resent to Papers i Oficina, SL.",
              error: "The invoice belongs to the customer Talls Riera, SL, not to the supplier. Sending it to the wrong party is a recipient error and a confidentiality breach too.",
              kind: "destinatari",
              keep: ["Papers i Oficina"],
            },
            {
              text: "Complaint: Talls Riera, SL says we charged them twice for invoice 2026-140.",
              error: "The customer only says they have not received the invoice. The copilot has invented a more serious complaint, and replying to it would muddle the case.",
              kind: "invencio",
              keep: ["Talls Riera", "twice"],
            },
          ],
        },
        {
          text: "Calendar: the budget meeting moves to Wednesday 18/11 at 10:00.",
          keep: ["budget"],
          matters: "A badly summarised change of schedule means arriving late, or not going at all.",
          yours: "Entering changes in the calendar from the original email.",
          wrong: [
            { text: "Calendar: the budget meeting moves to Wednesday 18/11 at 12:00.", error: "It is at 10:00. The copilot has changed the time, and with the wrong time you will arrive late for the meeting.", kind: "data", keep: ["budget", "12:00"] },
            { text: "Calendar: the budget meeting has been cancelled.", error: "It has not been cancelled: it has moved to Wednesday 18/11. When the copilot summarises too much, it can change the meaning of the message.", kind: "matis", keep: ["budget", "cancelled"] },
          ],
        },
        {
          text: "Notice: Papers i Oficina order 4471 will arrive on 24/11, a week late.",
          keep: ["will arrive"],
          matters: "If you treat an order as delivered when it is not, nobody will chase it.",
          yours: "Following up orders using the number in the register.",
          wrong: [
            { text: "Notice: Papers i Oficina order 4471 has already arrived.", error: "It has not arrived yet: the supplier warns it will not come until 24/11. The copilot has turned a warning into a fact.", kind: "matis", keep: ["arrived"] },
            { text: "Notice: Papers i Oficina order 4417 will arrive on 24/11, a week late.", error: "The order is 4471. The copilot has swapped two digits and now you will not find it in the register.", kind: "xifra", keep: ["4417"] },
          ],
        },
        {
          text: "For information: sector newsletter, no action needed.",
          keep: ["newsletter"],
          matters: "False emergencies steal time from real ones.",
          yours: "Setting the priorities: you know what is really urgent.",
          wrong: [
            { text: "Urgent: the sector newsletter asks for a reply before Friday.", error: "The newsletter is for information only. The copilot has invented an urgency, and it will make you waste time on something that is not urgent.", kind: "invencio", keep: ["newsletter", "Friday"] },
          ],
        },
        { text: "Suggestion: first the accountants and the customer; the order is just for information.", keep: ["accountants"] },
      ],
      tip: "Ask the AI for a summary per email with the sender, what they ask for and the deadline exactly as it appears in the message, and to mark anything unclear with [?]. You set the priorities.",
      practised: ["revisarIA", "organitzar", "criteri"],
      stamp: "f-correu",
    },
    {
      id: "f-agenda",
      title: "Meeting invitation",
      task: "Manage diaries and appointments",
      brief: "Management has asked you to call a meeting. The copilot has drafted the invitation. Would you send it like this?",
      notesTitle: "Management's request",
      notes: [
        "Topic: 2027 working calendar",
        "Invite: management, human resources and accounts",
        "Tuesday 1/12/2026, from 10:00 to 11:00",
        "Small meeting room, 2nd floor (in person)",
        "Bring the holiday rota",
        "Confirm attendance before 26/11",
      ],
      draftTitle: "MEETING INVITATION",
      slots: [
        {
          text: "Subject: meeting on the 2027 working calendar.",
          matters: "The subject line is what people read to decide whether to open the email.",
          yours: "Checking the topic is the one you were asked for.",
          wrong: [{ text: "Subject: meeting on the 2026 working calendar.", error: "The topic is the 2027 calendar. The copilot has put the current year, which is the most likely one in other texts.", kind: "data", keep: ["2026"] }],
        },
        {
          text: "To: management, human resources and accounts.",
          keep: ["management", "human resources", "accounts"],
          matters: "An invitation sent to the wrong people leaks information that has not been decided yet.",
          yours: "Deciding who should receive it: you know the organisation.",
          wrong: [
            {
              text: "To: management, human resources, accounts and all staff.",
              error: "Only three departments should be invited. Sending it to all staff is a recipient error: it leaks a calendar that has not been decided yet.",
              kind: "destinatari",
              keep: ["all staff"],
            },
            { text: "To: management and human resources.", error: "Accounts is missing. If they do not get the invitation, they will not be there.", kind: "omissio", keep: ["management", "human resources"] },
          ],
        },
        {
          text: "Date: Tuesday 1 December 2026, from 10:00 to 11:00.",
          matters: "If the date and the day do not match, everyone writes down whatever they think.",
          yours: "Checking the date against the calendar before sending.",
          wrong: [
            { text: "Date: Thursday 1 December 2026, from 10:00 to 11:00.", error: "1/12/2026 is a Tuesday. If the weekday and the date do not match, everyone will write down whatever they think.", kind: "data", keep: ["Thursday"] },
            { text: "Date: Tuesday 1 December 2026, from 10:00 to 12:00.", error: "The meeting is from 10:00 to 11:00. The copilot has made it longer and blocks an extra hour in everyone's diary.", kind: "data", keep: ["Tuesday"] },
          ],
        },
        {
          text: "Place: small meeting room, 2nd floor (in person).",
          keep: ["small meeting room"],
          matters: "A wrong place means ten people waiting in the wrong room.",
          yours: "Booking the room and writing in the room you booked.",
          wrong: [
            { text: "Place: by video call; we will send the link later.", error: "It is in person, in the small meeting room. The copilot has picked the format that appears most often in other invitations.", kind: "invencio", keep: ["video call"] },
            { text: "Place: large meeting room, 1st floor (in person).", error: "It is in the small meeting room on the 2nd floor. The copilot has filled in the place with whatever seemed most likely.", kind: "invencio", keep: ["large meeting room"] },
          ],
        },
        {
          text: "Please bring the holiday rota.",
          keep: ["rota"],
          matters: "Asking for documents that are not needed makes confidential data circulate.",
          yours: "Knowing which data can circulate and which cannot.",
          wrong: [
            {
              text: "Please bring the holiday rota and the October payslips.",
              error: "Nobody asked for payslips. They are confidential data that should not be moved around unless needed, least of all because an AI suggests it.",
              kind: "invencio",
              keep: ["rota", "payslips"],
            },
          ],
        },
        {
          text: "Please confirm your attendance before 26 November.",
          matters: "Without confirmations you do not know whether the meeting can go ahead.",
          yours: "Keeping track of who has confirmed.",
          wrong: [
            { text: "Please confirm your attendance before 29 November.", error: "The deadline is 26/11. Besides, 29/11/2026 is a Sunday: nobody will look at it until Monday.", kind: "data", keep: ["29"] },
            { text: "There is no need to confirm attendance.", error: "Management asks for confirmation before 26/11. The copilot has removed a step that was needed.", kind: "omissio", keep: ["confirm"] },
          ],
        },
      ],
      tip: "Give the AI every detail (who, when, where, what to bring) and ask: “Use only these details. If any is missing, leave it blank.” Before sending it, check the date against the calendar.",
      practised: ["revisarIA", "coordinacio", "organitzar"],
      stamp: "f-agenda",
    },
  ],
  tower: [
    { task: "Summarise a long email from management", lane: "ia", why: "Summarising is one of the things AI does best. Check it has not left out any date or task." },
    { task: "Tell a colleague they made a mistake in an order", lane: "jo", why: "There is a relationship and a tone to look after: that takes human judgement." },
    { task: "Prepare a letter of complaint to a supplier", lane: "junts", why: "AI can do the draft; you add the exact details and decide the tone." },
    { task: "Decide which invoice to pay first when there is not enough money", lane: "jo", why: "It is a decision with consequences for the company: you make it (or whoever is responsible)." },
    { task: "Translate a simple email into Spanish", lane: "ia", why: "It is a language task AI does well. Read it before sending it." },
    { task: "Check whether a contract has odd clauses", lane: "junts", why: "AI can point out things to look at, but the responsibility is yours (and perhaps an expert's)." },
    { task: "Look after a customer who is crying at the counter", lane: "jo", why: "Empathy and presence: this cannot be delegated." },
    { task: "Sort a list of suppliers alphabetically", lane: "ia", why: "It is mechanical and you can check it at a glance." },
    { task: "Turn messy notes into a task list", lane: "ia", why: "Putting order into a text is easy for AI. Check it has not added any task that was not there." },
    { task: "Write a notice about closing for the holidays", lane: "ia", why: "It is a short, predictable text. You add the dates and check they are right." },
    { task: "Write an email to postpone a meeting", lane: "ia", why: "A short, routine email: AI does it in a moment. Check the new date before sending it." },
    { task: "Prepare standard replies to the most frequent queries", lane: "junts", why: "AI suggests wording; you decide what can and cannot be promised, because you know the cases." },
    { task: "Find three ways to say no to a customer's request", lane: "junts", why: "AI gives you options for the tone; choosing the one that fits that customer is up to you." },
    { task: "Answer a customer who asks what we do with their data", lane: "junts", why: "AI can help write it clearly, but the content must be approved by whoever handles data protection." },
    { task: "Tell someone their contract will not be renewed", lane: "jo", why: "News that affects someone's life is given in person and with care. It is not delegated." },
    { task: "Calculate the quarter's VAT for the accountants", lane: "jo", why: "AI does not calculate reliably. Calculations are done with the spreadsheet or the accounting software, and you check them." },
    { task: "Look into why a colleague's payslip does not add up", lane: "jo", why: "It is one person's confidential data and you need to understand their case: it does not get pasted into an AI tool." },
    { task: "Decide whether to accept a customer's complaint", lane: "jo", why: "It is a decision with consequences: it depends on the case, the relationship and the company's policy." },
  ],
  prompts: [
    {
      task: "You want the AI to summarise Monday's minutes for management.",
      options: [
        { text: "Summarise the meeting for me.", why: "Too vague: the AI does not know what was said or who it is for, and will fill it with plausible things." },
        {
          text: "Summarise these notes from Monday's meeting in 5 points for management. Use only what is in the notes and mark anything unclear with [?]. [you paste the notes]",
          best: true,
          why: "It gives the material, the format and the audience, and forbids it to invent anything.",
        },
        { text: "You are a world expert in minutes. Write the best possible summary, very professional.", why: "Flattering the AI does not improve the result: the details and the format are still missing." },
      ],
    },
    {
      task: "You have to reply to a customer who is complaining about a double charge.",
      options: [
        { text: "Write a long, detailed reply with every possible option.", why: "Longer does not mean better: the customer wants to know what happened and when she will get her money back." },
        { text: "Reply to the customer and tell her we will sort it out.", why: "Without details, the AI will promise deadlines and causes you do not know are true." },
        {
          text: "Write a friendly reply: invoice 2026-118 charged twice, we have already refunded €84.70, it will arrive in 3–5 working days, it was our mistake. Do not add any other details or promises.",
          best: true,
          why: "All the exact details and a clear limit: this way it does not invent deadlines or culprits.",
        },
      ],
    },
    {
      task: "You want to copy a paper invoice into the register.",
      options: [
        {
          text: "Extract the supplier, date, base, VAT and total from this invoice, in a table. If a field is missing, leave it empty.",
          best: true,
          why: "A fixed format and specific fields. And afterwards you check the totals yourself with the spreadsheet.",
        },
        { text: "Calculate the VAT and the total and put them in the register.", why: "AI does not calculate reliably: it writes figures that look right. Calculations belong in the spreadsheet." },
        { text: "Read the invoice and fill everything in.", why: "Without a format, it will do it differently each time and you will not know what to check." },
      ],
    },
    {
      task: "Management asks you to call a meeting for next week.",
      options: [
        { text: "Call a meeting for next week with the usual people.", why: "The AI does not know who “the usual people” are or which day suits: it will make it up." },
        {
          text: "Draft an invitation: topic, 2027 working calendar; for management, human resources and accounts; Tuesday 1/12 from 10:00 to 11:00, small meeting room. If any detail is missing, leave it blank.",
          best: true,
          why: "Who, when, where and what about, plus an instruction not to fill the gaps with guesses.",
        },
        { text: "Write a formal, complete invitation with all the necessary details.", why: "“All the necessary details” invites the AI to make them up: dates, places and attendees." },
      ],
    },
    {
      task: "You have 30 emails to read and want to know where to start.",
      options: [
        {
          text: "For each email, write one line with the sender, what they ask for and the deadline exactly as it appears in the message. If there is no date, write “no date”. Do not decide the priorities yourself.",
          best: true,
          why: "A table you can check against the emails. You set the priorities, because you know what is really urgent.",
        },
        { text: "Tell me which emails are important and which I can ignore.", why: "The AI does not know what matters in your job: it will decide for you using criteria you cannot see." },
        { text: "Summarise my inbox.", why: "Without a format, it will mix messages up and a deadline can easily get lost." },
      ],
    },
    {
      task: "You want to translate a letter for a supplier into Spanish.",
      options: [
        { text: "Translate this.", why: "It will work, but it does not know the tone or what must not be touched (amounts, order numbers, product names)." },
        { text: "Translate it and improve the letter so it sounds more professional.", why: "If you ask it to improve the letter, it will change what you said. Translating and rewriting are two different jobs." },
        {
          text: "Translate this letter into Spanish keeping the same formal tone. Do not change amounts, dates or order numbers, and do not add anything.",
          best: true,
          why: "It states the language, the tone and what must stay the same. Then check the numbers against the original.",
        },
      ],
    },
    {
      task: "You want to understand a new rule on electronic invoicing.",
      options: [
        {
          text: "Explain in 5 points what changes for a small office, and tell me which official regulation I should check it in. If you are not sure, say so.",
          best: true,
          why: "It asks for a clear explanation and the source to verify it: the AI can get the date or the regulation wrong, and no decision can rest on it without checking.",
        },
        { text: "What are the electronic invoicing rules we have to comply with?", why: "It will answer very confidently, but it may mix up rules, dates or countries. Without a source, you cannot check it." },
        { text: "Write me a complete report on electronic invoicing.", why: "Too broad: you will get pages of text and will not know what is true or what affects you." },
      ],
    },
    {
      task: "You want to prepare a notice for staff about the August closure.",
      options: [
        { text: "Write a holiday closure notice.", why: "Without dates or details, the AI will put in plausible ones that may not be yours." },
        {
          text: "Write a short, friendly notice: the office is closed from 10 to 21 August, urgent matters go to the on-call email address, and we reopen on 24 August. Use only these details.",
          best: true,
          why: "Exact dates, the tone and what it must say. Before sending it, check the dates against the calendar.",
        },
        { text: "Write a fun holiday notice so people read it.", why: "The tone matters least: without the exact details, the notice is useless." },
      ],
    },
  ],
};
