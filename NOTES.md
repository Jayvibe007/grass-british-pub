# Grass British Pub – website notes

Static site: plain HTML/CSS/minimal JS, no build step. `index.html` is at the repo root, all asset
paths are relative, and `.nojekyll` is included, so it works on GitHub Pages served from the root.
Nothing has been pushed or published; there's only a local git commit.

## Inspiration: en.outofbeer.ch — could not be loaded
- `curl https://en.outofbeer.ch` failed with a TLS error ("unexpected eof while reading"). `http://` returned 500/503.
- Public DNS (dns.google) returns **NXDOMAIN (status 3)** for `en.outofbeer.ch`, `www.outofbeer.ch` and `outofbeer.ch`,
  so the domain doesn't seem to exist right now. The Wayback Machine wasn't reachable from this machine either.
- `outofbeer.com` exists but is just a parked "/lander" page.
- **Because of that, no section below was matched against the real outofbeer.ch.** The layout follows the
  section list in the brief (hero, about, drinks/beer menu, events, location/opening hours, contact, footer)
  plus the typical structure of a beer-bar site. If Jay can send screenshots or a saved copy of outofbeer.ch,
  the layout can be aligned more closely. No text, images, logos or branding from outofbeer.ch were used.

## Sections
| Section | Mirrors brief's list? | Notes |
|---|---|---|
| Sticky header + nav (About, Drinks & Food, Live Sports, Events, Visit, Contact) + EN/PL toggle | Navigation | Mobile hamburger menu |
| Hero: "A weekend in Gdańsk… Grass …means a weekend at Grass." + pint-glass SVG + badge strip | Hero | Wording echoes the pub's *own* Google Sites homepage tagline, reworded |
| About / "Welcome to Grass" | About | Original copy |
| Drinks & Food (tabs: Beer & Cider, Cocktails, Spirits & Wine, Pub Food) | Drinks/beer menu | Labelled **Example menu**; prices are `[price]` |
| Live Sports / "Grass TV" + football schedule | (pub-specific addition) | First build: placeholders. Now a real, auto-updating schedule (see below) |
| Events & Nights (Karaoke, Match Days, Private Parties) | Events | Days/times are placeholders |
| "Inside Grass" gallery | (visual band) | First build: CSS-gradient tiles with emoji. Upgrade: real photos from the pub's own site |
| Visit: address, opening hours, amenities + Google Maps embed | Location/opening hours | Hours are placeholders |
| Contact (phone, email, Instagram, Facebook) | Contact | Real public details, see below |
| Footer | Footer | |

## Facts found online (used on the site)
| Detail | Value used | Source(s) |
|---|---|---|
| Address | ul. Szeroka 121/122, 80-835 Gdańsk (Old Town) | Pub's own site https://www.grassgdansk.com/ ("121/122 ul. Szeroka, Old Town, Gdansk"); Tripadvisor; Restaurant Guru; Wanderlog |
| Phone | +48 58 322 10 14 | Tripadvisor https://www.tripadvisor.com/Restaurant_Review-g274725-d12335032-Reviews-Grass_British_Sports_Pub-Gdansk_Pomerania_Province_Northern_Poland.html ; Restaurant Guru https://restaurantguru.com/Grass-Gdansk ; Wanderlog |
| Email | piotrzagorski@grassgdansk.com | Pub's own site https://www.grassgdansk.com/ |
| Instagram | https://www.instagram.com/grass_gdansk/ | Linked from the pub's own site |
| Facebook | https://www.facebook.com/GrassRestaurant | Linked from the pub's own site |
| Guinness Draught on tap | Named in the menu | Pub's own site ("With live football, Guinness, karaoke") |
| Live sports (English/Scottish/Irish football, Champions League) | Sports section copy | Pub's own site ("We show English, Scottish, Irish football, champions league…") |
| Karaoke, English classics sing-alongs | Hero/events copy | Pub's own site |
| Grassecco, Mojito | Cocktail tab | https://katalog.janachowska.pl/firma/grass-british-pub |
| Burgers, ribs, soups, pierogi | Pub Food tab (no prices) | Wanderlog (ribs, soup), janachowska catalogue (burgers, pierogi) |
| Outdoor seating, Wi-Fi, cards, takeaway | "Good to know" | Tripadvisor / Restaurant Guru feature lists |
| "Dedicated space for sports fans, big screens" | About feature | Tripadvisor description |

