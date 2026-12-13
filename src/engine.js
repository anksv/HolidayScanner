// The planning engine: turns a trip request into ranked destinations with a full budget.
// Pure functions only, so it is easy to test and to swap the estimated prices for live
// provider data later (see README, "Live prices").

import { DESTINATIONS, REGIONS } from './data/destinations.js';
import { ORIGINS } from './data/origins.js';
import { CLIMATE } from './data/climate.js';
import { VISA, VISA_COLUMNS, VISA_DATE } from './data/visa.js';
import { isoOf, SCHENGEN } from './data/countries.js';
import { PET_ZONE, TAPEWORM, STRICT, NO_DOGS, EU_LISTED, STRICT_PLACES } from './data/pets.js';
import { t, monthName } from './i18n.js';

// Language of the text the engine writes (reasons, notes, deals, errors), set per call. Destination
// texts in other languages come in through `texts` (see search()).
let LANG = 'en';
let TEXTS = null;
const tr = (key, vars) => t(LANG, key, vars);
const setLang = (lang) => (LANG = lang === 'de' ? 'de' : 'en');
const nameOf = (n) => TEXTS?.names?.[n] ?? n;
const countryOf = (c) => c.split(' / ').map(nameOf).join(' / ');

const DAY_MS = 24 * 60 * 60 * 1000;
const PEAK_HOLIDAY_MONTHS = [7, 8, 12];
const MAX_RESULTS = 15;

// Price levels per travel style, applied to the "comfort" base prices in the catalogue.
export const STYLES = {
  budget: { label: 'Budget', hotel: 0.55, food: 0.6, flight: 0.85, extras: 10, stay: 'guesthouse / budget hotel' },
  comfort: { label: 'Comfort', hotel: 1, food: 1, flight: 1, extras: 25, stay: 'mid-range hotel' },
  luxury: { label: 'Luxury', hotel: 2.4, food: 2, flight: 1.8, extras: 70, stay: 'resort / 5-star hotel' },
};

// What each kind of traveller pays relative to an adult. Teens are charged as adults by most
// airlines and hotels; under-2s fly on a lap ticket and eat and sleep for free.
const TRAVELLER_FACTORS = {
  adult: { flight: 1, train: 1, food: 1, transport: 1, excursion: 1, extras: 1 },
  teen: { flight: 1, train: 1, food: 1, transport: 1, excursion: 1, extras: 0.75 },
  child: { flight: 0.75, train: 0.5, food: 0.6, transport: 0.5, excursion: 0.5, extras: 0.5 },
  infant: { flight: 0.1, train: 0, food: 0, transport: 0, excursion: 0, extras: 0 },
};
const CHILD_BED_SUPPLEMENT = 0.15; // share of the room rate for a child needing an extra bed

export function travellerKind(age) {
  if (age === undefined || age === null) return 'adult';
  if (age < 2) return 'infant';
  if (age < 12) return 'child';
  return 'teen';
}

export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Round-trip economy fare for one adult, before season and style adjustments.
export function baseFlightFare(km) {
  if (km < 800) return 90 + 0.1 * km;
  if (km < 2000) return 80 + 0.09 * km;
  if (km < 5000) return 150 + 0.075 * km;
  return 250 + 0.06 * km;
}

export function flightHours(km) {
  const stops = km > 6500 ? 2 : 0; // long-haul to Asia usually means a connection
  return km / 750 + 0.75 + stops;
}

function round(n) {
  return Math.round(n);
}

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

// Resolve the requested dates into a concrete trip window.
export function resolveTrip(dates, today) {
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (dates?.mode === 'exact') {
    const start = parseDate(dates.start);
    const end = parseDate(dates.end);
    if (!start || !end) throw new InputError('err.dates');
    if (end <= start) throw new InputError('err.returnBefore');
    if (start < todayUtc) throw new InputError('err.past');
    const nights = Math.round((end - start) / DAY_MS);
    if (nights > 60) throw new InputError('err.tooLong');
    return { start, end, nights, days: nights + 1, month: start.getUTCMonth() + 1, flexible: false };
  }
  const month = Number(dates?.month);
  const days = Number(dates?.days);
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new InputError('err.month');
  if (!Number.isInteger(days) || days < 2 || days > 60) throw new InputError('err.days');
  // The next occurrence of that month, departing on the 10th as a representative date.
  let year = todayUtc.getUTCFullYear();
  let start = new Date(Date.UTC(year, month - 1, 10));
  if (start <= todayUtc) start = new Date(Date.UTC(++year, month - 1, 10));
  const nights = days - 1;
  const end = new Date(start.getTime() + nights * DAY_MS);
  return { start, end, nights, days, month, flexible: true };
}

// Errors in the request; `key` names the message in src/i18n.js so the page can show it in any language.
export class InputError extends Error {
  constructor(key, vars) {
    super(tr(key, vars));
    this.key = key;
    this.vars = vars;
  }
}

