# HolidayScanner

Find a holiday that fits **when** you can go, **who** is travelling and **what** you enjoy, then see
what it costs per person, with kids priced properly.

```shell
npm start
```

This opens <http://localhost:4321> in your browser. No dependencies to install, only Node.js 20 or
newer.

## What it does

1. **When and who.** Exact dates or a flexible month plus a number of days; adults; children with
   their ages; where you travel from.
2. **What you like.**
   - Places you have already visited (cities or countries). These are **never suggested**. You can
     also choose to see places *like* them or something *different*.
   - Where in the world (Europe, Asia, Middle East, Africa, the Americas, Australia & Pacific).
   - Kind of place: beaches, mountains, city break, islands, lakes, countryside, desert.
   - Interests: museums, nightlife, monuments, famous places only, hidden gems, food, shopping,
     relaxing, adventure.
   - Travel style (budget, comfort, luxury), flight or train, and an optional maximum budget per
     person.
3. **Results**, ranked by how well each destination matches, each with:
   - whether your month is the best, a fine or an off-season time to go, and the best months;
   - festivals happening while you are there;
   - the whole-trip cost, average per person, per adult and for the children;
   - a breakdown: getting there (flight and, inside Europe, train), stay, food, local transport,
     tours, shopping and extras;
   - suggested tours and excursions (tick or untick and the totals update);
   - deals and ways to save (fly mid-week, shoulder season, weekly rates, train cheaper than flying,
     local passes and tips);
   - links to live flight, train, hotel and tour searches for your dates and party.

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
server.js                 zero-dependency HTTP server + JSON API, opens the browser
src/engine.js             ranking and budget calculation (pure functions)
src/data/destinations.js  hand-written core destinations, regions, interests, landscapes
src/data/world.js         the rest of the world, in a compact form
src/data/origins.js       home cities you can travel from
public/                   the web page (plain HTML, CSS and JavaScript)
test/engine.test.js       tests, run with `npm test`
```

API:

- `GET /api/meta` lists origins, regions, interests, landscapes, styles and known places.
- `POST /api/search` takes the form as JSON and returns the trip plus ranked results.

## Commands

```shell
npm start            # run and open the browser
npm run dev          # restart on file changes
npm test             # run the tests
PORT=8080 npm start  # another port
NO_OPEN=1 npm start  # do not open a browser
```

## Adding a destination

Add an entry to `src/data/world.js` with `place({ ... })`; the header of that file explains each
field. `npm test` checks that ids are unique and every entry has months, costs and excursions.

## Next steps

- **Live prices:** swap the estimated flight and hotel prices in `src/engine.js`
  (`transportOptions`, `accommodation`) for calls to a provider such as Amadeus, Skyscanner or
  Booking.com, done in `server.js` so API keys stay on the server.
- Currency selector and home-currency conversion.
- Exact festival dates per year instead of months.
