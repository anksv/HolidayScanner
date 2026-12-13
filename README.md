# HolidayScanner

Find a holiday that fits **when** you can go, **who** is travelling and **what** you enjoy, then see
what it costs per person, with kids priced properly. 202 destinations in 88 countries, in
**English and German**, with prices in **EUR, USD or INR**.

**Live site:** <https://anksv.github.io/HolidayScanner/> (after the one-time GitHub Pages setup
below).

```shell
npm start
```

This opens <http://localhost:4321> in your browser. No dependencies to install, only Node.js 20 or
newer.

Everything runs in the browser, so the same page works on a computer, in any phone browser, as a
static site on GitHub Pages, and as an **installable app on Android and iPhone** that keeps working
offline.

## On phones and as an app

The layout is built for phones first: one column, large touch targets, a sticky **Find my holiday**
bar at the bottom, and room for the notch and home indicator on iPhones. It works in Chrome,
Safari, Firefox, Samsung Internet and Edge.

To install it as an app, open the site on the device:

| Device | How |
| --- | --- |
| **Android** (Chrome, Edge, Samsung Internet) | Tap **Install app** in the top bar, or menu ⋮ → *Install app* / *Add to Home screen*. |
| **iPhone / iPad** (Safari) | Tap **Share** ⎋ → *Add to Home Screen*. The page shows this hint once. |
| **Computer** (Chrome, Edge) | Click the install icon in the address bar. |

The page also explains this under **Use it as an app** at the bottom. Once installed, it opens full
screen from its own icon and works **offline**: the search, prices and weather are all built in;
only the live exchange rates need a connection (built-in rates are used otherwise).

The installed app updates itself: each time it is opened online it fetches the latest version. When
you change a file the app caches, bump `VERSION` in `public/sw.js`.

There is no App Store or Play Store version. The installed web app does the same job without a
store account or review. If store listings are wanted later, the same files can be wrapped with
Capacitor (iOS and Android) or a Trusted Web Activity (Android).

## Languages

Pick **EN** or **DE** in the top bar. The first visit follows the browser's preferred language
(German → German, anything else → English) and remembers the choice. Everything is translated: the
page, the reasons and deals the planner writes, error messages, and every destination's
description, festivals, tours and tips. Places you have already visited can be typed in either
language (*Italien* hides Italy just like *Italy*). Numbers, prices and dates follow the language
(`1.205 €` in German, `€1,205` in English).

- Page and planner text: `src/i18n.js` (one dictionary per language; a test checks German has every
  English key).
- Destination texts in German: `src/data/de-places.js` (about 90 KB, loaded only when German is
  picked).

## GitHub Pages

`.github/workflows/pages.yml` tests, builds and deploys the site on every push to `main`.

One-time setup in the repository, **needed before the first deploy works**: **Settings → Pages →
Build and deployment → Source: GitHub Actions**. Without it the workflow fails at
`configure-pages` with *"Get Pages site failed"*. After switching it on, re-run the latest workflow
(Actions → *Deploy to GitHub Pages* → *Run workflow*), or push again.

To try the exact build locally:

```shell
npm run build    # writes dist/
npm run preview  # serves dist/ on http://localhost:4322
```

## What it does

1. **Where you are now.** Every travel cost starts from here. The home city is guessed from the
   device's time zone (no permission needed). Type to search: a city, a country (English or German)
   or an airport code — **BER** finds *Berlin, Germany*, **germ** lists every German city.
   **📍 Use my location** (top of the list, or the button) uses the phone's or browser's
   location instead. Flights then leave from the nearest hub, and the trip to that airport (train,
   bus or car) is added to the price and the journey time. Coordinates are rounded to about 1 km
   and never leave the device.
2. **When and who.** Exact dates or a flexible month plus a number of days; adults; children with
   their ages.
3. **What you like.**
   - Places you have already visited (cities or countries), with the same type-to-search list:
     **BER** offers Berlin and Bergen, **ital** offers Italy as a whole country. These are **never
     suggested**, not even as one stop of a longer trip. You can also choose to see places *like*
     them or something *different*.
   - Where in the world (Europe, Asia, Middle East, Africa, the Americas, Australia & Pacific).
   - Kind of place: beaches, mountains, city break, islands, lakes, countryside, desert.
   - Interests: museums, nightlife, monuments, famous places only, hidden gems, food, shopping,
     relaxing, adventure.
   - Travel style (budget, comfort, luxury), flight or train, and an optional maximum budget per
     person.
