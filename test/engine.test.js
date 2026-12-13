import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search, resolveTrip, travellerKind, InputError, visaFor, petRule } from '../src/engine.js';

const TODAY = new Date('2026-12-10T12:00:00Z');
const base = {
  origin: 'BER',
  adults: 2,
  childAges: [],
  dates: { mode: 'exact', start: '2027-06-08', end: '2027-06-15' },
  landscapes: [],
  interests: [],
  limit: 100, // tests look up specific places, so do not cut the list short
};

test('exact dates give nights and days', () => {
  const t = resolveTrip({ mode: 'exact', start: '2027-06-08', end: '2027-06-15' }, TODAY);
  assert.equal(t.nights, 7);
  assert.equal(t.days, 8);
  assert.equal(t.month, 6);
});

test('a flexible month already passed this year rolls to next year', () => {
  const t = resolveTrip({ mode: 'flexible', month: 3, days: 5 }, TODAY);
  assert.equal(t.start.toISOString().slice(0, 10), '2027-03-10');
  assert.equal(t.nights, 4);
});

test('bad input is rejected', () => {
  assert.throws(() => search({ ...base, origin: 'XXX' }, TODAY), InputError);
  assert.throws(() => search({ ...base, dates: { mode: 'exact', start: '2027-06-15', end: '2027-06-08' } }, TODAY), InputError);
  assert.throws(() => search({ ...base, childAges: [19] }, TODAY), InputError);
});

test('traveller kinds by age', () => {
  assert.equal(travellerKind(0), 'infant');
  assert.equal(travellerKind(5), 'child');
  assert.equal(travellerKind(14), 'teen');
});

test('totals add up and per person is the average', () => {
  const { results } = search(base, TODAY);
  assert.ok(results.length > 0);
  for (const r of results) {
    const sum = Object.values(r.breakdown).reduce((a, b) => a + b, 0);
    assert.equal(r.total, sum);
    assert.equal(r.perPerson, Math.round(r.total / 2));
  }
});

test('a child costs less than an adult, an infant less than a child', () => {
  const { results } = search({ ...base, adults: 2, childAges: [7, 1] }, TODAY);
  const r = results[0];
  const adult = r.perTraveller.find((p) => p.kind === 'adult').total;
  const child = r.perTraveller.find((p) => p.kind === 'child').total;
  const infant = r.perTraveller.find((p) => p.kind === 'infant').total;
  assert.ok(child < adult);
  assert.ok(infant < child);
});

test('adding children raises the trip total', () => {
  const solo = search({ ...base, landscapes: ['beach'] }, TODAY).results.find((r) => r.id === 'algarve');
  const family = search({ ...base, landscapes: ['beach'], childAges: [6, 9] }, TODAY).results.find((r) => r.id === 'algarve');
  assert.ok(family.total > solo.total);
});

test('visited cities are left out', () => {
  const out = search({ ...base, visited: ['Lisbon', 'Paris'] }, TODAY);
  assert.equal(out.skippedVisited, 2);
  assert.ok(!out.results.some((r) => r.id === 'lisbon' || r.id === 'paris'));
});

test('beach lovers get beach destinations first', () => {
  const { results } = search({ ...base, landscapes: ['beach'], interests: ['relaxing'] }, TODAY);
  assert.ok(results.slice(0, 5).every((r) => r.landscapes.includes('beach')));
});

test('a longer trip costs more', () => {
  const week = search({ ...base, landscapes: ['city'], interests: ['museums'], dates: { mode: 'flexible', month: 6, days: 7 } }, TODAY).results.find((r) => r.id === 'rome');
  const fortnight = search({ ...base, landscapes: ['city'], interests: ['museums'], dates: { mode: 'flexible', month: 6, days: 14 } }, TODAY).results.find((r) => r.id === 'rome');
  assert.ok(fortnight.total > week.total);
});