function normalise(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

// Does a free-text "visited" entry name this destination's city?
function visitedCity(entry, dest) {
  const e = normalise(entry);
  if (!e) return false;
  const cityWords = normalise(dest.city)
    .split(/[^a-z]+/)
    .filter((w) => w.length > 2);
  return e === dest.id || cityWords.some((w) => e === w || e.split(/[^a-z]+/).includes(w));
}

function visitedCountry(entry, dest) {
  const e = normalise(entry);
  return Boolean(e) && dest.country.split('/').some((c) => normalise(c) === e);
}

function seasonDemand(dest, month) {
  let demand = dest.best.includes(month) ? 1.1 : dest.ok.includes(month) ? 1 : 0.85;
  if (PEAK_HOLIDAY_MONTHS.includes(month) && (dest.best.includes(month) || dest.ok.includes(month))) demand *= 1.15;
  return demand;
}

function leadTimeFactor(daysAhead) {
  if (daysAhead < 14) return 1.3;
  if (daysAhead < 30) return 1.15;
  if (daysAhead <= 180) return 1;
  return 1.05;
}

function expandTravellers(adults, childAges) {
  const list = [];
  for (let i = 0; i < adults; i++) list.push({ kind: 'adult', label: tr('trav.adult', { n: i + 1 }) });
  childAges.forEach((age, i) => list.push({ kind: travellerKind(age), age, label: tr('trav.child', { n: i + 1, age }) }));
  return list;
}

// Getting from where the traveller is to the departure airport and back, when that is not just a
// city transfer: train, bus or car, priced per paying traveller.
export function groundLeg(km) {
  if (km <= 40) return null;
  return { km: Math.round(km), hours: Math.round((km / 80 + 0.5) * 10) / 10, adultFare: 2 * (10 + 0.12 * km) };
}

function transportOptions(origin, dest, ctx) {
  const options = [];
  const style = STYLES[ctx.style];
  const seasonal = ctx.demand * ctx.leadTime * ctx.weekendFactor;
  // Flights leave from the departure hub; trains leave from wherever the traveller actually is.
  const km = distanceKm(origin, dest);
  const fromHereKm = distanceKm(origin.here ?? origin, dest);
  const domestic = origin.country === dest.country ? 0.6 : 1;
  const fare = baseFlightFare(km) * domestic * style.flight * seasonal;
  const transfers = 25; // airport transfers at both ends, per paying traveller
  const ground = groundLeg(origin.toHubKm ?? 0);
  const perTraveller = ctx.travellers.map((t) => {
    const f = TRAVELLER_FACTORS[t.kind].flight;
    if (f === 0) return 0;
    const toHub = ground ? ground.adultFare * TRAVELLER_FACTORS[t.kind].train : 0;
    return fare * f + (t.kind === 'infant' ? 0 : transfers) + toHub;
  });
  const stops = tr(km > 6500 ? 'tr.oneStop' : 'tr.direct');
  const city = nameOf(origin.city);
  options.push({
    mode: 'flight',
    hours: Math.round((flightHours(km) + (ground?.hours ?? 0)) * 10) / 10,
    adultFare: round(fare),
    perTraveller,
    total: perTraveller.reduce((a, b) => a + b, 0),
    from: origin.city,
    note: ground ? tr('tr.fromGround', { stops, city, hours: ground.hours, km: ground.km }) : tr('tr.from', { stops, city }),
  });

  const railKm = fromHereKm * 1.25; // rail lines are not straight
  const trainHours = railKm / 110 + 0.5;
  if (origin.europe && dest.region === 'europe' && !dest.island && trainHours <= 14) {
    const trainFare = 2 * (20 + 0.09 * railKm) * (0.85 + 0.15 * ctx.demand) * (ctx.style === 'luxury' ? 1.6 : 1);
    const perTrav = ctx.travellers.map((t) => trainFare * TRAVELLER_FACTORS[t.kind].train);
    options.push({
      mode: 'train',
      hours: Math.round(trainHours * 10) / 10,
      adultFare: round(trainFare),
      perTraveller: perTrav,
      total: perTrav.reduce((a, b) => a + b, 0),
      note: tr(trainHours > 9 ? 'tr.nightTrain' : 'tr.centre'),
    });
  }
  return options;
}

function chooseTransport(options, preference) {
  const flight = options.find((o) => o.mode === 'flight');
  const train = options.find((o) => o.mode === 'train');
  if (preference === 'flight' || !train) return flight;
  if (preference === 'train') return train;
  // "any": cheaper wins, but do not send people on a very long train ride to save a little.
  const cost = (o) => o.total + (o.petFee ?? 0);
  if (train.hours > 10 && cost(train) > cost(flight) * 0.7) return flight;
  return cost(train) <= cost(flight) ? train : flight;
}

function accommodation(dest, ctx) {
  const style = STYLES[ctx.style];
  const rate = dest.costs.hotel * style.hotel * ctx.demand;
  const sleepers = ctx.travellers.filter((t) => t.kind === 'adult' || t.kind === 'teen').length;
  const rooms = Math.max(1, Math.ceil(sleepers / 2));
  let spareBeds = rooms * 2 - sleepers;
  const perTraveller = ctx.travellers.map(() => 0);
  const roomTotal = rate * rooms * ctx.nights;
  ctx.travellers.forEach((t, i) => {
    if (t.kind === 'adult' || t.kind === 'teen') perTraveller[i] = roomTotal / sleepers;
  });
  ctx.travellers.forEach((t, i) => {
    if (t.kind !== 'child') return;
    if (spareBeds > 0) {
      spareBeds--;
      return;
    }
    perTraveller[i] = rate * CHILD_BED_SUPPLEMENT * ctx.nights;
  });
  return { rooms, nightlyRate: round(rate), perTraveller, stay: style.stay };
}

function perDay(amount, factorKey, ctx) {
  return ctx.travellers.map((t) => amount * TRAVELLER_FACTORS[t.kind][factorKey] * ctx.days);
}

const KIND_FOR_INTEREST = {
  relaxing: ['relaxing'],
  adventure: ['adventure'],
  museums: ['culture'],
  monuments: ['sightseeing', 'culture'],
  famous: ['sightseeing'],
  food: ['culture'],
  nightlife: ['culture'],
  hiddenGems: ['adventure', 'relaxing'],
};

function excursions(dest, ctx) {
  const wanted = new Set(ctx.interests.flatMap((i) => KIND_FOR_INTEREST[i] ?? []));
  const available = dest.excursions.filter((e) => !e.months || e.months.includes(ctx.month));
  const suggestCount = Math.min(available.length, Math.max(1, Math.min(4, Math.round(ctx.days / 2.5))));
  const ranked = available
    .map((e, idx) => ({ e, idx, match: wanted.has(e.kind) ? 1 : 0 }))
    .sort((a, b) => b.match - a.match || a.idx - b.idx);
  return ranked.map(({ e }, rank) => {
    const groupCost = ctx.travellers.reduce((sum, t) => sum + e.price * TRAVELLER_FACTORS[t.kind].excursion, 0);
    return { name: e.name, kind: e.kind, hours: e.hours, pricePerAdult: e.price, groupCost: round(groupCost), suggested: rank < suggestCount };
  });
}

function deals(dest, ctx, transport, stay, transportOptionsList) {
  const out = [];
  const flight = transportOptionsList.find((o) => o.mode === 'flight');
  const train = transportOptionsList.find((o) => o.mode === 'train');
  const weekday = ctx.trip.start.getUTCDay(); // 0 Sunday
  if (transport.mode === 'flight' && [0, 5, 6].includes(weekday)) {
    out.push({
      title: tr('deal.midweek'),
      detail: tr('deal.midweek.d'),
      saving: round(flight.total * 0.08),
    });
  }
  if (ctx.daysAhead >= 30 && ctx.daysAhead <= 180 && transport.mode === 'flight') {
    out.push({ title: tr('deal.goodTime'), detail: tr('deal.goodTime.d', { days: ctx.daysAhead }), saving: 0 });
  } else if (ctx.daysAhead < 30) {
    out.push({ title: tr('deal.late'), detail: tr('deal.late.d'), saving: 0 });
  }
  if (dest.ok.includes(ctx.month) && !dest.best.includes(ctx.month) && !PEAK_HOLIDAY_MONTHS.includes(ctx.month)) {
    out.push({ title: tr('deal.shoulder'), detail: tr('deal.shoulder.d'), saving: 0 });
  }
  if (!dest.best.includes(ctx.month) && !dest.ok.includes(ctx.month)) {
    out.push({ title: tr('deal.off'), detail: tr('deal.off.d'), saving: 0 });
  }
  if (ctx.nights >= 7) {
    out.push({
      title: tr('deal.weekly'),
      detail: tr('deal.weekly.d'),
      saving: round(stay.nightlyRate * stay.rooms),
    });
  }
  if (train && flight && transport.mode === 'flight' && train.total < flight.total) {
    out.push({
      title: tr('deal.train'),
      detail: tr('deal.train.d', { hours: train.hours }),
      saving: round(flight.total - train.total),
    });
  }
  if (ctx.travellers.some((t) => t.kind === 'child' || t.kind === 'infant')) {
    out.push({ title: tr('deal.kids'), detail: tr('deal.kids.d'), saving: 0 });
  }
  for (const hint of dest.dealHints ?? []) out.push({ title: tr('deal.tip'), detail: hint, saving: 0 });
  return out;
}

function links(origin, dest, ctx, stay) {
  const start = isoDate(ctx.trip.start);
  const end = isoDate(ctx.trip.end);
  const kids = ctx.travellers.filter((t) => t.kind !== 'adult');
  const booking = new URL('https://www.booking.com/searchresults.html');
  booking.searchParams.set('ss', `${dest.city.replace(/\s*\(.*\)/, '')}, ${dest.country}`);
  booking.searchParams.set('checkin', start);
  booking.searchParams.set('checkout', end);
  booking.searchParams.set('group_adults', String(ctx.travellers.length - kids.length));
  booking.searchParams.set('group_children', String(kids.length));
  booking.searchParams.set('no_rooms', String(stay.rooms));
  for (const k of kids) booking.searchParams.append('age', String(k.age));
  const flights = new URL('https://www.google.com/travel/flights');
  flights.searchParams.set('q', `Flights from ${origin.city} to ${dest.airport} on ${start} through ${end}`);
  const tours = new URL('https://www.getyourguide.com/s/');
  tours.searchParams.set('q', dest.city.replace(/\s*\(.*\)/, ''));
  const train = new URL('https://www.google.com/search');
  train.searchParams.set('q', `train tickets ${origin.city} to ${dest.city.replace(/\s*\(.*\)/, '')}`);
  return { flights: flights.toString(), hotels: booking.toString(), tours: tours.toString(), train: train.toString() };
}

// Where the trip starts. Either a home city from ORIGINS, or the traveller's own coordinates, in
// ---------- visas ----------
// What a passport needs for a stay of `days` in a destination country, from src/data/visa.js.
// level: 0 nothing, 1 an online travel authorisation (ETA), 2 e-visa or visa on arrival,
// 3 a visa (including a stay longer than the visa-free days), 4 no entry.
export const PASSPORTS = Object.keys(VISA);
export { VISA_DATE };
const VISA_KIND = { h: ['home', 0], f: ['free', 0], t: ['eta', 1], e: ['evisa', 2], a: ['arrival', 2], r: ['required', 3], x: ['banned', 4] };
const visaRows = new Map();
// `schengen`: the traveller holds a Schengen residence permit or visa, which covers up to 90 days in
// the Schengen area whatever the passport says.
export function visaFor(passport, country, days, schengen = false) {
  if (!VISA[passport]) return null;
  if (!visaRows.has(passport)) visaRows.set(passport, VISA[passport].split(','));
  const row = visaRows.get(passport);
  let worst = null;
  for (const iso of isoOf(country)) {
    const code = row[VISA_COLUMNS.indexOf(iso)];
    if (code === undefined) continue;
    const n = Number(code);
    const v = schengen && SCHENGEN.has(iso) && code !== 'h' && code !== 'f' ? (days > 90 ? { kind: 'short', days: 90, level: 3 } : { kind: 'schengen', level: 0 }) : Number.isInteger(n) ? (days > n ? { kind: 'short', days: n, level: 3 } : { kind: 'free', days: n, level: 0 }) : { kind: VISA_KIND[code][0], level: VISA_KIND[code][1] };
    if (!worst || v.level > worst.level) worst = v;
  }
  return worst;
}
const VISA_MAX_LEVEL = { free: 1, easy: 2, any: 3 };
const visaLabel = (v) => tr(v.kind === 'free' && v.days ? 'visa.freeDays' : `visa.${v.kind}`, { days: v.days });

// ---------- pets ----------
// How hard it is to bring a dog or cat (see src/data/pets.js). level: easy (pet passport, drive or
// train), papers (health certificate and a flight), prep (also a rabies antibody test three months
// before), strict (quarantine or months of permits) or no (not allowed).
const PET_LEVELS = ['easy', 'papers', 'prep', 'strict', 'no'];
export function petRule(pet, dest, origin) {
  if (!pet) return null;
  const isos = isoOf(dest.country);
  const home = isoOf(origin.country)[0];
  if (pet === 'dog' && isos.some((i) => NO_DOGS.has(i))) return { level: 'no' };
  if (STRICT_PLACES.has(dest.id) || isos.some((i) => STRICT.has(i))) return { level: 'strict' };
  const domestic = isos.every((i) => i === home);
  if (domestic || (PET_ZONE.has(home) && isos.every((i) => PET_ZONE.has(i)))) {
    return { level: 'easy', tapeworm: pet === 'dog' && !domestic && isos.some((i) => TAPEWORM.has(i)) };
  }
  return { level: PET_ZONE.has(home) && isos.some((i) => !EU_LISTED.has(i)) ? 'prep' : 'papers' };
}
const worstPet = (rules) => rules.reduce((a, b) => (PET_LEVELS.indexOf(b.level) > PET_LEVELS.indexOf(a.level) ? b : a));
// A pet's fare one way: trains and ferries charge a small fee, airlines a lot more on long flights.
function petFare(mode, km) {
  if (mode !== 'flight') return 12;
  return km < 1500 ? 60 : km < 4500 ? 120 : 250;
}
const PET_NIGHT = { dog: 15, cat: 10 };
const PET_PAPERS = { easy: 0, papers: 150, prep: 250 };
function petNote(pet, rule) {
  const kind = tr(`pet.${pet}`);
  return tr(`pet.note.${rule.level}`, { pet: kind }) + (rule.tapeworm ? ' ' + tr('pet.tapeworm') : '');
}

// which case flights leave from the nearest hub and the trip to it is priced in.
export function resolveOrigin(req) {
  if (req.lang) setLang(req.lang);
  const loc = req.location;
  if (loc && Number.isFinite(Number(loc.lat)) && Number.isFinite(Number(loc.lon))) {
    const here = { lat: Number(loc.lat), lon: Number(loc.lon) };
    if (Math.abs(here.lat) > 90 || Math.abs(here.lon) > 180) throw new InputError('err.location');
    let hub = ORIGINS[0];
    let best = Infinity;
    for (const o of ORIGINS) {
      const d = distanceKm(here, o);
      if (d < best) [hub, best] = [o, d];
    }
    // Rail to Europe only makes sense if the traveller is near a rail-connected hub.
    return { ...hub, id: 'HERE', here, toHubKm: best, europe: hub.europe && best < 400, label: best <= 40 ? nameOf(hub.city) : tr('origin.near', { city: nameOf(hub.city) }) };
  }
  const origin = ORIGINS.find((o) => o.id === req.origin);
  if (!origin) throw new InputError('err.origin');
  return { ...origin, label: origin.city };
}

function validate(req) {
  const origin = resolveOrigin(req);
  const adults = Number(req.adults);
  if (!Number.isInteger(adults) || adults < 1 || adults > 9) throw new InputError('err.adults');
  const childAges = (req.childAges ?? []).map(Number);
  if (childAges.length > 8 || childAges.some((a) => !Number.isInteger(a) || a < 0 || a > 17)) {
    throw new InputError('err.children');
  }
  const style = STYLES[req.style] ? req.style : 'comfort';
  const transport = ['any', 'flight', 'train'].includes(req.transport) ? req.transport : 'any';
  const maxBudget = req.maxBudgetPerPerson ? Number(req.maxBudgetPerPerson) : null;
  return {
    origin,
    adults,
    childAges,
    style,
    transport,
    maxBudget: maxBudget && maxBudget > 0 ? maxBudget : null,
    interests: Array.isArray(req.interests) ? req.interests : [],
    landscapes: Array.isArray(req.landscapes) ? req.landscapes : [],
    visited: (Array.isArray(req.visited) ? req.visited : []).map((v) => String(v)).filter((v) => v.trim()),
    visitedMode: req.visitedMode === 'similar' ? 'similar' : 'different',
    limit: Math.min(100, Math.max(1, Math.round(Number(req.limit) || MAX_RESULTS))),
    // How many places to visit: 1–4, or 'any' for the best mix for the trip length.
    stops: [1, 2, 3, 4].includes(Number(req.stops)) ? Number(req.stops) : 'any',
    regions: Array.isArray(req.regions) ? req.regions.filter((r) => REGIONS.some((x) => x.id === r)) : [],
    pet: ['dog', 'cat'].includes(req.pet) ? req.pet : null,
    // Passport (ISO code) and which entry rules are fine: 'free' (no visa), 'easy' (also e-visa or
    // visa on arrival) or 'any' (show everything, a visa needed is only marked).
    passport: VISA[req.passport] ? req.passport : null,
    visa: VISA_MAX_LEVEL[req.visa] ? req.visa : 'easy',
    schengen: Boolean(req.schengen),
  };
}

// `texts` (optional) carries destination texts in another language: { places, names }, as in
// src/data/de-places.js. Without it everything is in English.
export function search(req, today = new Date(), texts = null) {
  setLang(req.lang);
  TEXTS = LANG === 'en' ? null : texts;
  const input = validate(req);
  const trip = resolveTrip(req.dates, today);
  if (input.stops !== 'any' && trip.days < input.stops * MIN_DAYS_PER_STOP) {
    throw new InputError('err.stops', { n: input.stops, days: input.stops * MIN_DAYS_PER_STOP });
  }
  const travellers = expandTravellers(input.adults, input.childAges);
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const daysAhead = Math.round((trip.start.getTime() - todayUtc) / DAY_MS);

  // Landscapes of the places already seen, to steer towards something similar or different.
  const seen = DESTINATIONS.map(localize).filter((d) => input.visited.some((v) => visitedCity(v, d) || visitedCountry(v, d) || visitedCountry(v, { country: DESTINATIONS.find((x) => x.id === d.id).country })));
  const seenLandscapes = new Set(seen.flatMap((d) => d.landscapes));
  const env = { input, trip, travellers, daysAhead, seen, seenLandscapes };

  const singles = [];
  let skippedVisited = 0;
  let skippedPet = 0;
  let skippedVisa = 0;
  for (const raw of DESTINATIONS) {
    const km = distanceKm(input.origin.here ?? input.origin, raw);
    if (km < 150) continue; // that is home, not a holiday
    if (input.regions.length && !input.regions.includes(raw.region)) continue;
    const dest = localize(raw);
    // Never suggest a city or a country the traveller has already been to (named in any language).
    if (input.visited.some((v) => visitedCity(v, raw) || visitedCountry(v, raw) || visitedCity(v, dest) || visitedCountry(v, dest))) {
      skippedVisited++;
      continue;
    }
    const pet = petRule(input.pet, raw, input.origin);
    if (pet && (pet.level === 'strict' || pet.level === 'no')) {
      skippedPet++;
      continue;
    }
    // Visa: a place that needs too much for this passport is left out. One whose visa-free days are
    // shorter than the whole trip can still be a stop on a multi-stop trip.
    const visa = input.passport ? visaFor(input.passport, raw.country, trip.days, input.schengen) : null;
    const shortStay = visa?.kind === 'short' && visaFor(input.passport, raw.country, MIN_DAYS_PER_STOP, input.schengen).level <= VISA_MAX_LEVEL[input.visa];
    if (visa && visa.level > VISA_MAX_LEVEL[input.visa] && !shortStay) {
      skippedVisa++;
      continue;
    }
    singles.push({ raw, dest, km, solo: !shortStay || visa.level <= VISA_MAX_LEVEL[input.visa], ...evaluate(raw, dest, km, env, trip.days, trip.nights, true) });
  }

  const n = input.stops;
  const sizes = n === 'any' ? [trip.days >= MULTI_STOP_MIN_DAYS ? 2 : 0, trip.days >= THREE_STOP_MIN_DAYS ? 3 : 0].filter(Boolean) : n > 1 ? [n] : [];
  const results = [...(n === 'any' || n === 1 ? singles.filter((x) => x.solo).map((x) => x.result) : []), ...multiStopTrips(singles, env, sizes)];
  results.sort((a, b) => b.score - a.score || a.total - b.total);
  return {
    trip: {
      start: isoDate(trip.start),
      end: isoDate(trip.end),
      nights: trip.nights,
      days: trip.days,
      month: trip.month,
      flexible: trip.flexible,
      origin: input.origin.label,
      departureHub: nameOf(input.origin.city),
      toHubKm: input.origin.toHubKm ? round(input.origin.toHubKm) : 0,
      // Where the trip starts (the traveller's rounded location, or the home city), for the map.
      home: { lat: (input.origin.here ?? input.origin).lat, lon: (input.origin.here ?? input.origin).lon },
      adults: input.adults,
      children: input.childAges.length,
      style: input.style,
      pet: input.pet,
      passport: input.passport,
      visa: input.passport ? input.visa : null,
    },
    skippedVisited,
    skippedPet,
    skippedVisa,
    visaDate: input.passport ? VISA_DATE : null,
    matched: results.length,
    results: results.slice(0, input.limit),
  };
}

// Cost and score of spending stopDays (stopNights) at one destination. A single-destination trip
// is one call for the whole trip; a multi-stop trip calls it once per stop, with scoreBudget false
// because the budget only means something for the whole trip.
function evaluate(raw, dest, km, env, stopDays, stopNights, scoreBudget) {
  const { input, trip, travellers, daysAhead, seen, seenLandscapes } = env;
    const month = trip.month;
    const ctx = {
      ...input,
      trip,
      month,
      nights: stopNights,
      days: stopDays,
      travellers,
      daysAhead,
      demand: seasonDemand(dest, month),
      leadTime: leadTimeFactor(daysAhead),
      weekendFactor: [0, 5, 6].includes(trip.start.getUTCDay()) ? 1.06 : 1,
    };

    const options = transportOptions(input.origin, dest, ctx);
    const petRuleHere = petRule(input.pet, raw, input.origin);
    if (input.pet) for (const o of options) o.petFee = 2 * petFare(o.mode, km);
    const transport = chooseTransport(options, input.transport);
    const stay = accommodation(dest, ctx);
    const style = STYLES[input.style];
    const food = perDay(dest.costs.food * style.food, 'food', ctx);
    const local = perDay(dest.costs.transport, 'transport', ctx);
    const extras = perDay(style.extras, 'extras', ctx);
    const tours = excursions(dest, ctx);
    const tourPerTraveller = travellers.map((t) =>
      tours.filter((x) => x.suggested).reduce((s, x) => s + x.pricePerAdult * TRAVELLER_FACTORS[t.kind].excursion, 0),
    );

    const perTraveller = travellers.map((t, i) => {
      const parts = {
        transport: transport.perTraveller[i],
        stay: stay.perTraveller[i],
        food: food[i],
        localTransport: local[i],
        excursions: tourPerTraveller[i],
        extras: extras[i],
      };
      const total = Object.values(parts).reduce((a, b) => a + b, 0);
      return { label: t.label, kind: t.kind, age: t.age, total: round(total), parts: mapValues(parts, round) };
    });
    const sum = (key) => round(perTraveller.reduce((s, p) => s + p.parts[key], 0));
    const breakdown = {
      transport: sum('transport'),
      stay: sum('stay'),
      food: sum('food'),
      localTransport: sum('localTransport'),
      excursions: sum('excursions'),
      extras: sum('extras'),
    };
    // A pet's own costs (fares, pet fees at the hotel, vet papers) count for the whole group.
    const pet = input.pet ? { stay: PET_NIGHT[input.pet] * stopNights, travel: transport.petFee, papers: PET_PAPERS[petRuleHere.level] } : null;
    if (pet) breakdown.pet = round(pet.stay + pet.travel + pet.papers);
    const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
    const perPerson = round(total / travellers.length);
    const adultCost = perTraveller.find((p) => p.kind === 'adult').total;

    // Scoring: 0..100, plus reasons that explain it.
    const reasons = [];
    let score = 0;
    const landscapeHits = dest.landscapes.filter((l) => input.landscapes.includes(l));
    if (input.landscapes.length === 0) score += 20;
    else if (landscapeHits.length) {
      score += 30;
      reasons.push(tr('why.matches', { what: landscapeHits.map((l) => tr(`land.${l}`)).join(', ') }));
    }
    if (input.interests.length) {
      const avg = input.interests.reduce((s, i) => s + (dest.interests[i] ?? 0), 0) / (3 * input.interests.length);
      score += 30 * avg;
      const strong = input.interests.filter((i) => (dest.interests[i] ?? 0) >= 3);
      if (strong.length) reasons.push(tr('why.strong', { what: strong.map((s) => tr(`iw.${s}`)).join(', ') }));
    } else score += 15;
    let season;
    if (dest.best.includes(month)) {
      season = 'best';
      score += 25;
      reasons.push(tr('why.bestMonth', { month: monthName(LANG, month) }));
    } else if (dest.ok.includes(month)) {
      season = 'ok';
      score += 15;
    } else {
      season = 'off';
      score += 3;
    }
    const festivals = dest.festivals.filter((f) => f.months.includes(month));
    if (festivals.length) {
      score += 5;
      reasons.push(tr('why.festival', { name: festivals[0].name }));
    }
    // Real weather for that month: rain and temperature move the score.
    const weather = typicalWeather(dest, month);
    const wx = weatherFit(weather, dest, input.landscapes, season);
    score += wx.delta;
    if (wx.reason) reasons.push(wx.reason);

    // A long-haul flight eats too much of a short trip.
    const oneWayHours = options.find((o) => o.mode === 'flight').hours;
    if (petRuleHere) {
      if (petRuleHere.level === 'easy') score += 4;
      else score -= petRuleHere.level === 'prep' ? 10 : 4;
      // Flying with a pet means crates, fees and stress; hours in the hold are hard on it.
      if (transport.mode === 'flight') score -= km > 4000 ? 15 : 10;
    }
    const visa = input.passport ? visaFor(input.passport, raw.country, stopDays, input.schengen) : null;
    if (visa) score -= [0, 0, 2, 8, 8][visa.level];
    if (oneWayHours > 7 && trip.days < 7) score -= 15;
    else if (oneWayHours > 10 && trip.days < 10) score -= 8;
    // Few people want to spend two weeks or more in one place: multi-stop trips get the edge.
    // (Not when the traveller asked for one place: then a long stay is the point.)
    if (scoreBudget && input.stops === 'any' && trip.days >= 21) score -= 12;
    else if (scoreBudget && input.stops === 'any' && trip.days >= 14) score -= 8;
    let overBudget = false;
    if (!scoreBudget) score += 5;
    else if (input.maxBudget) {
      if (perPerson <= input.maxBudget) {
        score += 10;
        reasons.push(tr('why.budget'));
      } else {
        overBudget = true;
        score -= Math.min(30, ((perPerson - input.maxBudget) / input.maxBudget) * 40);
      }
    } else score += 5;
    if (seen.length) {
      const shares = dest.landscapes.some((l) => seenLandscapes.has(l));
      if (input.visitedMode === 'similar' && shares) {
        score += 8;
        reasons.push(tr('why.similar', { places: seen.map((s) => s.city).slice(0, 2).join(', ') }));
      }
      if (input.visitedMode === 'different') {
        if (!shares) {
          score += 8;
          reasons.push(tr('why.different'));
        }
      }
    }

    return {
      result: {
        id: dest.id,
        city: dest.city,
        country: dest.country,
        summary: dest.summary,
        landscapes: dest.landscapes,
        region: dest.region,
        lat: dest.lat,
        lon: dest.lon,
        score: Math.max(0, Math.min(100, round(score))),
        reasons,
        season,
        bestMonths: dest.best,
        festivals,
        weather,
        distanceKm: round(km),
        transport: { chosen: transport.mode, options: options.map(({ perTraveller: _p, ...o }) => ({ ...o, total: round(o.total) })) },
        stay: { rooms: stay.rooms, nightlyRate: stay.nightlyRate, nights: stopNights, kind: tr(`stay.${input.style}`) },
        excursions: tours,
        breakdown,
        perTraveller,
        total,
        perPerson,
        perAdult: adultCost,
        overBudget,
        deals: deals(dest, ctx, transport, stay, options),
        links: links(input.origin, raw, ctx, stay),
        pet: petRuleHere ? { level: petRuleHere.level, note: petNote(input.pet, petRuleHere) } : null,
        visa: visa ? { level: visa.level, label: visaLabel(visa) } : null,
      },
      pet,
      petRule: petRuleHere,
      visa,
      options,
      transport,
      stay,
      rawScore: score,
    };
}

// Typical weather at a destination in a month, from src/data/climate.js (two years of daily data).
export function typicalWeather(dest, month) {
  const m = CLIMATE[dest.id]?.[month - 1];
  return m ? { high: m[0], low: m[1], rainChance: m[2], rainMm: m[3] } : null;
}

// How much the weather helps or hurts this trip, in score points (roughly -35..+8).
// Beach and island trips want warmth; any trip suffers from frequent rain or extreme heat.
// Cold is fine for a winter-sports place in its best months (the season data says so).
export function weatherFit(w, dest, wantedLandscapes, season) {
  if (!w) return { delta: 0 };
  let delta = 0;
  const beachTrip = wantedLandscapes.some((l) => l === 'beach' || l === 'island') || (wantedLandscapes.length === 0 && dest.landscapes.includes('beach'));
  if (w.rainChance > 25) delta -= Math.min(20, (w.rainChance - 25) * 0.45);
  else if (w.rainChance <= 10) delta += 4;
  if (beachTrip) {
    if (w.high < 24) delta -= Math.min(20, (24 - w.high) * 2.5);
    else if (w.high >= 26 && w.high <= 33) delta += 4;
  } else if (w.high >= 14 && w.high <= 28) delta += 3;
  else if (w.high < 5 && season !== 'best') delta -= Math.min(12, (5 - w.high) * 1.5);
  if (w.high > 35) delta -= Math.min(15, (w.high - 35) * 3);

  let reason;
  if (w.rainChance <= 15 && w.high >= 22 && w.high <= 33) reason = tr('why.sunny', { t: w.high });
  else if (w.rainChance <= 15 && w.high >= 12 && w.high < 22 && !beachTrip) reason = tr('why.mild', { t: w.high });
  return { delta, reason };
}

function mapValues(obj, fn) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v)]));
}

