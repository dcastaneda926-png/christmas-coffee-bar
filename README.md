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

## Change the logo
The official logo is the North Pole Coffee Co. vintage badge. It appears in the guest page header,
the barista page header, the browser tab (favicon) and the phone home-screen icon.

The file paths live in one place, the `logo` block in `config.js`:

```js
logo: {
  header: "assets/logo-badge.png",        // transparent badge in both headers
  favicon: "assets/favicon-32.png",       // browser tab, 32x32
  icon192: "assets/icon-192.png",         // larger tab / Android icon, 192x192
  appleTouch: "assets/apple-touch-icon.png" // iPhone/iPad home screen, 180x180
},
```

Easiest swap: overwrite those files in `assets/` with new images that have the same names
(a transparent background works best on the dark green pages). Or save the new files under
`assets/` and change the paths above. Both pages read them automatically.
`assets/logo-badge.webp` is an optional lighter copy of the header badge (not used by the pages).

## Change the menu
> **The menu is a DRAFT and not final.** The current draft shows Cortado, Caramel Cortado,
> Banana Latte and Christmas Latte (TBD). The earlier 8 draft drinks are still in `config.js`
> with `enabled: false`.

In `config.js`, edit the `menu` list:
- Hide a drink: set `enabled: false` (set `enabled: true` to bring a hidden drink back)
- Rename: change `name` (e.g. rename `"Christmas Latte (TBD)"` once it's picked)
- Change the description: edit `desc`
- Add a drink: copy an existing `{ ... }` block and give it a new `id`
- Milk choices per drink: edit `milk: [...]` and `defaultMilk`
- Hide extra shot for a drink: add `extraShot: false`

### Beans, temperature and style
The `optionGroups` block in `config.js` sets the choices shown for every drink, in this order:
- `bean` (Beans): `"Bean 1 (TBD)"`, `"Bean 2 (TBD)"`, `"Bean 3 (TBD)"`. Replace the placeholder names with the real beans.
- `temperature` (Temperature): `"Hot"`, `"Iced"`
- `style` (Style): `"Latte"`, `"Flat White"`

For each group you can change `label`, edit/add/remove `choices`, set which one is pre-selected
with `default`, or hide the group everywhere with `enabled: false`.

A single drink can override a group with a `groups: { ... }` entry:

```js
{ id: "cortado", name: "Cortado", ..., groups: { style: false } }              // hide Style for cortados
{ id: "affogato", name: "Affogato", ..., groups: { temperature: ["Iced"] } }   // only Iced
{ id: "latte", name: "Latte", ..., groups: { style: { choices: ["Latte", "Flat White"], default: "Flat White" } } }
```

Sweetness choices live under `options.sweetness`.

## Backend
Default is ntfy at `https://ntfy.envs.net` with the private topic in `backend.ntfyTopic`.
ntfy keeps messages for about 12 hours, which covers one evening. Backup server: `https://ntfy.mzte.de`.
(ntfy.sh refuses publishes that come from other websites' browsers, so it is not used.)

For permanent storage in a Google Sheet, follow `docs/google-apps-script.js` and paste the web app URL into `backend.appsScriptUrl`.
