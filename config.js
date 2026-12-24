/* ============================================================
   North Pole Coffee Co. — ONE place to customize everything.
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
  //  MENU
  // ======================================================================
  // Per drink:
  //   enabled: false   -> hides the drink without deleting it
  //   icon             -> picture shown on the drink card
  //   milk: [...]      -> milk recorded for that drink. With a single milk the
  //                       guest page hides the milk picker and just records it.
  //   defaultMilk      -> which milk is pre-selected
  //   extraShot: false -> hides the extra-shot toggle
  //   groups: {...}    -> optional per-drink overrides for the option groups below
  //        groups: { style: false }                      hides the Style group
  //        groups: { temperature: ["Hot"] }              limits it to these choices
  //        groups: { style: { choices: ["Latte"], default: "Latte" } }
  //        groups: { coldFoam: true }                    shows a group that is off by default (enabled: false)
  //
  // Milk: oat milk for every drink except the Eggnog Latte, which is made with eggnog.
  // Every drink offers Hot or Iced, except the Ice Banana Latte w/ Banana Cold Foam, which is iced only.
  // Menu sections, shown in this order on the guest page. Each drink's "section" matches a section id.
  menuSections: [
    { id: "daytime", name: "Daytime" },
    { id: "all-day", name: "All Day" },
    { id: "evening", name: "Evening" }
  ],

  menu: [
    { id: "eggnog-latte",      name: "Eggnog Latte",          icon: "assets/icon-eggnog.svg",          emoji: "🥛", desc: "Espresso with creamy holiday eggnog", section: "evening", enabled: true, milk: ["Eggnog"], defaultMilk: "Eggnog", groups: { bean: false } },
    { id: "peppermint-mocha",  name: "Peppermint Mocha",      icon: "assets/icon-peppermint.svg",      emoji: "🍫", desc: "Espresso, chocolate & cool peppermint", section: "evening", enabled: true, milk: ["Oat"],    defaultMilk: "Oat", groups: { bean: false } },
    // Peppermint Hot Chocolate (no coffee), added Dec 24. Hot only, no style/bean choice, oat milk recorded, no extra shot.
    { id: "peppermint-hot-chocolate", name: "Peppermint Hot Chocolate", icon: "assets/icon-hot-chocolate.svg", emoji: "☕", desc: "Chocolate & peppermint, no coffee", section: "evening", enabled: true, milk: ["Oat"], defaultMilk: "Oat", extraShot: false, groups: { temperature: false, style: false, bean: false } },
    { id: "seasalt-caramel",   name: "Sea Salt Caramel Latte",icon: "assets/icon-seasalt-caramel.svg", emoji: "🍮", desc: "Caramel espresso with a touch of flaky sea salt", section: "all-day", enabled: true, milk: ["Oat"],    defaultMilk: "Oat", groups: { bean: false } },
    { id: "banana-latte",      name: "Ice Banana Latte w/ Banana Cold Foam", icon: "assets/icon-banana.svg",          emoji: "🍌", desc: "Espresso with homemade Korean-style banana milk, served iced", section: "daytime", enabled: true, milk: ["Oat"], defaultMilk: "Oat", groups: { temperature: ["Iced"], bean: false, style: false, coldFoam: { choices: ["Yes", "No"], default: "Yes" } } },
    { id: "cortado",           name: "Cortado",               icon: "assets/icon-cortado.svg",         emoji: "☕", desc: "Equal parts espresso & silky milk", section: "all-day", enabled: true, milk: ["Oat"],    defaultMilk: "Oat", groups: { style: false, bean: { choices: ["Light Roast", "Dark Roast"], default: "Light Roast" } } },
    { id: "caramel-cortado",   name: "Caramel Cortado",       icon: "assets/icon-caramel-candy.png",   emoji: "🍯", desc: "Cortado sweetened with caramel", section: "all-day", enabled: true, milk: ["Oat"],    defaultMilk: "Oat", groups: { style: false, bean: false } }
  ],

  // ---- Option groups (shown in this order on the guest page) ----
  // Each group: label, choices, default (pre-selected), enabled: false hides it everywhere
  // (a drink can still switch it on with groups: { key: true } or its own choices).
  // Drinks can override a group with their own "groups" entry (see menu notes above).
  // The key ("bean", "temperature", "style", "coldFoam") is also the field name saved in each order.
  // Beans are offered only on the Cortado (Light Roast / Dark Roast); every other drink hides them.
  // control: "segmented" shows the choices as an iOS-style segmented control.
  optionGroups: {
    // "3 beans": treated as three espresso bean choices. Names are PLACEHOLDERS.
    bean: {
      label: "Beans",
      choices: ["Bean 1", "Bean 2", "Bean 3"],
      default: "Bean 1",
      control: "segmented",
      enabled: true
    },
    temperature: {
      label: "Temperature",
      choices: ["Hot", "Iced"],
      default: "Hot",
      control: "segmented",
      enabled: true
    },
    style: {
      label: "Style",
      choices: ["Latte", "Flat White"],
      default: "Latte",
      control: "segmented",
      enabled: true
    },
    // Off by default; only the Ice Banana Latte w/ Banana Cold Foam turns it on.
    coldFoam: {
      label: "Cold Foam",
      choices: ["Yes", "No"],
      default: "Yes",
      control: "segmented",
      enabled: false
    }
  },

  // ---- Other options ----
  options: {
    // Sweetness picker is off for every drink (Dec 24). Set sweetnessEnabled: true to bring it back.
    sweetnessEnabled: false,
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
