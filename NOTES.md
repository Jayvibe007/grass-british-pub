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
| "Inside Grass" gallery | (visual band) | CSS-gradient tiles with emoji; no photos |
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
- **Gallery**: decorative CSS/emoji tiles, to be replaced with the pub's own photos.

## Images
No photos are used. All visuals are inline SVG (logo/favicon, pint glass, grass leaf), CSS gradients and
patterns, and system emoji. Nothing is from Unsplash or any other photo source, so there are no image credits.

## Features
- Responsive layout, tested at 1440px desktop and 390px mobile, with no horizontal overflow.
- EN/PL toggle (top right). The choice is saved in localStorage.
- Accessible menu tabs (ARIA roles, arrow-key navigation) and a skip link.
- Google Maps embed: `<iframe src="https://www.google.com/maps?q=Grass+British+Pub+Gda%C5%84sk&output=embed">`, no API key.
  It loads fine and shows a pin on "Grass British Sports Pub" on Szeroka.