test('train is offered within Europe and not to islands', () => {
  const { results } = search({ ...base, transport: 'train' }, TODAY);
  const prague = results.find((r) => r.id === 'prague') ?? search({ ...base, transport: 'train', landscapes: ['city'] }, TODAY).results.find((r) => r.id === 'prague');
  assert.ok(prague.transport.options.some((o) => o.mode === 'train'));
  const all = search({ ...base, landscapes: ['island'] }, TODAY).results;
  for (const r of all.filter((x) => ['santorini', 'crete', 'madeira', 'iceland'].includes(x.id))) {
    assert.ok(!r.transport.options.some((o) => o.mode === 'train'), r.id);
  }
});

test('visited countries are never suggested', () => {
  const out = search({ ...base, visited: ['Italy', 'Thailand', 'Chile'] }, TODAY);
  const countries = out.results.map((r) => r.country);
  assert.ok(!countries.some((c) => c === 'Italy' || c === 'Thailand' || c.includes('Chile')), countries.join());
  assert.ok(out.skippedVisited >= 9);
});

test('region filter keeps only that part of the world', () => {
  const { results } = search({ ...base, regions: ['southAmerica', 'oceania'], dates: { mode: 'flexible', month: 1, days: 16 } }, TODAY);
  assert.ok(results.length >= 8);
  assert.ok(results.every((r) => ['southAmerica', 'oceania'].includes(r.region)));
});

test('the catalogue covers every continent and ids are unique', async () => {
  const { DESTINATIONS, REGIONS, LANDSCAPES } = await import('../src/data/destinations.js');
  const ids = DESTINATIONS.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of REGIONS) assert.ok(DESTINATIONS.filter((d) => d.region === r.id).length >= 2, r.id);
  const landscapes = new Set(LANDSCAPES.map((l) => l.id));
  const regions = new Set(REGIONS.map((r) => r.id));
  const kinds = new Set(['sightseeing', 'culture', 'relaxing', 'adventure']);
  const month = (m) => Number.isInteger(m) && m >= 1 && m <= 12;
  for (const d of DESTINATIONS) {
    const at = `${d.id}:`;
    assert.ok(d.city && d.country && d.summary, `${at} names`);
    assert.match(d.airport, /^[A-Z]{3}$/, `${at} airport`);
    assert.ok(Math.abs(d.lat) <= 90 && Math.abs(d.lon) <= 180, `${at} coordinates`);
    assert.ok(regions.has(d.region), `${at} region ${d.region}`);
    assert.ok(d.landscapes.length && d.landscapes.every((l) => landscapes.has(l)), `${at} landscapes`);
    assert.ok(Object.values(d.interests).every((v) => Number.isInteger(v) && v >= 0 && v <= 3), `${at} interests`);
    assert.ok(d.best.length && d.best.every(month) && d.ok.every(month), `${at} months`);
    assert.ok(!d.best.some((m) => d.ok.includes(m)), `${at} best/ok overlap`);
    assert.ok(d.festivals.every((f) => f.name && f.months.length && f.months.every(month)), `${at} festivals`);
    assert.ok(d.costs.hotel > 0 && d.costs.food > 0 && d.costs.transport >= 0, `${at} costs`);
    assert.ok(d.excursions.length >= 2, `${at} excursions`);
    for (const x of d.excursions) {
      assert.ok(kinds.has(x.kind) && x.price >= 0 && x.hours > 0 && (!x.months || x.months.every(month)), `${at} excursion ${x.name}`);
    }
  }
});

test('an exact location plans from the nearest hub and prices the way there', async () => {
  const { resolveOrigin } = await import('../src/engine.js');
  // Potsdam is next to Berlin: no extra leg.
  const potsdam = resolveOrigin({ location: { lat: 52.39, lon: 13.06 } });
  assert.equal(potsdam.city, 'Berlin');
  // Leipzig is ~150 km from Berlin and further from the other hubs.
  const leipzig = resolveOrigin({ location: { lat: 51.34, lon: 12.37 } });
  assert.ok(leipzig.toHubKm > 40);
  const fromBerlin = search({ ...base, landscapes: ['beach'] }, TODAY).results.find((r) => r.id === 'algarve');
  const fromLeipzig = search({ ...base, origin: undefined, location: { lat: 51.34, lon: 12.37 }, landscapes: ['beach'] }, TODAY).results.find((r) => r.id === 'algarve');
  const flight = (r) => r.transport.options.find((o) => o.mode === 'flight');
  assert.ok(flight(fromLeipzig).total > flight(fromBerlin).total);
  assert.match(flight(fromLeipzig).note, /to the airport/);
});