4. **Results**, ranked by how well each destination matches, each with:
   - the typical weather for your month: high / low temperature and chance of rain;
   - whether your month is the best, a fine or an off-season time to go, and the best months;
   - festivals happening while you are there;
   - the whole-trip cost, average per person, per adult and for the children;
   - a breakdown: getting there (flight and, inside Europe, train), stay, food, local transport,
     tours, shopping and extras;
   - suggested tours and excursions (tick or untick and the totals update);
   - deals and ways to save (fly mid-week, shoulder season, weekly rates, train cheaper than flying,
     local passes and tips);
   - links to live flight, train, hotel and tour searches for your dates and party.

   Sort by best match, lowest total, lowest per person, shortest journey or driest weather.

## Travelling with a pet

Under the travellers, **No pet / 🐕 Dog / 🐈 Cat**. With a pet, the search:

- **leaves out** places with quarantine or months of permits (Australia, New Zealand, Japan,
  Iceland, Singapore, Hong Kong, Taiwan, Hawaii, Mauritius, Seychelles, Fiji, French Polynesia,
  Cook Islands) and, for dogs, the Maldives, which bans them;
- **prices the pet in**: its fares (about €12 by train or ferry; €60–250 each way by air,
  depending on distance), €15 a night at the hotel for a dog or €10 for a cat, and €150–250 for vet
  papers outside the EU pet-passport area;
- **ranks** places reachable by car or train higher, because flying a pet means crates, fees and
  hours in the hold;
- **marks** each result: *Easy* (EU pet passport is enough, or travel within your own country),
  *Paperwork* (health certificate and import rules), or *Plan 3+ months* (coming back to the EU
  from a country it does not list as low-rabies needs an antibody test first). Dogs going to
  Finland, Ireland, Malta, Norway or the UK get the tapeworm-treatment reminder.

The rules are deliberately coarse and live in `src/data/pets.js`; each card asks people to check the
official rules before booking.

## Passport and visas

Pick **your passport** (all 199, named in the page language) and which entry rules are fine:

| Choice | Shows |
| --- | --- |
| 🛂 No visa | visa-free places, and those with an online travel authorisation (ETA, ESTA, …) |
| e-Visa OK (default) | also e-visa and visa on arrival: nothing that needs an embassy |
| Show all | everything, with the visa marked on each result |

The visa-free days count: 30 visa-free days are not enough for a 35-day stay. On a multi-stop
trip each country is checked for the days spent there, so a 14-day visa-free country can still
be one stop of a longer trip. **I hold a Schengen residence permit or visa** treats the Schengen area
(and Cyprus) as visa-free for up to 90 days, which is what matters for, say, an Indian passport
holder living in Germany. The results header says how many places a pet or a visa left out.

The data comes from the open [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset)
(MIT licence); `node scripts/visa.js` refreshes it into `src/data/visa.js`, and the page shows its
date. Puerto Rico, Curaçao and French Polynesia borrow the rules of the US, the Netherlands and
France; the Cook Islands give every visitor 31 days. Entry rules change, so it is a filter, not
legal advice.

## Map view

Above the results, **☰ List | 🗺️ Map** switches to a map of the same results (the choice is
remembered). Each result is a numbered pin in sort order, coloured by how well it matches; multi-stop
routes are dashed lines through their stops; 🏠 marks where the trip starts. The map opens framed on
the best results around the #1 pick; zoom out for the rest. Tapping a pin shows the name, weather,
price per person and whole-trip cost, and **Details →** jumps to that result in the list. Sorting
and *Within budget* apply to the map too.

The map uses [Leaflet](https://leafletjs.com) 1.9.4 (loaded from unpkg with integrity hashes, only
when the map is first opened) and OpenStreetMap's tiles, with attribution as their tile policy asks.
It needs a connection; offline the map says so and the list keeps working. For heavy traffic,
switch the tile URL in `public/app.js` (`renderMap`) to a hosted provider such as MapTiler or
Stadia Maps.

## Multi-stop trips

Few people spend two or three weeks in one place. Under the number of days, **How many places?**
lets the traveller choose:

| Choice | Results | Needs |
| --- | --- | --- |
| **✨ Best mix** (default) | single places; from 10 days also 2-stop, from 15 days 3-stop routes | any length |
| **1 stop** | one country or one big region for the whole trip (no penalty for a long stay) | any length |
| **2 stops** | 2 countries, or 2 big areas of one country | 8 days |
| **3 stops** | 3 places | 12 days |
| **4 stops** | 4 places | 16 days |

A stop needs about 4 days, so options the trip is too short for are greyed out, and the hint says
how the days split ("3 places, about 6 days each").

Stops are destinations that each match on their own and lie within about 900 km of each other.
Each hop is priced as a train or bus, a ferry for islands, or a short flight, with its time. The
route starts at the stop nearest home: fly into the first stop and home from the last. Days are
split evenly (18 days, 3 stops → 6 + 6 + 6), and each stop is priced for its own days, season and
weather. More than one country earns a small bonus; single-place stays of 14+ days rank a little
lower in Best mix. Each place appears in at most two routes, so the list stays varied.

## Weather

