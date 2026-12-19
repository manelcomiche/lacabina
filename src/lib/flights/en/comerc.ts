// Family: shop and sales work (ISCO 52, plus 142 retail managers and 95 street vendors).
// English version of ../comerc.ts: same structure, ids, figures and dates. Every shop, date
// and discount is made up.

import type { Family } from "../types";

export const COMERC_EN: Family = {
  id: "comerc",
  name: "Retail and sales",
  examples: "shop assistants, cashiers, shops, retail sales, shelf stacking",
  isco: ["52", "142", "95"],
  flights: [
    {
      id: "f-comerc-rebaixes",
      title: "Sale poster",
      task: "Prepare the poster for the sales",
      brief: "The copilot has made the sale poster from the shop's instructions. Would you put it up in the window?",
      notesTitle: "The shop's instructions",
      notes: [
        "Winter sale: from Thursday 7/1/2027 to Saturday 30/1/2027",
        "-30% on coats and jackets · -20% on all other clothing",
        "Does not apply to the new collection (green label)",
        "Exchanges and returns: 30 days with the receipt",
        "Sale items: can be exchanged, but money is not refunded",
        "Payment by card or in cash (we do not offer payment in instalments)",
      ],
      draftTitle: "POSTER · WINTER SALE",
      slots: [
        {
          text: "Winter sale: from Thursday 7 to Saturday 30 January.",
          keep: ["Winter"],
          matters: "Once a promotion's dates are advertised, the shop is bound to honour them.",
          yours: "Checking the dates against the campaign calendar.",
          wrong: [
            { text: "Winter sale: from Thursday 7 to Sunday 31 January.", error: "The sale ends on Saturday 30/1. If the poster says the 31st, customers will demand the sale price on a day when it no longer applies.", kind: "data", keep: ["Sunday"] },
            { text: "Winter sale: from Monday 7 to Saturday 30 January.", error: "7/1/2027 is a Thursday. When the weekday and the date do not match, people do not know when the sale really starts.", kind: "data", keep: ["Monday"] },
          ],
        },
        {
          text: "-30% on coats and jackets; -20% on all other clothing.",
          keep: ["coats"],
          matters: "An advertised price or discount must be honoured at the till.",
          yours: "Deciding the discounts with whoever runs the shop and checking the prices at the till.",
          wrong: [
            { text: "-30% across the whole shop.", error: "The -30% is only for coats and jackets. With this poster, the shop would have to take 30% off everything.", kind: "invencio", keep: ["whole shop"] },
            { text: "-50% on coats and jackets; -20% on all other clothing.", error: "The discount is 30%. With 50% advertised, every coat would sell for less than was decided.", kind: "xifra", keep: ["coats"] },
          ],
        },
        {
          text: "Does not apply to the new collection (green label).",
          keep: ["new collection"],
          matters: "Exceptions are what cause the most disputes at the till.",
          yours: "Patiently explaining the exceptions to anyone who has not seen them.",
          wrong: [{ text: "Discount also on the new collection (green label).", error: "The new collection has no discount. Removing the exception from the poster means arguments at the till over every green-label item.", kind: "matis", keep: ["also"] }],
        },
        {
          text: "Exchanges and returns: 30 days with the receipt.",
          keep: ["receipt"],
          matters: "The advertised returns policy is a customer right.",
          yours: "Knowing the policy and applying it with good judgement.",
          wrong: [
            { text: "Exchanges and returns: 30 days, with or without a receipt.", error: "The receipt is required. Without it, there is no way to check where or when the item was bought.", kind: "matis", keep: ["without"] },
            { text: "Exchanges and returns: 15 days with the receipt.", error: "It is 30 days. With a shorter period on the poster, some people will not return an item when they actually could.", kind: "xifra", keep: ["receipt"] },
          ],
        },
        {
          text: "Sale items: can be exchanged, but money is not refunded.",
          keep: ["exchanged"],
          matters: "What the poster says is what customers will be able to demand.",
          yours: "Deciding how the policy applies in each borderline case.",
          wrong: [
            { text: "Sale items: exchanges and returns not accepted.", error: "Sale items can in fact be exchanged. The poster restricts a right that the shop does offer.", kind: "matis", keep: ["not accepted"] },
            { text: "Sale items: can be exchanged or returned, with a refund.", error: "Nobody has decided to refund money for sale items. The copilot has applied the normal policy across the board.", kind: "decisio", keep: ["or returned"] },
          ],
        },
        {
          text: "Payment by card or in cash.",
          keep: ["cash"],
          matters: "Everything on a poster is advertising: it must be true.",
          yours: "Checking the whole poster before putting it up.",
          wrong: [{ text: "Payment by card or in cash, and also in interest-free instalments.", error: "The shop does not offer payment in instalments. Advertising finance that does not exist can be misleading advertising.", kind: "invencio", keep: ["instalments"] }],
        },
      ],
      tip: "Give the AI the exact terms of the promotion and ask it: “Do not add discounts, exceptions or payment methods that are not here”. Before putting it up, compare it line by line with the instructions.",
      practised: ["revisarIA", "client", "precisio"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Write product descriptions for the online shop", lane: "ia", why: "AI writes descriptions well. Check sizes, materials and prices against the product sheet." },
    { task: "Make a “back shortly” sign", lane: "ia", why: "A short text with no risk." },
    { task: "Suggest ideas for the Christmas window display", lane: "ia", why: "Coming up with ideas is easy for AI; you choose the ones that suit the shop and the budget." },
    { task: "Reply to a customer's written complaint", lane: "junts", why: "AI writes the draft; you decide what is offered and in what tone." },
    { task: "Prepare the restocking order from the sales figures", lane: "junts", why: "AI helps you organise the data; you decide the quantities with the shop's system." },
    { task: "Decide whether to accept a return after the deadline", lane: "jo", why: "It is an exception that depends on the customer, the case and the shop's policy." },
    { task: "Advise someone who cannot decide between two sizes", lane: "jo", why: "Looking, listening and advising is shop work: the AI is not there." },
    { task: "Cash up the till at the end of the day", lane: "jo", why: "It is money and responsibility: it is done with the till system and by counting." },
  ],
  prompts: [
    {
      task: "You want product descriptions for the online shop.",
      options: [
        {
          text: "Write a 40-word description of this jacket: 100% wool, sizes S to XL, grey, hand wash. Do not add any feature I have not given you.",
          best: true,
          why: "Exact details, a length and a limit: it will not promise what the item does not have.",
        },
        { text: "Write a description that really sells.", why: "To sell, it will make up materials or qualities." },
        { text: "Write descriptions for the whole collection.", why: "Without product sheets, it will make everything up." },
      ],
    },
    {
      task: "A customer complains by email that a product has broken.",
      options: [
        { text: "Reply that it is not our fault.", why: "Blaming the customer without knowing what happened makes the complaint worse." },
        {
          text: "Write a friendly reply: we are sorry about the problem; she can bring the product with the receipt and we will exchange it for an identical one. Do not promise refunds or discounts.",
          best: true,
          why: "A solution you have decided, and a clear limit.",
        },
        { text: "Reply with whatever you think will make her happy.", why: "It will promise things the shop may not be able to deliver." },
      ],
    },
    {
      task: "You want to prepare the week's order.",
      options: [
        {
          text: "Sort this list of the week's sales [no customer data] from best- to worst-selling and flag the products with fewer than 5 units in stock. I will decide the quantities to order.",
          best: true,
          why: "Mechanical work you can check; the buying decision is yours.",
        },
        { text: "Do next week's order for me.", why: "It does not know the shop or the stock: it will make it up." },
        { text: "Work out how many units of each product I should order.", why: "AI does not calculate reliably and does not know what you will sell." },
      ],
    },
  ],
};