test('travelling from India prices Asia cheaper than from Europe', () => {
  const req = { ...base, regions: ['asia'], landscapes: ['beach'] };
  const fromDelhi = search({ ...req, origin: 'DEL' }, TODAY).results.find((r) => r.id === 'maldives');
  const fromBerlin = search({ ...req, origin: 'BER' }, TODAY).results.find((r) => r.id === 'maldives');
  assert.ok(fromDelhi.breakdown.transport < fromBerlin.breakdown.transport);
});

test('a time zone suggests a home city', async () => {
  const { originForTimeZone } = await import('../src/data/origins.js');
  assert.equal(originForTimeZone('Europe/Berlin').city, 'Berlin');
  assert.equal(originForTimeZone('Asia/Kolkata').country, 'India');
  assert.equal(originForTimeZone('Mars/Olympus'), null);
});

test('every destination has 12 months of weather', async () => {
  const { DESTINATIONS } = await import('../src/data/destinations.js');
  const { CLIMATE } = await import('../src/data/climate.js');
  for (const d of DESTINATIONS) {
    const months = CLIMATE[d.id];
    assert.ok(months?.length === 12, `${d.id}: missing climate`);
    for (const [high, low, rain, mm] of months) {
      assert.ok(high >= low && high > -40 && high < 50 && rain >= 0 && rain <= 100 && mm >= 0, `${d.id}: odd climate`);
    }
  }
});

test('rain and cold push beach places down', () => {
  const { results } = search({ ...base, landscapes: ['beach'], dates: { mode: 'flexible', month: 7, days: 7 } }, TODAY);
  const rank = (id) => results.findIndex((r) => r.id === id);
  // Lofoten in July: ~13 °C and rain most days. Gozo: ~28 °C and almost dry.
  assert.ok(rank('gozo') < rank('lofoten'));
  assert.ok(results.slice(0, 5).every((r) => r.weather.rainChance < 40 && r.weather.high >= 22), JSON.stringify(results.slice(0, 5).map((r) => [r.id, r.weather])));
});

test('weather fit: dry and warm helps a beach trip, cold rain hurts it', async () => {
  const { weatherFit } = await import('../src/engine.js');
  const beach = { landscapes: ['beach'] };
  const good = weatherFit({ high: 29, low: 22, rainChance: 5, rainMm: 10 }, beach, ['beach'], 'best');
  const bad = weatherFit({ high: 14, low: 9, rainChance: 70, rainMm: 200 }, beach, ['beach'], 'ok');
  assert.ok(good.delta > 0 && bad.delta < -30);
  assert.match(good.reason, /Sunny and dry/);
});

test('German: engine text, destination texts and German place names for visited', async () => {
  const { DE_PLACES, DE_NAMES } = await import('../src/data/de-places.js');
  const texts = { places: DE_PLACES, names: DE_NAMES };
  const req = { ...base, lang: 'de', landscapes: ['beach'], dates: { mode: 'flexible', month: 7, days: 7 } };
  const { results, trip } = search(req, TODAY, texts);
  const lisbon = search({ ...req, landscapes: ['city'], regions: ['europe'] }, TODAY, texts).results.find((r) => r.id === 'lisbon');
  assert.equal(lisbon.city, 'Lissabon');
  assert.equal(lisbon.country, 'Portugal');
  assert.match(results[0].deals.map((d) => d.title).join(' '), /Wochenpreis|Tipp vor Ort/);
  assert.match(results[0].transport.options[0].note, /ab /);
  assert.equal(trip.departureHub, 'Berlin');
  // "Italien" hides Italian places just like "Italy".
  const it = search({ ...req, visited: ['Italien'] }, TODAY, texts);
  assert.ok(it.skippedVisited > 0 && it.results.every((r) => r.country !== 'Italien'));
  // English stays English even when texts are passed.
  assert.equal(search({ ...req, lang: 'en', landscapes: ['city'], regions: ['europe'] }, TODAY, texts).results.find((r) => r.id === 'lisbon').city, 'Lisbon');
});