Note: Restaurant Guru lists Instagram as "@grassgdansk", but the pub's own website links to
`instagram.com/grass_gdansk`, so the site uses **@grass_gdansk**.

## Placeholders (Jay needs to fill in)
- **Opening hours**: every day shows `[hours]`, marked "To confirm". Online listings disagree:
  - Restaurant Guru: Sun–Mon 11–23, Tue–Thu 11–24, Fri 10–24, Sat 10–01
  - Tripadvisor: Sun–Fri 11:00–23:00, Sat 11:00–23:55
  - Wanderlog: mixes the two
- **Menu prices**: every item shows `[price]`. The menu is labelled **Example menu**. Generic items
  ("Draught lager", "Craft & bottled beers", "Cider", "Whisky selection", "Shots", "Wine") are tagged "placeholder".
- ~~Upcoming fixtures~~: no longer a placeholder, see "Live football schedule" below.
- **Event days/times**: Karaoke `[Day & time — to confirm]`, Match Days `[Fixture list — to confirm]`.
- **Gallery**: now uses real photos from the pub's own website (see "Upgrade" below).

## Images (first build)
First build used only inline SVG, CSS gradients/patterns and emoji. The upgrade replaced them with the pub's own photos (below).

## Features
- Responsive layout, tested at 1440px desktop and 390px mobile, with no horizontal overflow.
- EN/PL toggle (top right). The choice is saved in localStorage.
- Accessible menu tabs (ARIA roles, arrow-key navigation) and a skip link.
- Google Maps embed: `<iframe src="https://www.google.com/maps?q=Grass+British+Pub+Gda%C5%84sk&output=embed">`, no API key.
  It loads fine and shows a pin on "Grass British Sports Pub" on Szeroka.


---

# Upgrade (after Jay's "Make it better??")

## Visual changes
- **Premium British-pub look**: deep racing green (#07150d–#12301f), brass/gold (#c9a24d / #e4c77f), cream (#f6f0e1) and warm wood. Display type is **Playfair Display** and body type is **Inter**. Both are Google Fonts under the SIL Open Font License, **self-hosted** in `assets/fonts/` (latin + latin-ext for Polish), so there's no external font request.
- **Header**: fixed. It's transparent with a gradient over the hero and turns solid dark green once you scroll. It uses the pub's own **logo** (`assets/img/grass-logo.png`, "Grass – always happy hour", from grassgdansk.com), a gold "Call to book" button and the EN/PL toggle. The hamburger menu appears at ≤960px.
- **Hero**: full-bleed photo of the pub's exterior at dusk with a dark overlay and a slow zoom. It has a large serif headline with a gold gradient on "Grass", a sub-line, two CTAs (**Call to book** → `tel:+48583221014`, **Get directions** → Google Maps directions link) and a small "Open today · [hours — to confirm]" line.
- **Highlight strip** under the hero: Live football, Guinness on draught, Karaoke nights, Big screens (inline SVG icons).
- **About**: pub photo (football-memorabilia wall) with a 4.5 Tripadvisor badge.
- **Drinks & Food**: photo of two Guinness pints on the brass "It's Guinness time" table next to the tabbed menu. Prices are still `[price]` placeholders and the menu is still labelled "Example menu".
- **Live Sports**: photo of the match-day crowd. Fixtures are still placeholders.
- **Gallery "Inside Grass"**: 6 real pub photos in an editorial grid. It shows the pub's own photos, but a few captions are atmosphere-style, and the section copy doesn't claim anything beyond what the photos show.
- **New "What guests say" reviews section** (see below).
- **Mobile sticky bar** (≤700px): "Call" and "Directions" buttons fixed to the bottom.
- **Motion**: reveal-on-scroll with IntersectionObserver (`.reveal` → `.is-visible`), hover states on cards/buttons/nav, and the hero zoom. All of it is disabled for `prefers-reduced-motion: reduce` and falls back to visible content if JS/IO isn't available.
- **EN/PL**: every `data-en` has a `data-pl` (140 pairs), including the new hero CTAs, open-today line, reviews, gallery captions and mobile bar.

## Photos and logo: sources
All photos and the logo come from **the pub's own website, https://www.grassgdansk.com/** (Jay's bar). No Unsplash/Pexels images were used. Unsplash/Pexels returned 401/403 anyway, and the pub's own photos were available. Google Sites serves them from lh7-us.googleusercontent.com, which returns 403 to curl, so they were saved through a headless Chrome session. They were converted to WebP (Pillow/ffmpeg), each ≤250KB.

