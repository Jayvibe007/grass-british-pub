# "Meet the team & leave a tip" module

An independent, reusable section for client websites. No tipping platform, no GlobalTips, no server.
Each tip button opens **that staff member's own** payment page (Revolut.me, Stripe Payment Link, SumUp,
PayPal.me, …) in a new tab. Guests pay on the provider's page; the website never holds or routes money.

## Files

| File | Purpose |
| --- | --- |
| `data/team.json` | All configuration: venue settings and the staff list |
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
      <p class="gt-eyebrow" data-team-eyebrow>The people behind the bar</p>
      <h2 class="gt-title" id="team-title" data-team-title>Meet the team &amp; leave a tip</h2>
      <p class="gt-intro" data-team-intro></p>
    </div>
    <div id="team-root"><span class="gt-anchor" id="tip"></span></div>
  </div>
</section>
```

4. Before `</body>`: `<script src="js/team.js?v=1" defer></script>`
   The config path defaults to `data/team.json`; override it with `data-team-config="…"` on `#team`
   or `data-config="…"` on the script tag.

The section answers to both `#team` and `#tip`.

## Configure `data/team.json`

```json
{
  "enabled": true,
  "venueName": "Grass British Pub",
  "eyebrow": { "en": "…", "pl": "…" },
  "title":   { "en": "…", "pl": "…" },
  "intro":   { "en": "…", "pl": "…" },
  "teamTipLink": "",
  "teamTipExample": true,
  "showTableCardQR": true,
  "staff": [
    {
      "name": "Bartender (example)",
      "role": { "en": "Bartender", "pl": "Barman" },
      "photo": "",
      "tipLink": "https://revolut.me/example",
      "suggestedAmounts": ["10 zł", "20 zł"],
      "example": true
    }
  ]
}
```

- `enabled: false` hides the whole section (the menu/footer links then just scroll to where it was, so remove them too).
- `staff[]`:
  - `name`: shown on the card and in the button ("Tip Anna").
  - `role`: `{ "en": …, "pl": … }` (a plain string also works).
  - `photo`: path to a photo, e.g. `assets/img/team/anna.webp`. Leave empty for an initials avatar. Square images work best (shown as a circle).
  - `tipLink`: the person's **own** `https://` link. Non-https links are never used.
  - `suggestedAmounts`: optional guidance text only (e.g. `["10 zł", "20 zł"]`); nothing is charged by the site.
  - `example`: `true` marks a placeholder. The button is disabled and labelled "Example link, owner to configure".
- `teamTipLink`: optional shared link for a "Tip the whole team" button. Leave empty to hide it. `teamTipExample: true` keeps it disabled.
- `showTableCardQR`: shows a small QR code pointing to `<page URL>#team` with a "Print table card" button that prints only the card.

### Placeholder safety

A tip button is **disabled** (not a link) when any of these is true:
- the entry has `"example": true`;
- the link contains `example` (e.g. `https://revolut.me/example`, `example.com`) or `your-name` / `your-link`;
- the link is empty (labelled "Tip link coming soon") or not `https://`.

So a guest can never be sent to a stranger's example page. When the owner adds a real link, set
`"example": false` (or delete the field) for that person.

## Languages

The module ships EN and PL UI strings. It follows `<html lang>`, listens for the `grass:lang` CustomEvent
(used by the Grass site's EN/PL toggle) and also reacts to changes of the `lang` attribute. Other sites can call
`window.GrassTeam.setLang('pl')`. Texts in `team.json` are `{ en, pl }` objects.

## Checklist before going live

- [ ] Real staff names (with their consent), roles EN/PL, photos or initials.
- [ ] Each person's own tip link, `"example": false`.
- [ ] Optional shared team link, `"teamTipExample": false`.
- [ ] Check every button on a phone: it opens the right person's payment page in a new tab.