test('German errors and complete translations', async () => {
  const { keysOf } = await import('../src/i18n.js');
  const missing = keysOf('en').filter((k) => !keysOf('de').includes(k));
  assert.deepEqual(missing, []);
  assert.throws(() => search({ ...base, lang: 'de', childAges: [19] }, TODAY), /Kinder müssen/);
});

test('every destination has German texts of the same shape', async () => {
  const { DESTINATIONS } = await import('../src/data/destinations.js');
  const { DE_PLACES, DE_NAMES } = await import('../src/data/de-places.js');
  for (const d of DESTINATIONS) {
    const x = DE_PLACES[d.id];
    assert.ok(x?.summary && x.city, `${d.id}: no German text`);
    assert.equal(x.festivals.length, d.festivals.length, d.id);
    assert.equal(x.excursions.length, d.excursions.length, d.id);
    for (const c of d.country.split(' / ')) assert.ok(DE_NAMES[c], `${c}: no German name`);
  }
});

test('long trips also get multi-stop routes; short trips do not', () => {
  const long = search({ ...base, dates: { mode: 'flexible', month: 5, days: 18 } }, TODAY);
  const multi = long.results.filter((r) => r.multi);
  assert.ok(multi.length >= 5, 'multi-stop routes offered');
  assert.ok(long.results.slice(0, 5).some((r) => r.multi), 'a multi-stop route ranks near the top');
  assert.ok(multi.some((r) => r.stops.length === 3), '3 stops from 15 days');
  for (const r of multi) {
    assert.equal(r.stops.reduce((s, x) => s + x.days, 0), 18, r.id);
    assert.equal(r.stops.reduce((s, x) => s + x.nights, 0), long.trip.nights, r.id);
    assert.equal(r.hops.length, r.stops.length - 1);
    assert.equal(r.total, Object.values(r.breakdown).reduce((a, b) => a + b, 0));
    assert.ok(r.hops.every((h) => h.km <= 900 && h.total > 0), r.id);
  }
  const twelve = search({ ...base, dates: { mode: 'flexible', month: 5, days: 12 } }, TODAY).results.filter((r) => r.multi);
  assert.ok(twelve.length && twelve.every((r) => r.stops.length === 2));
  assert.equal(search({ ...base, dates: { mode: 'flexible', month: 5, days: 7 } }, TODAY).results.filter((r) => r.multi).length, 0);
});

test('multi-stop routes respect visited places and regions', () => {
  const { results } = search({ ...base, regions: ['europe'], visited: ['Greece', 'Spain'], dates: { mode: 'flexible', month: 9, days: 16 } }, TODAY);
  const stops = results.filter((r) => r.multi).flatMap((r) => r.stops);
  assert.ok(stops.length);
  assert.ok(stops.every((s) => !/Greece|Spain/.test(s.country)), 'no visited country in any stop');
});

test('a multi-stop trip is priced close to a single stay of the same length', () => {
  const { results } = search({ ...base, dates: { mode: 'flexible', month: 5, days: 18 } }, TODAY);
  const r = results.find((x) => x.multi);
  const single = results.find((x) => x.id === r.stops[0].id);
  // Same length, so the extra is roughly the transfers; never wildly different.
  assert.ok(single && Math.abs(r.total - single.total) / single.total < 0.6);
});

test('the traveller can choose 1 to 4 stops', () => {
  const run = (stops, days = 18) => search({ ...base, stops, dates: { mode: 'flexible', month: 5, days } }, TODAY);
  const one = run(1).results;
  assert.ok(one.length && one.every((r) => !r.multi), '1 stop: single places only');
  for (const n of [2, 3, 4]) {
    const { results } = run(n);
    assert.ok(results.length >= 3, `${n} stops: routes found`);
    assert.ok(results.every((r) => r.multi && r.stops.length === n), `${n} stops: only ${n}-stop routes`);
  }
  // Chosen one place for 18 days: no penalty for the long stay.
  const mix = run('any').results.find((r) => r.id === one[0].id);
  assert.ok(!mix || one[0].score >= mix.score);
  assert.throws(() => run(3, 9), (e) => e instanceof InputError && e.key === 'err.stops');
  assert.ok(run(2, 8).results.length, '2 stops work from 8 days');
});