// A destination with its texts in the current language (same shape as the catalogue entry).
function localize(dest) {
  const x = TEXTS?.places?.[dest.id];
  if (!x) return dest;
  return {
    ...dest,
    city: x.city,
    country: countryOf(dest.country),
    summary: x.summary,
    festivals: dest.festivals.map((f, i) => ({ ...f, name: x.festivals[i]?.[0] ?? f.name, note: x.festivals[i]?.[1] ?? f.note })),
    excursions: dest.excursions.map((e, i) => ({ ...e, name: x.excursions[i] ?? e.name })),
    dealHints: x.tips.length ? x.tips : dest.dealHints,
  };
}

// ---------- multi-stop trips ----------
// From 10 days, also suggest 2 stops, from 15 days 3 stops: neighbouring destinations that both
// match, joined by a train, bus, ferry or short flight. Fly into the first stop, home from the last.
const MULTI_STOP_MIN_DAYS = 10;
const THREE_STOP_MIN_DAYS = 15;
const MAX_HOP_KM = 900;
const MAX_MULTI_STOP_RESULTS = 25;
const MIN_DAYS_PER_STOP = 4;

function multiStopTrips(singles, env, sizes) {
  if (!sizes.length) return [];
  // Only places that are good on their own make a good stop.
  const pool = [...singles].sort((a, b) => b.rawScore - a.rawScore).slice(0, 60);
  const near = (a, b) => a.raw.id !== b.raw.id && distanceKm(a.raw, b.raw) <= MAX_HOP_KM;
  const routes = new Map();
  const add = (stops) => {
    const key = stops.map((s) => s.raw.id).sort().join('+');
    if (!routes.has(key)) routes.set(key, stops);
  };
  // Grow chains stop by stop: each next stop is near the last one and not too far from the first,
  // trying the few best-scoring neighbours at each step.
  const grow = (chain, size) => {
    if (chain.length === size) return add(chain);
    const next = pool
      .filter((x) => !chain.includes(x) && near(chain.at(-1), x) && distanceKm(chain[0].raw, x.raw) <= MAX_HOP_KM * 1.6)
      .slice(0, chain.length === 1 ? 4 : 3);
    for (const x of next) grow([...chain, x], size);
  };
  for (const size of sizes) for (const a of pool.slice(0, 30)) grow([a], size);
  const { passport, visa } = env.input;
  const out = [...routes.values()]
    .map((stops) => buildMultiStop(order(stops, env.input.origin), env))
    .filter((r) => !passport || r.visa.level <= VISA_MAX_LEVEL[visa]);
  out.sort((a, b) => b.score - a.score);
  // Many routes share a favourite stop: let each place appear in at most two of them, for variety.
  const uses = new Map();
  const varied = [];
  for (const r of out) {
    if (r.stops.some((s) => (uses.get(s.id) ?? 0) >= 2)) continue;
    r.stops.forEach((s) => uses.set(s.id, (uses.get(s.id) ?? 0) + 1));
    varied.push(r);
  }
  return varied.slice(0, MAX_MULTI_STOP_RESULTS);
}