Every result shows the typical weather for the travel month — average daily high / low and the
chance of rain (share of days with 1 mm or more) — and the ranking uses it: frequent rain, a
cold beach or extreme heat push a place down; dry, warm beach weather pushes it up. The numbers
are monthly averages of real daily weather in 2024–2025 from Open-Meteo's historical archive,
stored in `src/data/climate.js`, so they show instantly and offline. Temperatures are in °F when
USD is picked.

## Currency

Pick **€ EUR, $ USD or ₹ INR** in the top bar. The first visit picks one from the device's time
zone (India → INR, the Americas → USD, elsewhere EUR) and remembers your choice. Prices are
worked out in EUR and converted with the European Central Bank's daily rates
(<https://frankfurter.dev>, cached for 12 hours), with built-in rates as an offline fallback. The
maximum budget you type is in the chosen currency; switching currency converts it.

## How costs are worked out

Prices are **estimates in EUR**, not live quotes. They come from typical prices per destination in
`src/data/`, adjusted for the season, how far ahead you book, weekend departures, distance and your
travel style.

| Traveller | Flight | Train | Food | Tours | Room |
| --- | --- | --- | --- | --- | --- |
| Adult | 100% | 100% | 100% | 100% | shares a double room |
| Teen (12–17) | 100% | 100% | 100% | 100% | counted as an adult |
| Child (2–11) | 75% | 50% | 60% | 50% | free spare bed, else 15% extra bed |
| Infant (0–1) | 10% | free | free | free | free |

The trip length drives the stay, food, local transport and extras, and how many tours are suggested.

## Project layout

```
server.js                 zero-dependency dev server (+ optional JSON API), opens the browser
scripts/build.js          builds the static site into dist/ for GitHub Pages
scripts/climate.js        downloads the weather data into src/data/climate.js
scripts/visa.js           downloads the visa rules into src/data/visa.js
.github/workflows/        GitHub Pages deployment
src/engine.js             ranking and budget calculation (pure functions, runs in the browser)
src/i18n.js               English and German text for the page and the engine
src/data/destinations.js  hand-written core destinations, regions, interests, landscapes
src/data/place.js         the compact entry format (place()) used by the files below
src/data/world.js         world highlights
src/data/europe.js        more of Europe and the Mediterranean islands (Cyprus, Sicily, Ibiza, ...)
src/data/india.js         India, north to south and east to west
src/data/americas.js      USA, Canada, Mexico, Central America, Caribbean, South America
src/data/more.js          more of Asia, Africa, the Middle East and Oceania
src/data/origins.js       home cities you can travel from
src/data/climate.js       typical monthly weather per destination (generated)
src/data/de-places.js     German destination texts and country / city names
src/data/countries.js     ISO codes for the catalogue's country names, and the Schengen area
src/data/visa.js          what each passport needs for each destination country (generated)
src/data/pets.js          pet travel rules by country
public/                   the web page (plain HTML, CSS and JavaScript)
public/manifest.webmanifest, public/sw.js, public/icons/   installable app + offline support
test/engine.test.js       tests, run with `npm test`
```

The page imports `src/engine.js` directly. The dev server also exposes the same engine as an API,
for a future native app or live-price backend:

- `GET /api/meta` lists origins, regions, interests, landscapes, styles and known places.
- `POST /api/search` takes the form as JSON (add `"lang": "de"` for German engine text) and returns
  the trip plus ranked results.

## Commands

```shell
npm start            # run and open the browser
npm run dev          # restart on file changes
npm test             # run the tests
npm run build        # static site for GitHub Pages in dist/
npm run preview      # build, then serve dist/ on port 4322
PORT=8080 npm start  # another port
NO_OPEN=1 npm start  # do not open a browser
```

## Adding a destination

1. Add an entry to the matching file in `src/data/` with `place({ ... })`; the header of
   `src/data/place.js` explains each field.
2. Fetch its weather: `node scripts/climate.js` (only places missing from `climate.js`).
3. Add its German texts to `src/data/de-places.js` under the same id (and the country's German name
   in `DE_NAMES` if it is new).
4. If the country is new: add its ISO code to `src/data/countries.js`, run `node scripts/visa.js`,
   and check `src/data/pets.js` for its pet rules.

`npm test` checks every entry: unique id, airport code, coordinates, region, landscapes, months,
festivals, costs, excursions, weather, and that the German texts match its shape.

## Next steps

- **Live prices:** swap the estimated flight and hotel prices in `src/engine.js`
  (`transportOptions`, `accommodation`) for calls to a provider such as Amadeus, Skyscanner or
  Booking.com. Those need API keys, which cannot live in a GitHub Pages site: put them behind a
  small serverless function and call it from the page.
- Exact festival dates per year instead of months.
- Store listings (App Store / Play Store) by wrapping the web app, if wanted.
