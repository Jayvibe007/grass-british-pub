# Grass British Pub – website

Static website for Grass British Pub, ul. Szeroka 121/122, Gdańsk. Plain HTML/CSS/JS, no build step.
Live: https://jayvibe007.github.io/grass-british-pub/ (GitHub Pages from `main`, repo root).
Background notes, sources and placeholders are in `NOTES.md`.

## How to add match-day photos

The **Match Day at Grass** section (straight after Live Sports) is built from `data/matchday.json`.
To add new photos or clips:

1. Put the files in `assets/matchday/`. Use web-sized files: photos as WebP or JPG, ideally ≤ 250 KB
   and no wider than about 1600 px. Videos as MP4 (H.264), ideally short and a few MB at most.
   Use simple file names without spaces, e.g. `2026-12-20-arsenal-chelsea.jpg`.
2. Open `data/matchday.json` and add an entry to the **top** of the `items` list:

   ```json
   {
     "type": "photo",
     "src": "assets/matchday/2026-12-20-arsenal-chelsea.jpg",
     "caption": { "en": "Full house for the early kick-off", "pl": "Pełna sala na wczesny mecz" },
     "date": "2026-12-20",
     "match": "Arsenal v Chelsea"
   }
   ```

   For a video, use `"type": "video"` and optionally `"poster": "assets/matchday/clip-poster.jpg"`
   (the still image shown before the clip plays). Videos play muted and inline.
3. Save, commit and push to `main`. GitHub Pages updates the live site within a minute or two.

Field notes:
- `date`: `YYYY-MM-DD`, or `null` if unknown. Dated items are shown newest first, and the heading reads
  "Latest from match day: <date>" from the newest date. Undated items come after the dated ones, in the order
  listed, and are labelled "From our archive". Don't guess dates.
- `match`: optional, e.g. `"Arsenal v Chelsea"`, or `{ "en": "...", "pl": "..." }`.
- `caption`: always give both `en` and `pl`. Keep captions factual.
- `width` / `height`: optional pixel size of the file.
- The gallery shows 9 items on desktop (6 on mobile) with a "Show more" button. Clicking an item opens a
  full-screen viewer (arrow keys, swipe, Esc to close).
- Check the JSON is valid after editing, e.g. `python3 -m json.tool data/matchday.json`. A missing comma or
  quote makes the section show a fallback message linking to Instagram.

## Football fixtures

The Live Sports schedule updates itself from TheSportsDB and falls back to `data/fixtures.json`, which the
GitHub Action `.github/workflows/update-fixtures.yml` refreshes twice a day. See `NOTES.md`.

## Seasonal themes

`data/themes.json` controls automatic seasonal decorations, based on the date in Europe/Warsaw.
Each theme has an `id`, a date range (`from`/`to` as `MM-DD`, which can cross New Year) or `"easter": true`
with day offsets from Easter Sunday, `effects` (`snow`, `garland`, or a coloured stripe) and an optional
bilingual `banner` (`title` and `text`, each with `en` and `pl`).

- Change dates or banner text there. Set `"enabled": false` to switch all themes off.
- Preview: add `?theme=<id>` to the URL, e.g. `?theme=xmas`, `?theme=newyear`, `?theme=stpatricks`,
  or several at once `?theme=winter,christmas`. `?theme=none` shows the site without themes.
- Snow is not shown when the visitor's device asks for reduced motion. The banner can be closed for the session.

## Guest Wi-Fi card

The **Guest Wi-Fi** section (just before Visit) is controlled by `data/wifi.json`:

```json
{
  "mode": "ask",
  "ssid": "GRASS-GUEST",
  "password": "ASK-THE-BAR",
  "security": "WPA",
  "hidden": false,
  "placeholder": true
}
```

- `"mode": "ask"` shows the network name and "Ask the bar for the Wi-Fi password." No password or QR code is shown.
- `"mode": "show"` shows the password with a tap-to-copy button and a scan-to-join QR code
  (`WIFI:T:WPA;S:...;P:...;;`), generated in the browser.
- `security`: `"WPA"` for WPA/WPA2/WPA3, `"WEP"`, or `"nopass"` for an open network.
- Set `"placeholder": false` once the real details are in, to hide the "Placeholder" note.
- **Anything on a public website is public.** Anyone who opens the site (or reads this file on GitHub) can see the
  password, so use a separate guest network, not the staff or office network.

## Song of the night

`data/extras.json` → `songRequests.url` sets where the "Request a song" button goes. While it is empty, the button
opens the pub's Instagram profile.

## About the owner

The **About the Owner** section (after About) uses placeholders: `[Owner name]` and a placeholder story, in English
and Polish (`data-en` / `data-pl` in `index.html`, section `id="owner"`). The photo is
`assets/img/owner-placeholder.webp`, a CC0 stock photo captioned "Illustrative photo. Owner's own photo coming soon."
Replace it with the owner's own photo (portrait orientation works best) and update the caption and alt text.

## Local team: Lechia Gdańsk

Lechia's upcoming matches come from the `lechia` list in `data/fixtures.json`, which the fixtures GitHub Action
refreshes twice a day. The line "Grass shows Lechia games — to be confirmed by the owner" is a placeholder.

## Chill Zone games and scores

Table trivia (nickname, optional table number, points with speed and streak bonuses, Standard and Kids modes,
leaderboard for this device), the penalty shootout and Keepy-uppy all save their scores only in the visitor's
browser (localStorage). There is no server and nothing to maintain. "Predict the score" (under the fixtures) also
saves only on the visitor's device.
