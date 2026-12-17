/* ============================================================
   Christmas Coffee Bar — ONE place to customize everything.
   Edit this file, commit/push, and GitHub Pages updates in ~1 min.
   ============================================================ */
window.COFFEE_CONFIG = {
  // ---- Brand (change the name here) ----
  brandName: "North Pole Coffee Co.",
  tagline: "Christmas Eve Coffee Bar",
  eventDate: "Thursday, December 24, 2026",
  welcomeLine: "Pick a drink, make it yours, and we'll call your name when it's ready.",

  // ---- Menu ----
  // enabled: false  -> hides the drink without deleting it
  // milk: list of milk choices shown for that drink
  // defaultMilk: which one is pre-selected
  // extraShot: false -> hides the extra-shot toggle (e.g. Hot Cocoa)
  menu: [
    { id: "latte",            name: "Latte",            emoji: "☕", desc: "Espresso with steamed milk",            enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "cappuccino",       name: "Cappuccino",       emoji: "🤎", desc: "Equal parts espresso, milk & foam",     enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "americano",        name: "Americano",        emoji: "🖤", desc: "Espresso with hot water",               enabled: true, milk: ["None", "Whole", "Oat", "Half-and-Half"], defaultMilk: "None" },
    { id: "peppermint-mocha", name: "Peppermint Mocha", emoji: "🍫", desc: "Chocolate, peppermint & espresso",      enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "gingerbread-latte",name: "Gingerbread Latte",emoji: "🍪", desc: "Ginger, molasses & warm spice",         enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "eggnog-latte",     name: "Eggnog Latte",     emoji: "🥛", desc: "Holiday eggnog with espresso",          enabled: true, milk: ["Whole", "Oat", "Half-and-Half", "None"], defaultMilk: "Whole" },
    { id: "hot-cocoa",        name: "Hot Cocoa",        emoji: "⛄", desc: "Rich cocoa with marshmallows", kidFriendly: true, enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole", extraShot: false },
    { id: "affogato",         name: "Affogato",         emoji: "🍨", desc: "Vanilla ice cream drowned in espresso", enabled: true, milk: ["None", "Whole", "Oat", "Half-and-Half"], defaultMilk: "None" }
  ],

  // ---- Options ----
  options: {
    sweetness: ["Regular", "Light", "Sugar-Free"],
    defaultSweetness: "Regular",
    noteMaxLength: 80,
    nameMaxLength: 30
  },

  // ---- Backend ----
  // Default: ntfy (free, no setup). Messages are cached ~12 hours, plenty for one evening.
  // To switch servers, change ntfyServer (backup tested: "https://ntfy.mzte.de").
  // NOTE: ntfy.sh blocks publishing from other websites' browsers, so don't use it here.
  // To use a Google Sheet instead, paste your Apps Script web app URL into appsScriptUrl
  // (see docs/google-apps-script.js). When appsScriptUrl is set, it is used instead of ntfy.
  backend: {
    ntfyServer: "https://ntfy.envs.net",
    ntfyTopic: "poz-xmas-coffee-d46f17f5dfa5",
    appsScriptUrl: "",
    pollIntervalMs: 5000
  }
};
