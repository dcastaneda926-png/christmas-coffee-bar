/* North Pole Coffee Co. — Christmas flavor vote. Edit flavors here. */
window.VOTE_CONFIG = {
  brandName: "North Pole Coffee Co.",
  tagline: "Christmas Eve Coffee Bar",
  eventDate: "Thursday, December 24, 2026",
  flavors: [
    { id: "gingerbread",    name: "Gingerbread Latte",    emoji: "🍪", desc: "Ginger, molasses and warm spice" },
    { id: "peppermint",     name: "Peppermint Mocha",     emoji: "🍫", desc: "Chocolate, peppermint and espresso" },
    { id: "eggnog",         name: "Eggnog Latte",         emoji: "🥛", desc: "Espresso, eggnog and nutmeg" },
    { id: "salted-caramel", name: "Salted Caramel Latte", emoji: "🍮", desc: "Caramel syrup with a pinch of salt" }
  ],
  nameMaxLength: 30,
  backend: {
    // Separate topic from the ordering app's orders, so votes and orders never mix.
    ntfyServer: "https://ntfy.envs.net",
    ntfyTopic: "npcc-xmas-votes-b418f6167ece"
  }
};
