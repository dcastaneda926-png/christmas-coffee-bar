# Christmas Coffee Bar

Static ordering app for Christmas Eve (Thu Dec 24, 2026). No build step.

- Guest ordering (QR destination): `index.html`
- Barista queue: `barista.html`

## Change the brand name
Open `config.js` and edit:

```js
brandName: "North Pole Coffee Co.",
tagline: "Christmas Eve Coffee Bar",
eventDate: "Thursday, December 24, 2026",
```

Both pages read these values automatically.

## Change the menu
In `config.js`, edit the `menu` list:
- Hide a drink: set `enabled: false`
- Rename: change `name`
- Add a drink: copy an existing `{ ... }` block and give it a new `id`
- Milk choices per drink: edit `milk: [...]` and `defaultMilk`
- Hide extra shot for a drink: add `extraShot: false`

Sweetness choices live under `options.sweetness`.

## Backend
Default is ntfy at `https://ntfy.envs.net` with the private topic in `backend.ntfyTopic`.
ntfy keeps messages for about 12 hours, which covers one evening. Backup server: `https://ntfy.mzte.de`.
(ntfy.sh refuses publishes that come from other websites' browsers, so it is not used.)

For permanent storage in a Google Sheet, follow `docs/google-apps-script.js` and paste the web app URL into `backend.appsScriptUrl`.