// Visit order: start with the stop nearest home, then always the nearest next stop.
function order(stops, origin) {
  const from = origin.here ?? origin;
  const rest = [...stops].sort((a, b) => distanceKm(from, a.raw) - distanceKm(from, b.raw));
  const route = [rest.shift()];
  while (rest.length) {
    rest.sort((a, b) => distanceKm(route.at(-1).raw, a.raw) - distanceKm(route.at(-1).raw, b.raw));
    route.push(rest.shift());
  }
  return route;
}

// Days per stop: as even as possible, the extra days to the first stops. Every stop but the last
// gets as many nights as days (you move on the next morning); the last one has one night fewer.
function splitDays(days, n) {
  const base = Math.floor(days / n);
  return Array.from({ length: n }, (_, i) => {
    const d = base + (i < days % n ? 1 : 0);
    return { days: d, nights: i === n - 1 ? d - 1 : d };
  });
}

// Getting from one stop to the next, priced per traveller (one way).
function hop(a, b, env) {
  const km = distanceKm(a, b);
  const style = STYLES[env.input.style];
  const overWater = a.island || b.island || a.country !== b.country && (a.region !== 'europe' || b.region !== 'europe');
  const ground = km <= 600 && !(a.island && b.island && a.country !== b.country);
  if (ground && !(overWater && km > 250)) {
    const fare = (8 + 0.1 * km) * (env.input.style === 'luxury' ? 1.6 : 1);
    return {
      mode: a.island || b.island ? 'ferry' : 'ground',
      km: round(km),
      hours: Math.round((km / 70 + 0.5) * 10) / 10,
      perTraveller: env.travellers.map((t) => fare * TRAVELLER_FACTORS[t.kind].train),
    };
  }
  const fare = (baseFlightFare(km) / 2) * style.flight + 20;
  return {
    mode: 'flight',
    km: round(km),
    hours: Math.round((flightHours(km) + 1.5) * 10) / 10,
    perTraveller: env.travellers.map((t) => fare * TRAVELLER_FACTORS[t.kind].flight),
  };
}