| File | Used in | Source |
|---|---|---|
| `assets/img/grass-logo.png` | header, footer, favicon | grassgdansk.com logo |
| `assets/img/hero-exterior.webp` (1600², ~168KB) + `hero-exterior-1280.webp` (mobile) | hero | grassgdansk.com: corner building at dusk with flags |
| `assets/img/og-image.jpg` (1200×630, ~88KB) | Open Graph / Twitter card | crop of the same exterior photo |
| `assets/img/about-football-wall.webp` (~204KB) | About | grassgdansk.com: football memorabilia wall |
| `assets/img/pints-brass-table.webp` (~44KB) | Drinks & Food | grassgdansk.com: two Guinness pints on a brass table |
| `assets/img/match-day-crowd.webp` (~224KB) | Live Sports | grassgdansk.com: match-day crowd |
| `assets/img/terrace-evening.webp` (~120KB) | Gallery | grassgdansk.com: terrace in the evening |
| `assets/img/bar-guinness-taps.webp` (~192KB) | Gallery | grassgdansk.com: bar with Guinness taps |
| `assets/img/interior-photo-wall.webp` (~124KB) | Gallery | grassgdansk.com: interior with photo wall |
| `assets/img/team-entrance.webp` (~220KB) | Gallery | grassgdansk.com: staff outside the entrance |
| `assets/img/bar-overhead.webp` (~220KB) | Gallery | grassgdansk.com: overhead view of the busy bar |
| `assets/img/bar-back-bar.webp` (~200KB) | Gallery | grassgdansk.com: bartender pulling a Guinness |
| `assets/favicon.png`, `assets/favicon-64.png` | favicon | pub wordmark on a dark circle with a brass ring |

Several photos show staff/guests. They are Jay's own images, but if anyone pictured didn't agree to be shown, swap that photo out.

## Reviews (real, cited)
Source: Tripadvisor listing "Grass British Sports Pub",
https://www.tripadvisor.com/Restaurant_Review-g274725-d12335032-Reviews-Grass_British_Sports_Pub-Gdansk_Pomerania_Province_Northern_Poland.html
- Rating **4.5/5**, **479 reviews**, **#3 of 38 bars & pubs in Gdańsk**, **Travellers' Choice 2026** (tripadvisor.co.uk version; one .com snippet showed 469 reviews, so re-check the count before launch).
- Quotes, used verbatim in English (not translated in PL mode, with `lang="en"`):
  - Jonny H (Singapore, Aug 2026): "Great atmosphere. Friendly staff! Go to bar for football and Guinness in Gdańsk!"
  - Ewa S (Nov 2026): "Great bar with a cool atmosphere, good music, and a perfect place to watch a match while enjoying a pint of Guinness. Definitely worth a visit!"
  - Tore K (Oct 2026, excerpt): "Super pub that shows English football! If you are a Guinness lover, come here, Pjotr, and everyone who works here will take good care of you."
- The section links back to the Tripadvisor page. No reviews were invented.

## SEO
- Meta description, canonical (`https://www.grassgdansk.com/`), Open Graph (title, description, `og:image` = absolute URL of `assets/img/og-image.jpg` 1200×630, locale en_GB + pl_PL) and Twitter `summary_large_image`.
- JSON-LD `schema.org/BarOrPub`: name, alternateName "Grass British Sports Pub", slogan "always happy hour", url, image, logo, telephone +48 58 322 10 14, email, postal address ul. Szeroka 121/122, 80-835 Gdańsk, PL, servesCuisine, sameAs (Instagram, Facebook). Opening hours are left out on purpose because the listings disagree.
- Social/canonical URLs assume the site will live at grassgdansk.com. If it goes on GitHub Pages under another domain, update the canonical, og:url and absolute image URLs.

## Verification (1440px desktop, 390px mobile, headless Chrome)
- No console errors, no HTTP ≥400.
- No horizontal overflow (scrollWidth 1425 at 1440, 390 at 390).
- All images load. Every below-the-fold image has `loading="lazy"`. The hero is preloaded with fetchpriority=high.
- All 32 reveal elements become visible after scrolling. The header gets its solid state. Menu tabs work. PL toggle translates the new content. The mobile bar and mobile nav work.


