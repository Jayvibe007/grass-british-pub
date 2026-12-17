# "Tip the team on shift" module

An independent, reusable tipping section for client websites. No tipping platform, no server, and
**no staff names or photos needed**, so nothing has to change when shifts rotate.

Guests see anonymous **shift stations** (for example Main Bar, Floor & Tables, Tonight's Shift Pool).
Each "Tip …" button opens the payment page configured for that station (Revolut.me, Stripe Payment Link,
SumUp, PayPal.me, …) in a new tab. Guests pay on the provider's page; the website never holds or routes money.

## Files

| File | Purpose |
| --- | --- |
| `data/team.json` | All configuration: venue settings and the shift slots |
| `js/team.js` | Self-contained vanilla JS. Fetches the config, renders the cards, handles EN/PL |
| `css/team.css` | Scoped styles (everything is under `#team` / `.gt-…`). Uses the host site's CSS variables (`--brass`, `--cream`, `--serif`, …) when they exist, otherwise its own fallbacks |
| `js/qr.js` | Optional. Only needed for the printable table-card QR (`showTableCardQR`) |

## Add it to a page

1. Copy `js/team.js`, `css/team.css`, `data/team.json` (and optionally `js/qr.js`) into the other site.
2. In `<head>`: `<link rel="stylesheet" href="css/team.css?v=1">`
3. Where the section should appear, paste:

```html
<section class="section gt-section" id="team" aria-labelledby="team-title">
  <div class="container">
    <div class="gt-head">
      <p class="gt-eyebrow" data-team-eyebrow>On shift tonight</p>
      <h2 class="gt-title" id="team-title" data-team-title>Tip the team on shift</h2>
      <p class="gt-intro" data-team-intro></p>
    </div>
    <div id="team-root"><span class="gt-anchor" id="tip"></span></div>
  </div>
</section>
```

4. Before `</body>`: `<script src="js/team.js?v=1" defer></script>`
   The config path defaults to `data/team.json`; override it with `data-team-config="…"` on `#team`
   or `data-config="…"` on the script tag.

The section answers to both `#tip` and `#team`.

## Zero-maintenance shift-slot setup (`data/team.json`)

```json
{
  "enabled": true,
  "venueName": "Grass British Pub",
  "eyebrow": { "en": "On shift tonight", "pl": "Na zmianie dziś" },
  "title":   { "en": "Tip the team on shift", "pl": "Napiwek dla zmiany" },
  "intro":   { "en": "…", "pl": "…" },
  "showTableCardQR": true,
  "qrTarget": "#tip",
  "slots": [
    {
      "id": "bar",
      "icon": "pint",
      "label":    { "en": "Main Bar", "pl": "Bar główny" },
      "sublabel": { "en": "Whoever's pouring tonight", "pl": "Osoba za barem dziś" },
      "tipLink": "https://revolut.me/example",
      "suggestedAmounts": ["10 zł", "20 zł"],
      "example": true,
      "active": true
    }
  ]
}
```

Set it up once:

1. For each station, paste the **https** payment link the venue wants tips for that station to go to
   (for example a venue or shift-pool Revolut.me / PayPal.me page, or a Stripe/SumUp payment link).
2. Set `"example": false` for that slot. Until then the button stays disabled and labelled
   "Example link — owner to set", so a guest can never be sent to a stranger's example page.
3. Done. Because slots describe stations, not people, nothing needs updating when staff change shifts.

Per slot:
- `id`: any short unique name (`bar`, `floor`, `pool`).
- `label` / `sublabel`: `{ "en": …, "pl": … }` (a plain string also works).
- `icon`: `pint`, `tray`, `team` or `star`. Leave it out (or use another value) to show the station number instead.
- `tipLink`: `https://` only. Other schemes are never used.
- `suggestedAmounts`: optional guidance text only (e.g. `["10 zł", "20 zł"]`); the site charges nothing.
- `example`: `true` marks a placeholder (button disabled).
- `active`: set to `false` to hide a station in seconds; set it back to `true` to show it again.

Venue level:
- `enabled: false` hides the whole section (remove the menu/footer links too).
- `showTableCardQR`: shows a small QR code with a "Print table card" button that prints only the card.
- `qrTarget`: where the QR points (default `#tip`).

**Names are optional.** `data/team.json` is just labels plus links, so a venue that prefers named staff
can simply use a person's name as the `label` (and their role as the `sublabel`). Older configs that use a
`staff` list (`name`, `role`, `tipLink`, …) still render as slots.

### Placeholder safety

A tip button is **disabled** (not a link) when any of these is true:
- the slot has `"example": true`;
- the link contains `example` (e.g. `https://revolut.me/example`, `example.com`) or `your-name` / `your-link`;
- the link is empty (labelled "Tip link coming soon") or not `https://`.

## Languages

The module ships EN and PL UI strings. It follows `<html lang>`, listens for the `grass:lang` CustomEvent
(used by the Grass site's EN/PL toggle) and also reacts to changes of the `lang` attribute. Other sites can call
`window.GrassTeam.setLang('pl')`. Texts in `team.json` are `{ en, pl }` objects.

## Checklist before going live

- [ ] Station labels and sublabels in EN/PL.
- [ ] A real https payment link for each active station, with `"example": false`.
- [ ] Stations the venue doesn't use set to `"active": false`.
- [ ] Check every button on a phone: it opens the right payment page in a new tab.
- [ ] Print the table card and scan it: it should open the page at `#tip`.