test('visa rules come from the passport and the length of stay', () => {
  assert.equal(visaFor('DE', 'France', 10).kind, 'free');
  assert.equal(visaFor('IN', 'India', 10).kind, 'home');
  assert.equal(visaFor('IN', 'Germany', 10).kind, 'required');
  assert.equal(visaFor('IN', 'Germany', 10, true).kind, 'schengen', 'a Schengen permit covers Germany');
  assert.equal(visaFor('IN', 'United Kingdom', 10, true).kind, 'required', 'but not the UK');
  // A place in two countries: the stricter rule counts.
  const level = (c) => visaFor('IN', c, 7).level;
  assert.equal(level('Chile / Argentina'), Math.max(level('Chile'), level('Argentina')));
  assert.equal(visaFor('DE', 'Chile / Argentina', 7).level, 0);
  // Visa-free days shorter than the stay mean a visa after all.
  assert.equal(visaFor('DE', 'Japan', 10).level, 0);
  assert.equal(visaFor('DE', 'Japan', 200).kind, 'short');
  assert.equal(visaFor('DE', 'Japan', 200).level, 3);
});

test('the visa choice filters the results', () => {
  const run = (visa) => search({ ...base, passport: 'IN', visa, stops: 1 }, TODAY);
  const free = run('free');
  const easy = run('easy');
  const any = run('any');
  assert.ok(free.matched < easy.matched && easy.matched < any.matched, 'stricter choice, fewer results');
  assert.ok(free.results.every((r) => r.visa.level <= 1));
  assert.ok(easy.results.every((r) => r.visa.level <= 2));
  assert.ok(any.results.some((r) => r.visa.level === 3), 'show all keeps places that need a visa, marked');
  assert.ok(easy.skippedVisa > 0);
  // Without a passport nothing is filtered or marked.
  const none = search({ ...base, stops: 1 }, TODAY);
  assert.equal(none.skippedVisa, 0);
  assert.ok(none.results.every((r) => r.visa === null));
});

test('multi-stop routes respect the visa choice for every stop', () => {
  const { results } = search({ ...base, passport: 'IN', visa: 'free', stops: 2, dates: { mode: 'flexible', month: 5, days: 14 } }, TODAY);
  assert.ok(results.length > 0);
  assert.ok(results.every((r) => r.visa.level <= 1));
});

test('a pet leaves out quarantine countries and adds its costs', () => {
  const plain = search({ ...base, stops: 1 }, TODAY);
  const dog = search({ ...base, stops: 1, pet: 'dog' }, TODAY);
  assert.ok(dog.skippedPet > 0 && dog.matched < plain.matched);
  const banned = ['sydney', 'queenstown', 'maldives', 'japan', 'hawaii', 'kauai', 'iceland'];
  assert.ok(dog.results.every((r) => !banned.includes(r.id)), 'no quarantine or no-dog places');
  for (const r of dog.results.slice(0, 10)) {
    assert.ok(r.breakdown.pet > 0, 'pet costs are priced');
    assert.equal(r.total, Object.values(r.breakdown).reduce((a, b) => a + b, 0));
    assert.ok(r.pet.note);
  }
  assert.equal(petRule('dog', { id: 'x', country: 'France' }, { country: 'Germany' }).level, 'easy');
  assert.equal(petRule('dog', { id: 'x', country: 'Thailand' }, { country: 'Germany' }).level, 'prep');
  assert.equal(petRule('dog', { id: 'x', country: 'United States' }, { country: 'Germany' }).level, 'papers');
  assert.equal(petRule('dog', { id: 'x', country: 'Maldives' }, { country: 'Germany' }).level, 'no');
  assert.equal(petRule('cat', { id: 'x', country: 'Maldives' }, { country: 'Germany' }).level, 'prep');
  assert.equal(petRule('dog', { id: 'goa', country: 'India' }, { country: 'India' }).level, 'easy', 'at home it is easy');
});
