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

  // ---- Logo (header on both pages + browser tab / home-screen icon) ----
  // To swap the logo, replace the files in assets/ with new ones that have the
  // same names, or point these paths at new files. See README "Change the logo".
  logo: {
    header: "assets/logo-badge.png",       // transparent badge shown in the headers
    favicon: "assets/favicon-32.png",      // browser tab icon (32x32)
    icon192: "assets/icon-192.png",        // larger tab / Android icon (192x192)
    appleTouch: "assets/apple-touch-icon.png" // iPhone/iPad home-screen icon (180x180)
  },

  // ======================================================================
  //  MENU — *** DRAFT, NOT FINAL ***
  //  D C is still deciding the menu. Everything below is a working draft.
  //  The 4 drinks marked enabled: true are the current draft direction:
  //  plain cortado, caramel cortado, banana latte, one Christmas latte (TBD).
  //  The original 8 draft drinks are kept below with enabled: false.
  // ======================================================================
  // Per drink:
  //   enabled: false   -> hides the drink without deleting it
  //   milk: [...]      -> milk choices shown for that drink
  //   defaultMilk      -> which milk is pre-selected
  //   extraShot: false -> hides the extra-shot toggle
  //   groups: {...}    -> optional per-drink overrides for the option groups below
  //        groups: { style: false }                      hides the Style group
  //        groups: { temperature: ["Hot"] }              limits it to these choices
  //        groups: { style: { choices: ["Latte"], default: "Latte" } }
  menu: [
    // ---------- DRAFT menu (shown) ----------
    { id: "cortado",         name: "Cortado",               emoji: "☕", desc: "Equal parts espresso & warm milk",                enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "caramel-cortado", name: "Caramel Cortado",       icon: "assets/icon-caramel-candy.png", emoji: "🍯", desc: "Cortado sweetened with caramel",                  enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "banana-latte",    name: "Banana Latte",          emoji: "🍌", desc: "Espresso with homemade Korean-style banana milk", enabled: true, milk: ["Banana Milk", "Whole", "Oat", "Half-and-Half"], defaultMilk: "Banana Milk" },
    { id: "christmas-latte", name: "Christmas Latte (TBD)", emoji: "🎄", desc: "Our holiday special — details coming soon",       enabled: true, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },

    // ---------- Earlier draft drinks (hidden, kept for reference) ----------
    { id: "latte",            name: "Latte",            emoji: "☕", desc: "Espresso with steamed milk",            enabled: false, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "cappuccino",       name: "Cappuccino",       emoji: "🤎", desc: "Equal parts espresso, milk & foam",     enabled: false, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "americano",        name: "Americano",        emoji: "🖤", desc: "Espresso with hot water",               enabled: false, milk: ["None", "Whole", "Oat", "Half-and-Half"], defaultMilk: "None" },
    { id: "peppermint-mocha", name: "Peppermint Mocha", emoji: "🍫", desc: "Chocolate, peppermint & espresso",      enabled: false, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "gingerbread-latte",name: "Gingerbread Latte",emoji: "🍪", desc: "Ginger, molasses & warm spice",         enabled: false, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole" },
    { id: "eggnog-latte",     name: "Eggnog Latte",     emoji: "🥛", desc: "Holiday eggnog with espresso",          enabled: false, milk: ["Whole", "Oat", "Half-and-Half", "None"], defaultMilk: "Whole" },
    { id: "hot-cocoa",        name: "Hot Cocoa",        emoji: "⛄", desc: "Rich cocoa with marshmallows", kidFriendly: true, enabled: false, milk: ["Whole", "Oat", "Half-and-Half"], defaultMilk: "Whole", extraShot: false },
    { id: "affogato",         name: "Affogato",         emoji: "🍨", desc: "Vanilla ice cream drowned in espresso", enabled: false, milk: ["None", "Whole", "Oat", "Half-and-Half"], defaultMilk: "None" }
  ],

  // ---- Option groups (shown in this order on the guest page) ----
  // Each group: label, choices, default (pre-selected), enabled: false hides it everywhere.
  // Drinks can override a group with their own "groups" entry (see menu notes above).
  // The key ("bean", "temperature", "style") is also the field name saved in each order.
  optionGroups: {
    // "3 beans": treated as three espresso bean choices. Names are PLACEHOLDERS.
    bean: {
      label: "Beans",
      choices: ["Bean 1 (TBD)", "Bean 2 (TBD)", "Bean 3 (TBD)"],
      default: "Bean 1 (TBD)",
      enabled: true
    },
    temperature: {
      label: "Temperature",
      choices: ["Hot", "Iced"],
      default: "Hot",
      enabled: true
    },
    style: {
      label: "Style",
      choices: ["Latte", "Flat White"],
      default: "Latte",
      enabled: true
    }
  },

  // ---- Other options ----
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