---

# Live football schedule (Grass TV section)

Replaces the placeholder fixtures with a real schedule: **Premier League**, **English clubs in the Champions League**,
**England national team**, plus a **Recent results** tab. Kick-offs are shown in **Europe/Warsaw** time, with team crests,
a competition label and a "Showing at Grass" tag. A "Last updated" line shows when the data was fetched and where from.

## How it works (3 layers, no secrets anywhere)
1. **Live, in the browser** (`js/fixtures.js`): the page asks TheSportsDB's public test key (`/api/v1/json/123/…`) for the
   current Premier League round, the previous and next rounds, the current Champions League round and England's next match.
   TheSportsDB sends `Access-Control-Allow-Origin: *`, so this works from a static GitHub Pages site (verified in headless Chrome).
   Requests run one after another and stop at the first failure; a successful answer is cached in `localStorage` for 30 minutes
   (and a failure for 10 minutes) because the free tier is rate-limited. Matches are merged over the baked data by event id.
2. **Baked fallback** `data/fixtures.json`: generated by `scripts/update-fixtures.mjs` (about 70 matches: Premier League rounds 14–18,
   English clubs in Champions League matchdays 6–8, England's Nov 2026 results and the March 2027 Nations League quarter-final legs).
   It is rendered immediately on page load, and is used on its own if the live request fails. The footer then says
   "saved schedule (live feed unavailable)", or "may be out of date" if the file is more than 4 days old.
3. **GitHub Action** `.github/workflows/update-fixtures.yml`: runs `node scripts/update-fixtures.mjs` twice a day (05:30 and
   21:30 UTC) and on demand (Actions tab → *Update fixtures* → *Run workflow*), and commits `data/fixtures.json` if it changed.
   It needs no secrets, only the default `GITHUB_TOKEN` with `contents: write` (set in the workflow). It will only run once the site is in
   a GitHub repo. If the script gets suspiciously little data it exits with an error and leaves the existing file untouched.
4. **If everything fails**: "We couldn't load the schedule right now. See the full schedule on BBC Sport · Premier League" (links).
   Without JavaScript a `<noscript>` message links to BBC Sport. Nothing is ever invented.

Run it by hand any time: `node scripts/update-fixtures.mjs` (Node 18+, no dependencies).

## Showing at Grass tag
By default **every** match listed gets the "Showing at Grass" tag, since the pub says it shows English football and the
Champions League. That is an assumption, so `data/showing.json` lets Jay change it: `"mode": "all"` with an `"exclude"` list of event ids,
or `"mode": "listed"` with an `"include"` list (ids are the `id` values in `data/fixtures.json`). Results never carry the tag.

## Data source and verification
- Source: **TheSportsDB** (https://www.thesportsdb.com), public test key `123`. The old key `3` is disabled. Timestamps come as UTC and
  are converted to Europe/Warsaw in the browser (UTC+1 in winter, UTC+2 in summer), so daylight-saving changes are handled.
- Free-tier limits: the test key returns only a few events from "next/last" endpoints (1 per call), so the code uses the
  round-by-round endpoint (`eventsround.php`), which returns full rounds. The key is shared and rate-limited; if the site
  gets real traffic, a paid key would have to be kept server-side (for example in the GitHub Action), not in the browser.
- Team crests are loaded from TheSportsDB's image CDN (`…/tiny` size) and hidden if they fail to load. They are club
  trademarks shown only to identify the teams; remove the `badge` fields if that is a concern.
- **Cross-checked on 10 Dec 2026** against:
  - BBC Sport Premier League fixtures (https://www.bbc.co.uk/sport/football/premier-league/scores-fixtures): all **40 matches in rounds 15–18**
    (12–30 Dec) match on teams, dates and UK kick-off times (e.g. Fulham v Brentford Sat 12 Dec 15:00 UK = 16:00 Gdańsk; Liverpool v Tottenham Sat 19 Dec 17:30 UK).
  - BBC Sport Champions League results (https://www.bbc.co.uk/sport/football/champions-league/scores-fixtures): matchday 6 results of English clubs
    (Arsenal 2–4 Real Madrid, Liverpool 1–2 Porto, Barcelona 2–1 Manchester City, Aston Villa 1–1 PSG, Manchester United 1–1 RB Leipzig).
  - Premier League matchweek 14 results (Chelsea 3–0 Liverpool, Aston Villa 3–3 Crystal Palace, Tottenham 1–1 Arsenal, Everton 2–2 Fulham,
    Newcastle 0–1 Sunderland, Brentford 1–1 Man City, Man Utd 3–1 Coventry at 16:35) against Reuters and ESPN match reports and EPLNews's results table.
  - England: England Football (https://www.englandfootball.com/articles/2026/Sep/11/when-are-england-men-playing-in-2026-27-season-20260911):
    Norway v England 5pm GMT Sat 27 Mar 2027 (18:00 Gdańsk) and England v Norway 7.45pm GMT Tue 30 Mar 2027 (19:45 Gdańsk), plus the Nov 2026 results
    England 2–1 Croatia and Spain 2–3 England. BBC Sport's England page showed no fixtures at that time.
- The Champions League list only includes matches involving the English clubs found in the Premier League data. The league phase
  is on its winter break until 19–20 Jan 2027, so the next English matches shown are in January.
- Not covered: FA Cup / League Cup, Scottish and Irish football (the pub shows these, but they aren't in this feed).

---

# Published on GitHub Pages (14 Dec 2026)

- Canonical, `og:url`, `og:image`, `twitter:image` and the JSON-LD `url`, `image` and `logo` now point to
  **https://jayvibe007.github.io/grass-british-pub/** instead of grassgdansk.com. The pub's own site
  https://www.grassgdansk.com/ is still listed in JSON-LD `sameAs`.
- If the site later moves to grassgdansk.com (custom domain), change these absolute URLs back.

---

# Match Day, seasonal themes, Chill Zone and highlights (15 Dec 2026)

## Match Day at Grass (`#matchday`)
- Placed straight after Live Sports / fixtures. Linked from the header nav ("Match Day" / "Dzień meczowy") and the footer.
- Content comes from `data/matchday.json` (`js/matchday.js`). Each item has `type` (photo|video), `src`, `caption` {en, pl},
  `date` (YYYY-MM-DD or null), optional `match`, and optional `poster` for videos. See README "How to add match-day photos".
- Dated items are sorted newest first, and undated ones follow in file order. The heading reads "Latest from match day: <date>"
  when the newest item has a date, otherwise "From our archive".
- Seeded with 9 real photos from the pub's own site grassgdansk.com, copied into `assets/matchday/`: match-day-crowd,
  fans-watching-match and guinness-lineup (the last two were unused photos from the same site, orig11 and orig07),
  bar-overhead, bar-guinness-taps, terrace-evening, bar-back-bar, interior-photo-wall, team-entrance. All are ≤ 250 KB.
  None of them has a known date, so all are marked "From our archive". Captions only describe what is visible.
- Masonry layout with CSS columns (3 columns desktop, 2 on mobile). On mobile 6 items show at first, with "Show more".
- Lightbox: click a tile to open it. Arrow keys, the arrow buttons, or swiping left/right change item. Esc, the × button,
  clicking the backdrop or swiping down closes it. Videos are muted and play inline, with a poster and a play badge.
  Images are lazy-loaded.
- CTA row: "See tonight's vibe on Instagram" (instagram.com/grass_gdansk), Facebook (facebook.com/GrassRestaurant),
  and "Tag us @grass_gdansk on match day".

## Seasonal themes
- `data/themes.json` + `js/themes.js`. Dates are evaluated in Europe/Warsaw. Preview with `?theme=<id>` (e.g. `?theme=xmas`),
  `?theme=none` to disable.
- winter (1 Dec–end of Feb): subtle snow canvas, 48 flakes on desktop and 26 on mobile, paused when the tab is hidden,
  not rendered for prefers-reduced-motion.
- christmas (1–26 Dec): light garland with holly under the header, and a banner "Merry Christmas from Grass!" /
  "Wesołych Świąt od Grass!" mentioning Wigilia (24 Dec), Christmas Day (25 Dec) and Boxing Day (26 Dec), and pointing to
  Instagram/Facebook for holiday hours.
- newyear (27 Dec–1 Jan): gold stripe, "NYE at Grass · Sylwester" banner, "Ask us about our New Year's Eve plans." No event details.
- Also configured: Burns Night (25 Jan), Valentine's (14 Feb), St Patrick's (15–17 Mar), Easter (computed, Good Friday to Easter Monday),
  Halloween (31 Oct), Polish Independence Day (11 Nov).
- The banner can be closed (remembered for the browser session). On desktop the hero gets extra bottom padding while a banner
  is shown. On phones the banner sits under the header so it doesn't cover the hero buttons.

## Chill Zone (`#chill`, "Strefa relaksu")
- After Match Day, before Events. Linked from the footer.
- Pub quiz: 10 random questions out of 15, answer options shuffled, score, best score saved locally, "Share my score"
  (Web Share API, otherwise copies to the clipboard). Questions and answers were checked against Wikipedia:
  11 players per side; Uruguay hosted and won the 1930 World Cup; Brazil has the most men's World Cup titles;
  England won in 1966; Anfield is in Liverpool; Chelsea play at Stamford Bridge; hat-trick = three goals by one player in one match;
  red card = sending off; 90 minutes; 3 points for a win; Guinness brewery at St James's Gate, Dublin, founded 1759 by Arthur Guinness;
  Scotch whisky is made in Scotland; Manchester United are the Red Devils.
- Penalty shootout: 5 kicks, pick left/centre/right, the keeper dives at random, goals and best score are shown. Uses emoji, no images.

## Highlights links
- On the Recent results tab (and finished matches on the England tab), every finished match has a "Watch highlights" /
  "Zobacz skrót" link that opens in a new tab. It uses the event's TheSportsDB `strVideo` when that is a YouTube link
  (stored as `video` in data/fixtures.json). Otherwise it uses a YouTube search:
  `https://www.youtube.com/results?search_query=<Home>+v+<Away>+highlights+<competition>`.
  Nothing is embedded or hosted. No live goal pop-ups.

## New guest features (17 Dec 2026)

- **Guest Wi-Fi** (`#wifi`, `data/wifi.json`, `js/extras.js`, QR encoder `js/qr.js` loaded only when a QR is needed).
  Default mode is `ask` with placeholders GRASS-GUEST / ASK-THE-BAR. The QR encoder was checked against the Python
  `qrcode` library: 47 test codes at ECC levels L/M/Q/H, versions 1–10, all identical.
- **Keepy-uppy** (`js/keepy.js`, loaded lazily when the Chill Zone approaches the viewport or its tab is tapped):
  original canvas game, 45-second rounds, touch/mouse/keyboard, gold stars worth +5, high score in
  `grass-keepy-best`.
- **Table trivia** (`js/chill.js`): 40 questions (15 original + Premier League, England, World Cup, Lechia Gdańsk and
  kids' questions). 100 points per correct answer + up to 50 speed bonus + 10 per streak step (max +50).
  Leaderboard `grass-trivia-lb-v1` (top 50 kept, top 10 shown), personal best per nickname and mode
  `grass-trivia-best-v1`, player name shared with Predict the score via `grass-player`.
- **Lechia Gdańsk** (`#lechia`): facts checked on 17 Dec 2026 against Wikipedia (founded 7 August 1945, Polsat Plus
  Arena Gdańsk, nickname Biało-Zieloni, I liga in 2026–27, Polish Cup 1983 and 2019). TheSportsDB team id 135299
  (league 4661, Polish I liga). Links: https://lechia.pl/, facebook.com/LechiaGdansk, instagram.com/lechia_gdansk,
  x.com/LechiaGdanskSA (all checked). No club crest is used; the badge is a generic green-and-white pennant.
  TheSportsDB's "latest result" can lag: on 17 Dec it showed round 17 (5 Dec) although round 18 was played on 12 Dec.
- **About the owner** (`#owner`): placeholders only. Photo: rawpixel "Free bartender pouring beer tap" (CC0),
  saved locally as `assets/img/owner-placeholder.webp`.
- **Predict the score** (`#predict`, under the fixtures) and **Song of the night** (`#song-request`, in Events).
- Trivia facts checked on 17 Dec 2026: Spain won the 2026 World Cup (1–0 a.e.t. v Argentina; hosts USA, Canada and
  Mexico; 48 teams); Arsenal won the Premier League in 2025–26; Manchester United has the most Premier League titles (13).
- Navigation: the desktop header is already full, so Lechia Gdańsk and Guest Wi-Fi appear in the header only in the
  mobile menu; the footer links to The Owner, Lechia Gdańsk and Guest Wi-Fi.