function buildMultiStop(route, env) {
  const { input, trip, travellers } = env;
  const parts = splitDays(trip.days, route.length);
  const stops = route.map((s, i) => ({ ...s, ...parts[i], ev: evaluate(s.raw, s.dest, s.km, env, parts[i].days, parts[i].nights, false) }));
  const first = stops[0].ev;
  const last = stops.at(-1).ev;
  const hops = stops.slice(1).map((s, i) => ({ from: stops[i].dest.city, to: s.dest.city, ...hop(stops[i].raw, s.raw, env) }));

  // In to the first stop and home from the last: half of each return fare, by the mode chosen there.
  const perTraveller = travellers.map((t, i) => {
    const sumOf = (key) => stops.reduce((sum, s) => sum + s.ev.result.perTraveller[i].parts[key], 0);
    const p = {
      transport: first.transport.perTraveller[i] / 2 + last.transport.perTraveller[i] / 2 + hops.reduce((sum, h) => sum + h.perTraveller[i], 0),
      stay: sumOf('stay'),
      food: sumOf('food'),
      localTransport: sumOf('localTransport'),
      excursions: sumOf('excursions'),
      extras: sumOf('extras'),
    };
    const total = Object.values(p).reduce((a, b) => a + b, 0);
    return { label: t.label, kind: t.kind, age: t.age, total: round(total), parts: mapValues(p, round) };
  });
  const sum = (key) => round(perTraveller.reduce((s, p) => s + p.parts[key], 0));
  const breakdown = { transport: sum('transport'), stay: sum('stay'), food: sum('food'), localTransport: sum('localTransport'), excursions: sum('excursions'), extras: sum('extras') };
  let petResult = null;
  if (input.pet) {
    const rule = worstPet(stops.map((s) => s.ev.petRule));
    rule.tapeworm = stops.some((s) => s.ev.petRule.tapeworm);
    breakdown.pet = round(
      stops.reduce((x, s) => x + s.ev.pet.stay, 0) +
        first.pet.travel / 2 +
        last.pet.travel / 2 +
        hops.reduce((x, h) => x + petFare(h.mode, h.km), 0) +
        Math.max(...stops.map((s) => s.ev.pet.papers)),
    );
    petResult = { level: rule.level, note: petNote(input.pet, rule) };
  }
  // Visa: each country with its own rule, for the days spent there.
  let visa = null;
  if (input.passport) {
    const byCountry = new Map();
    for (const s of stops) byCountry.set(s.raw.country, (byCountry.get(s.raw.country) ?? 0) + s.days);
    const each = [...byCountry].map(([c, days]) => ({ country: nameOf(c), v: visaFor(input.passport, c, days, input.schengen) }));
    const level = Math.max(...each.map((x) => x.v.level));
    const labels = [...new Set(each.map((x) => visaLabel(x.v)))];
    visa = { level, label: labels.length === 1 ? labels[0] : each.map((x) => `${x.country}: ${visaLabel(x.v)}`).join(' · ') };
  }
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const perPerson = round(total / travellers.length);

  // Score: the stops' average, a bonus for more than one country, and the budget for the whole trip.
  const countries = [...new Set(stops.map((s) => s.raw.country))];
  const reasons = [tr('why.route', { n: stops.length })];
  let score = stops.reduce((s, x) => s + x.ev.rawScore, 0) / stops.length - 5; // the stop score includes +5 for "no budget"
  if (countries.length > 1) {
    score += 6;
    reasons.push(tr('why.countries', { n: countries.length }));
  }
  if (trip.days >= 14) score += 4;
  if (visa && visa.level > Math.max(...stops.map((s) => s.ev.visa.level))) score -= 8;
  const longestHop = Math.max(...hops.map((h) => h.hours));
  if (longestHop > 5) score -= 4;
  if (input.pet) score -= 3 * hops.filter((h) => h.mode === 'flight').length;
  let overBudget = false;
  if (input.maxBudget) {
    if (perPerson <= input.maxBudget) {
      score += 10;
      reasons.push(tr('why.budget'));
    } else {
      overBudget = true;
      score -= Math.min(30, ((perPerson - input.maxBudget) / input.maxBudget) * 40);
    }
  } else score += 5;
  for (const r of new Set(stops.flatMap((s) => s.ev.result.reasons))) if (!reasons.includes(r) && reasons.length < 5) reasons.push(r);

  const seasons = stops.map((s) => s.ev.result.season);
  const season = seasons.includes('off') ? 'off' : seasons.every((x) => x === 'best') ? 'best' : 'ok';
  const firstOpt = first.result.transport.options.find((o) => o.mode === first.result.transport.chosen);
  const inOut = travellers.reduce((s, _t, i) => s + first.transport.perTraveller[i] / 2 + last.transport.perTraveller[i] / 2, 0);
  const lastCity = stops.at(-1).dest.city;
  const bestMonths = stops[0].raw.best.filter((m) => stops.every((s) => s.raw.best.includes(m) || s.raw.ok.includes(m)));
  const seenDeals = new Set();
  const dealList = stops.flatMap((s) => s.ev.result.deals).filter((d) => d.title === tr('deal.tip') || (!seenDeals.has(d.title) && seenDeals.add(d.title)));
  const flights = new URL('https://www.google.com/travel/flights');
  flights.searchParams.set('q', `Multi-city flights from ${input.origin.city} to ${stops[0].raw.airport} on ${isoDate(trip.start)}, ${stops.at(-1).raw.airport} to ${input.origin.city} on ${isoDate(trip.end)}`);

  return {
    id: `multi-${stops.map((s) => s.raw.id).join('-')}`,
    multi: true,
    stops: stops.map((s) => ({
      id: s.raw.id,
      lat: s.raw.lat,
      lon: s.raw.lon,
      city: s.dest.city,
      country: s.dest.country,
      days: s.days,
      nights: s.nights,
      summary: s.dest.summary,
      landscapes: s.raw.landscapes,
      season: s.ev.result.season,
      weather: s.ev.result.weather,
      links: s.ev.result.links,
    })),
    hops: hops.map(({ perTraveller: pt, ...h }) => ({ ...h, total: round(pt.reduce((a, b) => a + b, 0)) })),
    city: stops.map((s) => s.dest.city).join(' → '),
    country: [...new Set(stops.map((s) => s.dest.country))].join(' · '),
    summary: stops.map((s) => `${s.dest.city}: ${s.dest.summary}`).join(' '),
    landscapes: [...new Set(stops.flatMap((s) => s.raw.landscapes))],
    region: stops[0].raw.region,
    lat: stops[0].raw.lat,
    lon: stops[0].raw.lon,
    score: Math.max(0, Math.min(100, round(score))),
    reasons,
    season,
    bestMonths: bestMonths.length ? bestMonths : stops[0].raw.best,
    festivals: stops.flatMap((s) => s.ev.result.festivals.map((f) => ({ ...f, name: `${f.name} (${s.dest.city})` }))),
    weather: stops[0].ev.result.weather,
    distanceKm: stops[0].ev.result.distanceKm,
    transport: {
      chosen: firstOpt.mode,
      options: [{ mode: firstOpt.mode, hours: firstOpt.hours, adultFare: firstOpt.adultFare, total: round(inOut), note: tr('multi.inOut', { first: stops[0].dest.city, last: lastCity }) }],
    },
    stay: {
      rooms: first.stay.rooms,
      nightlyRate: round(stops.reduce((s, x) => s + x.ev.stay.nightlyRate * x.nights, 0) / Math.max(1, trip.nights)),
      nights: trip.nights,
      kind: tr(`stay.${input.style}`),
    },
    excursions: stops.flatMap((s) => s.ev.result.excursions.map((x) => ({ ...x, name: `${s.dest.city}: ${x.name}` }))),
    breakdown,
    perTraveller,
    total,
    perPerson,
    perAdult: perTraveller.find((p) => p.kind === 'adult').total,
    overBudget,
    deals: dealList,
    links: { ...stops[0].ev.result.links, flights: flights.toString() },
    pet: petResult,
    visa,
  };
}
