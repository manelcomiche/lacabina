// Family: hospitality, food service and personal services (ISCO 51, plus 141, 3434 and 94).
// English version of ../restauracio.ts: same structure, ids, figures and dates. Every dish,
// price and date is made up. Allergen information follows the 14 allergens of Regulation (EU) 1169/2011.

import type { Family } from "../types";

export const RESTAURACIO_EN: Family = {
  id: "restauracio",
  name: "Hospitality and personal services",
  examples: "kitchen, front of house, bar, hotels, hairdressing, beauty",
  isco: ["51", "141", "3434", "94"],
  flights: [
    {
      id: "f-restauracio-menu",
      title: "Set menu with allergens",
      task: "Prepare the menu of the day",
      brief: "The copilot has written up tomorrow's set menu with the allergens, from the kitchen recipe cards. Would you put it up like this?",
      notesTitle: "The kitchen recipe cards",
      notes: [
        "Menu for Wednesday 16/12/2026",
        "Starter: pumpkin soup (contains milk and celery)",
        "Main: grilled hake with potatoes (fish)",
        "Dessert: egg custard (egg and milk) or seasonal fruit",
        "Price: €14.50 · includes bread, a drink and dessert (not coffee)",
        "We have gluten-free bread on request; the rest of the menu has not been checked for coeliacs",
      ],
      draftTitle: "MENU OF THE DAY · WEDNESDAY 16/12",
      slots: [
        {
          text: "Starter: pumpkin soup. Allergens: milk, celery.",
          keep: ["pumpkin", "milk", "celery"],
          matters: "Allergen information is compulsory (Regulation (EU) 1169/2011), and a mistake can send someone to A&E.",
          yours: "Checking each dish against the recipe card and against what is actually cooked.",
          wrong: [
            { text: "Starter: pumpkin soup. Allergens: celery.", error: "The soup contains milk. If an allergen is missing from the menu, someone with an allergy may eat it without a second thought.", kind: "omissio", keep: ["pumpkin", "celery"] },
            { text: "Starter: pumpkin soup (vegan). Allergens: milk, celery.", error: "A soup with milk is not vegan. A label that sounds good misleads people who do not eat animal products.", kind: "matis", keep: ["vegan", "milk"] },
          ],
        },
        {
          text: "Main: grilled hake with potatoes. Allergens: fish.",
          keep: ["hake", "fish"],
          matters: "Each dish must say exactly what it contains: that is what someone with an allergy reads.",
          yours: "Knowing how each dish is cooked, and with what.",
          wrong: [
            { text: "Main: grilled hake with potatoes. No allergens.", error: "Hake is fish, an allergen that must be declared. “No allergens” is one of the most dangerous phrases on a menu.", kind: "omissio", keep: ["hake", "no allergens"] },
            { text: "Main: battered hake with potatoes. Allergens: fish.", error: "It is grilled. Battered would mean gluten and egg, and the dish would no longer be what leaves the kitchen.", kind: "invencio", keep: ["battered"] },
          ],
        },
        {
          text: "Dessert: egg custard (allergens: egg, milk) or seasonal fruit.",
          keep: ["custard", "fruit"],
          matters: "A made-up dessert leads to complaints; a hidden allergen is a health risk.",
          yours: "Deciding what the menu can promise.",
          wrong: [
            { text: "Dessert: egg custard (allergens: egg, milk), seasonal fruit or chocolate cake.", error: "There is no chocolate cake. The copilot has added a dessert common on other menus; someone will order it and there will be none.", kind: "invencio", keep: ["chocolate"] },
            { text: "Dessert: lactose-free egg custard or seasonal fruit.", error: "The custard contains milk. “Lactose-free” is a promise the kitchen has not made, and it affects people with an intolerance.", kind: "matis", keep: ["lactose-free"] },
          ],
        },
        {
          text: "Price: €14.50. Includes bread, a drink and dessert.",
          keep: ["drink"],
          matters: "The price on the menu is the price that must be charged.",
          yours: "Setting the prices and what the menu includes.",
          wrong: [
            { text: "Price: €15.40. Includes bread, a drink and dessert.", error: "The price is €14.50. Charging a price different from the menu's is grounds for a complaint.", kind: "xifra", keep: ["drink"] },
            { text: "Price: €14.50. Includes bread, a drink, dessert and coffee.", error: "Coffee is not included. If the menu says so, you will have to serve it without charging.", kind: "invencio", keep: ["coffee"] },
          ],
        },
        {
          text: "We have gluten-free bread on request.",
          keep: ["gluten-free"],
          matters: "For someone with coeliac disease, a false promise is a health problem, not a service problem.",
          yours: "Knowing how the kitchen works (cross-contamination included) and what can be guaranteed.",
          wrong: [
            {
              text: "The whole menu is suitable for people with coeliac disease.",
              error: "Only the bread can be gluten-free, and nobody has checked the rest of the menu. Saying “suitable for coeliacs” without knowing is a health risk.",
              kind: "invencio",
              keep: ["coeliac"],
            },
          ],
        },
        {
          text: "If you have any allergies, please tell our serving staff.",
          keep: ["staff"],
          matters: "The serving staff are the last barrier before a dish reaches the table.",
          yours: "Asking the kitchen whenever there is a doubt.",
          wrong: [
            {
              text: "If you have any allergies, check the menu: all the information is there.",
              error: "The menu does not replace asking: there are traces and last-minute changes that only the kitchen knows about. The copilot has removed the step that protects people.",
              kind: "omissio",
              keep: ["menu"],
            },
          ],
        },
      ],
      tip: "If you use AI to write up the menu, give it the ingredients of each dish and ask it: “Do not add or remove any allergen, and do not say a dish is suitable for any diet unless I tell you”. Then check it against the recipe card.",
      practised: ["revisarIA", "precisio", "client"],
      stamp: "f-ofici",
    },
  ],
  tower: [
    { task: "Write the description of a new dish for social media", lane: "ia", why: "A short, creative text. Check it does not promise ingredients the dish does not contain." },
    { task: "Reply to a positive review", lane: "ia", why: "A short thank-you: AI does it well and you add a personal touch." },
    { task: "Write appointment reminder messages for clients", lane: "ia", why: "A routine text. You add each person's details yourself, in your booking tool." },
    { task: "Translate the menu into English and French", lane: "junts", why: "AI translates well, but someone from the house must check the allergens and the names of the dishes." },
    { task: "Draw up the team's shift rota", lane: "junts", why: "AI can suggest a grid; you handle people's preferences and agreements." },
    { task: "Confirm to a customer that a dish does not contain an allergen", lane: "jo", why: "You have to check with the kitchen: a mistake can be serious." },
    { task: "Work out the quantities and cost of a recipe for 80 people", lane: "jo", why: "AI does not calculate reliably: do it with the costing sheet or a spreadsheet." },
    { task: "Deal with a complaint at the table", lane: "jo", why: "Listening, apologising and solving the problem take presence and judgement." },
  ],
  prompts: [
    {
      task: "You want to translate the menu into English.",
      options: [
        {
          text: "Translate this menu into English. Do not change prices or allergens; if you do not know what a dish is called, leave it in Catalan in brackets.",
          best: true,
          why: "It says what must not be touched and what to do when in doubt.",
        },
        { text: "Translate the menu and make it more appealing to tourists.", why: "“More appealing” invites it to add things the dish does not contain." },
        { text: "Translate it.", why: "It may work, but it does not know what is untouchable (allergens and prices)." },
      ],
    },
    {
      task: "You want a social media post announcing the Christmas menu.",
      options: [
        { text: "Write a text that really sells our Christmas menu.", why: "With no details, it will make up dishes, prices and dates." },
        {
          text: "Write a short, warm text announcing the Christmas menu: 25 and 26 December, €48 per person, booking required. Use only these details and do not mention any dishes.",
          best: true,
          why: "Exact details and a limit: it will not promise dishes you do not make.",
        },
        { text: "Make a Christmas post.", why: "Too vague: it does not know what it has to announce." },
      ],
    },
    {
      task: "You want to organise the week's kitchen shifts.",
      options: [
        { text: "Do the shifts and decide yourself who works at the weekend.", why: "Sharing out weekends affects people's lives: the person who runs the team decides." },
        {
          text: "Make a shift grid with this availability [no personal reasons]. If there are clashes, flag them and do not resolve them.",
          best: true,
          why: "AI organises; you resolve the clashes by talking to the team.",
        },
        { text: "Do the shifts bearing in mind that one cook is pregnant and a waiter has a court hearing.", why: "This is sensitive personal data the AI does not need to make a grid." },
      ],
    },
  ],
};
