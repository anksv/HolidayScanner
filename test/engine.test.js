import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search, resolveTrip, travellerKind, InputError } from '../src/engine.js';

const TODAY = new Date('2026-12-10T12:00:00Z');
const base = {
  origin: 'BER',
  adults: 2,
  childAges: [],
  dates: { mode: 'exact', start: '2027-06-08', end: '2027-06-15' },
  landscapes: [],
  interests: [],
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
  assert.ok(results.every((r) => ['Brazil', 'Peru', 'Argentina', 'Chile / Argentina', 'Colombia', 'Ecuador', 'Australia', 'New Zealand', 'Fiji', 'French Polynesia', 'United States'].includes(r.country)));
});

test('the catalogue covers every continent and ids are unique', async () => {
  const { DESTINATIONS, REGIONS } = await import('../src/data/destinations.js');
  const ids = DESTINATIONS.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of REGIONS) assert.ok(DESTINATIONS.filter((d) => d.region === r.id).length >= 2, r.id);
  for (const d of DESTINATIONS) {
    assert.ok(d.best.length && d.excursions.length && d.costs.hotel > 0, d.id);
    assert.ok(Math.abs(d.lat) <= 90 && Math.abs(d.lon) <= 180, d.id);
  }
});
