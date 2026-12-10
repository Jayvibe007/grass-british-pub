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
| Live Sports / "Grass TV" + upcoming fixtures | (pub-specific addition) | Fixtures are placeholders |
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
- **Upcoming fixtures**: `[Day, date]`, `[Team A vs Team B]`, `[Kick-off]`.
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
