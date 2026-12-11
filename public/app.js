// HolidayScanner front end. The planning engine runs right here in the browser, so the same files
// work from the local dev server, from GitHub Pages and offline as an installed app.
import { search, resolveOrigin, STYLES } from './src/engine.js';
import { DESTINATIONS, INTERESTS, LANDSCAPES, REGIONS } from './src/data/destinations.js';
import { ORIGINS, originForTimeZone } from './src/data/origins.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const PARTS = [
  { key: 'transport', label: 'Getting there', color: 'var(--c1)' },
  { key: 'stay', label: 'Stay', color: 'var(--c2)' },
  { key: 'food', label: 'Food', color: 'var(--c3)' },
  { key: 'localTransport', label: 'Local transport', color: 'var(--c6)' },
  { key: 'excursions', label: 'Tours & excursions', color: 'var(--c4)' },
  { key: 'extras', label: 'Shopping & extras', color: 'var(--c5)' },
];
const ICONS = {
  beach: '🏖️', mountains: '🏔️', city: '🏙️', island: '🏝️', lake: '🛶', countryside: '🌾', desert: '🏜️',
  museums: '🏛️', nightlife: '🌃', monuments: '🏰', famous: '⭐', hiddenGems: '💎', food: '🍜', shopping: '🛍️', relaxing: '🧘', adventure: '🧗',
  europe: '🌍', africa: '🦁', asia: '🌏', middleEast: '🕌', northAmerica: '🌎', southAmerica: '🦙', oceania: '🦘',
  budget: '🎒', comfort: '🧳', luxury: '💎',
  sightseeing: '📸', culture: '🎭',
};
const STORAGE_KEY = 'holidayscanner.form.v2';
const THEME_KEY = 'holidayscanner.theme';
const PAGE = 10;
const EXCURSION_SHARE = { adult: 1, teen: 1, child: 0.5, infant: 0 };

// Used until live rates load, and offline. Roughly the ECB rates of December 2026.
const FALLBACK_RATES = { EUR: 1, USD: 1.09, INR: 100, date: null, live: false };
const state = { currency: 'EUR', rates: { ...FALLBACK_RATES }, adults: 2, childAges: [], visited: [], location: null, data: null, shown: PAGE, sort: 'match', withinBudget: false };
// ---------- currency ----------
// The engine prices everything in EUR; the page converts for display. Rates come from the
// European Central Bank (via frankfurter.dev), cached for a day; built-in rates cover offline use.
const CURRENCIES = {
  EUR: { locale: 'en-IE', symbol: '€', step: 50, roundTo: 1 },
  USD: { locale: 'en-US', symbol: '$', step: 50, roundTo: 1 },
  INR: { locale: 'en-IN', symbol: '₹', step: 5000, roundTo: 10 },
};
const CURRENCY_KEY = 'holidayscanner.currency';
const RATES_KEY = 'holidayscanner.rates';
const RATES_URL = 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,INR';
const formatters = {};

function money(eurAmount) {
  const c = state.currency;
  const { locale, roundTo } = CURRENCIES[c];
  formatters[c] ??= new Intl.NumberFormat(locale, { style: 'currency', currency: c, maximumFractionDigits: 0 });
  const value = Math.round((eurAmount * state.rates[c]) / roundTo) * roundTo;
  return formatters[c].format(value);
}
const toEur = (amount) => amount / state.rates[state.currency];
const fromEur = (amount) => Math.round((amount * state.rates[state.currency]) / CURRENCIES[state.currency].roundTo) * CURRENCIES[state.currency].roundTo;

function defaultCurrency() {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    /* ignore */
  }
  if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'INR';
  if (tz.startsWith('America/') || tz.startsWith('Pacific/Honolulu')) return 'USD';
  return 'EUR';
}

function initCurrency() {
  const saved = store(CURRENCY_KEY);
  state.currency = CURRENCIES[saved] ? saved : defaultCurrency();
  try {
    const cached = JSON.parse(store(RATES_KEY) || 'null');
    if (cached?.USD && cached?.INR) state.rates = { ...cached, live: false };
  } catch {
    /* ignore */
  }
  $('#currencySel').value = state.currency;
  syncCurrencyUi();
  $('#currencySel').addEventListener('change', () => {
    // Keep the budget the person typed meaning the same amount of money.
    const typed = Number($('#maxBudget').value);
    const inEur = typed ? toEur(typed) : null;
    state.currency = $('#currencySel').value;
    store(CURRENCY_KEY, state.currency);
    if (inEur) $('#maxBudget').value = fromEur(inEur);
    syncCurrencyUi();
    if (state.data) renderResults();
  });
  refreshRates();
}

async function refreshRates() {
  const fresh = state.rates.fetchedAt && Date.now() - state.rates.fetchedAt < 12 * 60 * 60 * 1000;
  if (fresh) return;
  try {
    const res = await fetch(RATES_URL, { cache: 'no-store' });
    if (!res.ok) return;
    const body = await res.json();
    if (!(body.rates?.USD > 0 && body.rates?.INR > 0)) return;
    state.rates = { EUR: 1, USD: body.rates.USD, INR: body.rates.INR, date: body.date, fetchedAt: Date.now(), live: true };
    store(RATES_KEY, JSON.stringify(state.rates));
    syncCurrencyUi();
    if (state.data) renderResults();
  } catch {
    /* offline: keep cached or built-in rates */
  }
}

function rateNote() {
  if (state.currency === 'EUR') return 'Prices in EUR.';
  const r = state.rates[state.currency];
  const shown = state.currency === 'INR' ? r.toFixed(1) : r.toFixed(3);
  return `Converted from EUR at 1 € = ${CURRENCIES[state.currency].symbol}${shown}${state.rates.date ? ` (ECB rate, ${state.rates.date})` : ' (approximate rate)'}.`;
}

function syncCurrencyUi() {
  const c = CURRENCIES[state.currency];
  $('#budgetSymbol').textContent = c.symbol;
  $('#budgetCurrency').textContent = state.currency;
  $('#maxBudget').step = String(c.step);
  $('#maxBudget').placeholder = String(fromEur(1500));
}
const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode): fine */
  }
  return null;
}

// ---------- setup ----------

function init() {
  initTheme();
  initCurrency();
  const countries = new Set(DESTINATIONS.flatMap((d) => d.country.split(' / ')));
  $('#heroStats').innerHTML = [`🗺️ ${DESTINATIONS.length} destinations`, `🌐 ${countries.size} countries`, '👨‍👩‍👧 Priced for kids too', '🎉 Festivals & deals']
    .map((s) => `<li>${s}</li>`)
    .join('');

  $('#origin').innerHTML = [...ORIGINS]
    .sort((a, b) => a.country.localeCompare(b.country) || a.city.localeCompare(b.city))
    .map((o) => `<option value="${o.id}">${esc(o.city)}, ${esc(o.country)}</option>`)
    .join('');
  guessOriginFromTimeZone();
  $('#months').innerHTML = MONTHS.map((m, i) => `<label><input type="radio" name="month" value="${i + 1}" /> ${m.slice(0, 3)}</label>`).join('');
  $('#knownPlaces').innerHTML = [...new Set(DESTINATIONS.flatMap((d) => [d.city, ...d.country.split(' / ')]))]
    .sort()
    .map((p) => `<option value="${esc(p)}"></option>`)
    .join('');
  $('#regions').innerHTML = REGIONS.map((l) => chip('region', l.id, l.label)).join('');
  $('#landscapes').innerHTML = LANDSCAPES.map((l) => chip('landscape', l.id, l.label)).join('');
  $('#interests').innerHTML = INTERESTS.map((l) => chip('interest', l.id, l.label)).join('');
  $('#styles').innerHTML = Object.entries(STYLES)
    .map(
      ([id, s]) => `<label><input type="radio" name="style" value="${id}" ${id === 'comfort' ? 'checked' : ''}/>
        <span class="ico">${ICONS[id]}</span><span><b>${esc(s.label)}</b><br><small>${esc(s.stay)}</small></span></label>`,
    )
    .join('');

  const today = new Date().toISOString().slice(0, 10);
  $('#start').min = today;
  $('#start').value = addDays(today, 60);
  $('#end').value = addDays(today, 67);
  $('#end').min = addDays(today, 1);
  const inTwoMonths = new Date();
  inTwoMonths.setMonth(inTwoMonths.getMonth() + 2);
  $(`input[name=month][value="${inTwoMonths.getMonth() + 1}"]`).checked = true;

  restore();
  bind();
  renderChildren();
  renderVisited();
  syncDates();
  initInstall();
}

function chip(name, value, label) {
  return `<label><input type="checkbox" name="${name}" value="${value}" /><span aria-hidden="true">${ICONS[value] ?? ''}</span> ${esc(label)}</label>`;
}

function bind() {
  $$('input[name=dateMode], input[name=month]').forEach((r) => r.addEventListener('change', syncDates));
  ['#end', '#days'].forEach((s) => $(s).addEventListener('input', syncDates));
  $('#start').addEventListener('change', () => {
    if ($('#end').value <= $('#start').value) $('#end').value = addDays($('#start').value, 7);
    $('#end').min = addDays($('#start').value, 1);
    syncDates();
  });
  $('#origin').addEventListener('change', () => {
    if ($('#origin').value !== 'HERE') $('#originHint').textContent = 'Flights and trains are priced from here.';
    else showLocationHint();
    updateSummary();
  });
  $('#locateBtn').addEventListener('click', locate);

  $$('[data-step]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.delta);
      if (btn.dataset.step === 'adults') state.adults = Math.min(9, Math.max(1, state.adults + delta));
      else if (delta > 0 && state.childAges.length < 8) state.childAges.push(8);
      else if (delta < 0) state.childAges.pop();
      renderChildren();
    }),
  );

  const vi = $('#visitedInput');
  vi.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addVisited(vi.value);
    } else if (e.key === 'Backspace' && !vi.value && state.visited.length) {
      state.visited.pop();
      renderVisited();
    }
  });
  vi.addEventListener('change', () => {
    if ($$('#knownPlaces option').some((o) => o.value === vi.value)) addVisited(vi.value);
  });
  vi.addEventListener('blur', () => addVisited(vi.value));

  $('#planner').addEventListener('submit', onSubmit);
}

function addVisited(raw) {
  const v = raw.trim().replace(/,$/, '');
  $('#visitedInput').value = '';
  if (v && !state.visited.some((x) => x.toLowerCase() === v.toLowerCase())) state.visited.push(v);
  renderVisited();
}

function renderVisited() {
  $$('#visitedTags .tag').forEach((t) => t.remove());
  state.visited.forEach((v, i) => {
    const el = document.createElement('span');
    el.className = 'tag';
    el.innerHTML = `${esc(v)} <button type="button" aria-label="Remove ${esc(v)}">✕</button>`;
    el.querySelector('button').addEventListener('click', () => {
      state.visited.splice(i, 1);
      renderVisited();
    });
    $('#visitedTags').insertBefore(el, $('#visitedInput'));
  });
}

function renderChildren() {
  $('#adults').textContent = state.adults;
  $('#children').textContent = state.childAges.length;
  $('#childAges').innerHTML = state.childAges
    .map(
      (age, i) => `<label>Child ${i + 1}, age
        <select data-child="${i}">${Array.from({ length: 18 }, (_, a) => `<option value="${a}" ${a === age ? 'selected' : ''}>${a === 0 ? 'under 1' : a}</option>`).join('')}</select>
      </label>`,
    )
    .join('');
  $$('[data-child]').forEach((s) =>
    s.addEventListener('change', () => {
      state.childAges[Number(s.dataset.child)] = Number(s.value);
      updateSummary();
    }),
  );
  updateSummary();
}

const dateMode = () => $('input[name=dateMode]:checked').value;
const checked = (name) => $$(`input[name=${name}]:checked`).map((i) => i.value);

function tripDays() {
  if (dateMode() === 'flexible') return Number($('#days').value);
  const nights = Math.round((new Date($('#end').value) - new Date($('#start').value)) / 86400000);
  return nights > 0 ? nights + 1 : 0;
}

function syncDates() {
  const exact = dateMode() === 'exact';
  $('#exactDates').hidden = !exact;
  $('#flexDates').hidden = exact;
  $('#daysOut').textContent = $('#days').value;
  const days = tripDays();
  $('#tripLength').textContent = exact
    ? days
      ? `🗓️ ${days} days, ${days - 1} nights`
      : 'The return date must be after the departure.'
    : `🗓️ ${days} days, ${days - 1} nights, some time in ${MONTHS[checked('month')[0] - 1]}`;
  updateSummary();
}

function updateSummary() {
  const kids = state.childAges.length;
  const who = `${state.adults} adult${state.adults > 1 ? 's' : ''}${kids ? `, ${kids} child${kids > 1 ? 'ren' : ''}` : ''}`;
  const origin = $('#origin').value === 'HERE' ? 'your location' : (ORIGINS.find((o) => o.id === $('#origin').value)?.city ?? '');
  const days = tripDays();
  $('#summaryLine').textContent = `${days ? `${days} days · ` : ''}${who} · from ${origin}`;
}

function collect() {
  const here = $('#origin').value === 'HERE' && state.location;
  return {
    origin: here ? undefined : $('#origin').value,
    location: here ? { lat: state.location.lat, lon: state.location.lon } : undefined,
    dates:
      dateMode() === 'exact'
        ? { mode: 'exact', start: $('#start').value, end: $('#end').value }
        : { mode: 'flexible', month: Number(checked('month')[0]), days: Number($('#days').value) },
    adults: state.adults,
    childAges: state.childAges,
    visited: state.visited,
    visitedMode: checked('visitedMode')[0],
    regions: checked('region'),
    landscapes: checked('landscape'),
    interests: checked('interest'),
    style: checked('style')[0],
    transport: checked('transport')[0],
    // The engine works in EUR, whatever currency the page shows.
    maxBudgetPerPerson: $('#maxBudget').value ? Math.round(toEur(Number($('#maxBudget').value))) : null,
    limit: 60,
  };
}

function restore() {
  let req;
  try {
    req = JSON.parse(store(STORAGE_KEY) || 'null');
  } catch {
    return;
  }
  if (!req) return;
  if (req.location) setLocation(req.location.lat, req.location.lon);
  else if (ORIGINS.some((o) => o.id === req.origin)) {
    $('#origin').value = req.origin;
    $('#originHint').textContent = 'Flights and trains are priced from here.';
  }
  state.adults = req.adults ?? state.adults;
  state.childAges = req.childAges ?? [];
  state.visited = req.visited ?? [];
  const set = (name, v) => {
    const el = v != null && $(`input[name=${name}][value="${v}"]`);
    if (el) el.checked = true;
  };
  set('dateMode', req.dates?.mode);
  if (req.dates?.mode === 'flexible') {
    set('month', req.dates.month);
    $('#days').value = String(req.dates.days);
  } else if (req.dates?.start && req.dates.start >= $('#start').min) {
    $('#start').value = req.dates.start;
    $('#end').value = req.dates.end;
  }
  set('visitedMode', req.visitedMode);
  set('style', req.style);
  set('transport', req.transport);
  (req.regions ?? []).forEach((v) => set('region', v));
  (req.landscapes ?? []).forEach((v) => set('landscape', v));
  (req.interests ?? []).forEach((v) => set('interest', v));
  if (req.maxBudgetPerPerson) $('#maxBudget').value = fromEur(req.maxBudgetPerPerson);
}

// ---------- where the traveller is ----------
// Everything about the trip cost starts from here: flight distance, train options and the way to
// the airport. Coordinates stay on this device; nothing is sent anywhere.

function guessOriginFromTimeZone() {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    /* very old browser */
  }
  const guess = originForTimeZone(tz) ?? ORIGINS[0];
  $('#origin').value = guess.id;
  $('#originHint').textContent = `Guessed from your time zone. Tap “Use my location” for the exact distance and price.`;
}

function setLocation(lat, lon) {
  // About 1 km precision is plenty for pricing, and keeps less personal data around.
  const loc = { lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 };
  const origin = resolveOrigin({ location: loc });
  state.location = { ...loc, hub: origin.city, country: origin.country, toHubKm: Math.round(origin.toHubKm) };
  let opt = $('#origin option[value="HERE"]');
  if (!opt) {
    opt = document.createElement('option');
    opt.value = 'HERE';
    $('#origin').prepend(opt);
  }
  opt.textContent = `📍 My location (near ${origin.city}, ${origin.country})`;
  $('#origin').value = 'HERE';
  showLocationHint();
  updateSummary();
}

function showLocationHint() {
  const l = state.location;
  if (!l) return;
  $('#originHint').textContent =
    l.toHubKm > 40
      ? `Flights leave from ${l.hub}, about ${l.toHubKm} km away — the trip to the airport is included in the budget.`
      : `Flights leave from ${l.hub}. Your location stays on this device.`;
}

function locate() {
  if (!('geolocation' in navigator)) {
    $('#originHint').textContent = 'This browser cannot share a location. Pick your city from the list.';
    return;
  }
  const btn = $('#locateBtn');
  btn.disabled = true;
  btn.textContent = '📍 Locating…';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setLocation(pos.coords.latitude, pos.coords.longitude);
      btn.disabled = false;
      btn.textContent = '📍 Update location';
    },
    (err) => {
      btn.disabled = false;
      btn.textContent = '📍 Use my location';
      $('#originHint').textContent =
        err.code === err.PERMISSION_DENIED
          ? 'Location access was declined. Pick your city from the list, or allow location in your browser settings.'
          : 'Could not get your location right now. Pick your city from the list.';
    },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
  );
}

// ---------- search ----------

function onSubmit(e) {
  e.preventDefault();
  addVisited($('#visitedInput').value);
  const req = collect();
  $('#formError').textContent = '';
  $('#submit').disabled = true;
  $('#submit').textContent = 'Scanning…';
  $('#results').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
  $('#results').scrollIntoView({ block: 'start' });
  // Let the skeleton paint before the (fast, synchronous) search runs.
  setTimeout(() => {
    try {
      state.data = search(req);
      state.shown = PAGE;
      state.withinBudget = false;
      store(STORAGE_KEY, JSON.stringify(req));
      renderResults();
    } catch (err) {
      $('#results').innerHTML = '';
      $('#formError').textContent = err.message;
      $('#step1').scrollIntoView();
    } finally {
      $('#submit').disabled = false;
      $('#submit').textContent = 'Find my holiday';
    }
  }, 250);
}

// ---------- results ----------

const SORTS = {
  match: (a, b) => b.score - a.score || a.total - b.total,
  total: (a, b) => a.total - b.total,
  perPerson: (a, b) => a.perPerson - b.perPerson,
  travel: (a, b) => chosenTransport(a).hours - chosenTransport(b).hours,
};
const chosenTransport = (r) => r.transport.options.find((o) => o.mode === r.transport.chosen);

function visibleResults() {
  let list = [...state.data.results].sort(SORTS[state.sort]);
  if (state.withinBudget) list = list.filter((r) => !r.overBudget);
  return list;
}

function renderResults() {
  const { trip } = state.data;
  const list = visibleResults();
  const when = trip.flexible
    ? `${trip.days} days in ${MONTHS[trip.month - 1]}`
    : `${fmtDate(trip.start)} – ${fmtDate(trip.end)} · ${trip.days} days`;
  const kids = trip.children ? ` + ${trip.children} child${trip.children > 1 ? 'ren' : ''}` : '';
  const skipped = state.data.skippedVisited ? ` · ${state.data.skippedVisited} visited place${state.data.skippedVisited > 1 ? 's' : ''} hidden` : '';
  const hasBudget = state.data.results.some((r) => r.overBudget) || $('#maxBudget').value;

  $('#results').innerHTML = `
    <div class="results-head">
      <div>
        <h2>${list.length ? `Top picks for you` : 'No matches'}</h2>
        <p class="rate-note">${rateNote()}</p>
        <p>From ${trip.toHubKm > 40 ? `your location · flights via ${esc(trip.departureHub)} (${trip.toHubKm} km)` : esc(trip.departureHub)} · ${when} · ${trip.adults} adult${trip.adults > 1 ? 's' : ''}${kids}${skipped}</p>
      </div>
      <div class="toolbar">
        <select id="sortBy" aria-label="Sort results">
          <option value="match">Best match</option>
          <option value="total">Lowest total</option>
          <option value="perPerson">Lowest per person</option>
          <option value="travel">Shortest journey</option>
        </select>
        ${hasBudget ? `<label class="toggle"><input type="checkbox" id="withinBudget" ${state.withinBudget ? 'checked' : ''}/> Within budget</label>` : ''}
        <a class="ghost-btn" href="#step1">✏️ Edit</a>
      </div>
    </div>
    <div id="cards">${
      list.length
        ? list.slice(0, state.shown).map((r, i) => resultCard(r, i, trip)).join('')
        : '<p class="empty">Nothing matched. Try fewer filters, another region or another month.</p>'
    }</div>
    ${list.length > state.shown ? `<div class="more-wrap"><button type="button" class="ghost-btn" id="showMore">Show ${Math.min(PAGE, list.length - state.shown)} more</button></div>` : ''}`;

  $('#sortBy').value = state.sort;
  $('#sortBy').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderResults();
  });
  $('#withinBudget')?.addEventListener('change', (e) => {
    state.withinBudget = e.target.checked;
    renderResults();
  });
  $('#showMore')?.addEventListener('click', () => {
    state.shown += PAGE;
    renderResults();
  });
  list.slice(0, state.shown).forEach(wireCard);
  list.slice(0, state.shown).forEach((r, i) => setTimeout(() => showWeather(r, trip.month), i * 150));
}

function seasonPill(r, month) {
  const m = MONTHS[month - 1];
  if (r.season === 'best') return `<span class="pill good">☀️ ${m} is ideal</span>`;
  if (r.season === 'ok') return `<span class="pill">🌤️ ${m} is fine</span>`;
  return `<span class="pill warn">🌧️ ${m} is off-season</span>`;
}

function resultCard(r, i, trip) {
  const t = chosenTransport(r);
  const kids = r.perTraveller.filter((p) => p.kind !== 'adult');
  const mainLand = r.landscapes[0];
  const pills = [
    seasonPill(r, trip.month),
    ...r.festivals.map((f) => `<span class="pill good">🎉 ${esc(f.name)}</span>`),
    ...r.reasons.filter((x) => !x.startsWith('Festival') && !x.includes('best months')).map((x) => `<span class="pill">${esc(x)}</span>`),
    r.overBudget ? `<span class="pill warn">Over your budget</span>` : '',
  ].join('');

  return `<article class="card result" id="res-${r.id}" style="animation-delay:${Math.min(i, 6) * 40}ms">
    <div class="band ${mainLand}">
      <div class="band-left">
        <span class="emoji" aria-hidden="true">${ICONS[mainLand] ?? '🧭'}</span>
        <div>
          <span class="rank">#${i + 1} · ${ICONS[r.region] ?? ''} ${esc(REGIONS.find((x) => x.id === r.region)?.label ?? '')}</span>
          <h3>${esc(r.city)}</h3>
          <div class="where">${esc(r.country)}</div>
          <div class="wx" data-wx="${r.id}">🌡️ Checking the weather…</div>
        </div>
      </div>
      <div class="ring" style="--p:${r.score}" title="How well it matches"><span>${r.score}<small>match</small></span></div>
    </div>
    <div class="result-body">
      <p class="sum">${esc(r.summary)}</p>
      <div class="pills">${pills}</div>
    </div>
    <div class="kpis">
      <div class="kpi main"><b data-total>${money(r.total)}</b><span>Whole trip · ${trip.days} days</span></div>
      <div class="kpi"><b data-pp>${money(r.perPerson)}</b><span>Average per person</span></div>
      <div class="kpi"><b data-adult>${money(r.perAdult)}</b><span>Per adult</span></div>
      ${kids.length ? `<div class="kpi"><b data-kids>${money(kids.reduce((s, k) => s + k.total, 0))}</b><span>Children (age ${kids.map((k) => k.age).join(', ')})</span></div>` : ''}
      <div class="kpi"><b>${t.mode === 'train' ? '🚆' : '✈️'} ${t.hours} h</b><span>${t.mode === 'train' ? 'Train' : 'Flight'} each way</span></div>
    </div>
    <button type="button" class="expand" aria-expanded="false">Budget, tours, deals & festivals <span class="chev">▾</span></button>
    <div class="details" hidden>
      <div class="tabs" role="tablist">
        <button type="button" role="tab" aria-selected="true" data-tab="budget">💶 Budget</button>
        <button type="button" role="tab" aria-selected="false" data-tab="tours">📸 Tours</button>
        <button type="button" role="tab" aria-selected="false" data-tab="deals">🏷️ Deals</button>
        <button type="button" role="tab" aria-selected="false" data-tab="info">ℹ️ Trip info</button>
      </div>
      <div class="panel" data-panel="budget">
        <div class="two-col">
          <div><h4>Where the money goes</h4><div data-breakdown>${breakdownHtml(r)}</div></div>
          <div><h4>Per traveller</h4><ul data-travellers>${travellersHtml(r)}</ul></div>
        </div>
      </div>
      <div class="panel" data-panel="tours" hidden>
        <h4>Tours & excursions <span class="muted">— tick to add to the budget</span></h4>
        <ul>${r.excursions
          .map(
            (x, xi) => `<li><label class="excursion">
              <input type="checkbox" data-ex="${xi}" ${x.suggested ? 'checked' : ''} />
              <span class="grow">${ICONS[x.kind] ?? ''} ${esc(x.name)}<br><span class="muted">${esc(x.kind)} · ~${x.hours} h · ${money(x.pricePerAdult)} per adult</span></span>
              <span class="num">${money(x.groupCost)}</span>
            </label></li>`,
          )
          .join('')}</ul>
      </div>
      <div class="panel" data-panel="deals" hidden>
        <ul>${r.deals
          .map((d) => `<li><div class="row"><b>${esc(d.title)}</b>${d.saving ? `<span class="saving">save ~${money(d.saving)}</span>` : ''}</div><span class="muted">${esc(d.detail)}</span></li>`)
          .join('')}</ul>
      </div>
      <div class="panel" data-panel="info" hidden>
        <div class="two-col">
          <div>
            <h4>Getting there <span class="muted">— return, everyone</span></h4>
            <ul>${r.transport.options
              .map(
                (o) => `<li class="row"><span>${o.mode === 'train' ? '🚆 Train' : '✈️ Flight'} · ~${o.hours} h<br><span class="muted">${esc(o.note)}${o.mode === r.transport.chosen ? ' · in budget' : ''}</span></span><span class="num">${money(o.total)}</span></li>`,
              )
              .join('')}</ul>
            <h4>Stay</h4>
            <ul><li class="row"><span>${r.stay.rooms} room${r.stay.rooms > 1 ? 's' : ''} × ${r.stay.nights} nights<br><span class="muted">${esc(r.stay.kind)}</span></span><span class="num">${money(r.stay.nightlyRate)}/night</span></li></ul>
          </div>
          <div>
            ${r.festivals.length ? `<h4>Festivals while you are there</h4><ul>${r.festivals.map((f) => `<li><b>🎉 ${esc(f.name)}</b><br><span class="muted">${esc(f.note)}</span></li>`).join('')}</ul>` : ''}
            <h4>Best months to go</h4>
            <p class="muted" style="margin:0">${r.bestMonths.map((m) => MONTHS[m - 1]).join(', ')}</p>
          </div>
        </div>
      </div>
      <div class="links">
        <a class="ghost-btn" href="${esc(r.links.flights)}" target="_blank" rel="noopener">✈️ Live flights</a>
        ${r.transport.options.some((o) => o.mode === 'train') ? `<a class="ghost-btn" href="${esc(r.links.train)}" target="_blank" rel="noopener">🚆 Trains</a>` : ''}
        <a class="ghost-btn" href="${esc(r.links.hotels)}" target="_blank" rel="noopener">🏨 Hotels</a>
        <a class="ghost-btn" href="${esc(r.links.tours)}" target="_blank" rel="noopener">🎟️ Tours</a>
      </div>
    </div>
  </article>`;
}

function breakdownHtml(r) {
  const total = Object.values(r.breakdown).reduce((a, b) => a + b, 0) || 1;
  const bar = PARTS.map((p) => `<i style="width:${(r.breakdown[p.key] / total) * 100}%;background:${p.color}" title="${p.label}"></i>`).join('');
  const rows = PARTS.map((p) => `<li class="row"><span><span class="dot" style="background:${p.color}"></span>${p.label}</span><span class="num">${money(r.breakdown[p.key])}</span></li>`).join('');
  return `<div class="bar">${bar}</div><ul>${rows}<li class="row"><b>Total</b><b class="num">${money(r.total)}</b></li></ul>`;
}

function travellersHtml(r) {
  return r.perTraveller.map((p) => `<li class="row"><span>${p.kind === 'adult' ? '🧑' : p.kind === 'infant' ? '👶' : '🧒'} ${esc(p.label)}</span><span class="num">${money(p.total)}</span></li>`).join('');
}

function wireCard(r) {
  const card = $(`#res-${r.id}`);
  const expand = $('.expand', card);
  expand.addEventListener('click', () => {
    const open = expand.getAttribute('aria-expanded') !== 'true';
    expand.setAttribute('aria-expanded', String(open));
    $('.details', card).hidden = !open;
  });
  $$('[data-tab]', card).forEach((tab) =>
    tab.addEventListener('click', () => {
      $$('[data-tab]', card).forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      $$('[data-panel]', card).forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
    }),
  );

  // Ticking an excursion changes the excursion line and every total that includes it.
  if (!r.base) r.base = { breakdown: { ...r.breakdown }, perTraveller: r.perTraveller.map((p) => ({ ...p, parts: { ...p.parts } })) };
  $$('[data-ex]', card).forEach((box) =>
    box.addEventListener('change', () => {
      $$('[data-ex]', card).forEach((b) => (r.excursions[Number(b.dataset.ex)].suggested = b.checked));
      const chosen = r.excursions.filter((x) => x.suggested);
      r.perTraveller = r.base.perTraveller.map((p) => {
        const ex = Math.round(chosen.reduce((s, x) => s + x.pricePerAdult * EXCURSION_SHARE[p.kind], 0));
        return { ...p, total: p.total - p.parts.excursions + ex, parts: { ...p.parts, excursions: ex } };
      });
      r.breakdown = { ...r.base.breakdown, excursions: r.perTraveller.reduce((s, p) => s + p.parts.excursions, 0) };
      r.total = Object.values(r.breakdown).reduce((a, b) => a + b, 0);
      r.perPerson = Math.round(r.total / r.perTraveller.length);
      r.perAdult = r.perTraveller.find((p) => p.kind === 'adult').total;
      $('[data-total]', card).textContent = money(r.total);
      $('[data-pp]', card).textContent = money(r.perPerson);
      $('[data-adult]', card).textContent = money(r.perAdult);
      const kids = $('[data-kids]', card);
      if (kids) kids.textContent = money(r.perTraveller.filter((p) => p.kind !== 'adult').reduce((s, k) => s + k.total, 0));
      $('[data-breakdown]', card).innerHTML = breakdownHtml(r);
      $('[data-travellers]', card).innerHTML = travellersHtml(r);
    }),
  );
}

// ---------- weather ----------
// Typical weather for the travel month: last year's real daily values for that month at the
// destination, from Open-Meteo's historical archive (free, no key; only coordinates are sent).
const weatherCache = new Map();

function weatherYear(month) {
  const now = new Date();
  // Use the most recent complete occurrence of that month.
  return month < now.getMonth() + 1 ? now.getFullYear() : now.getFullYear() - 1;
}

async function fetchWeather(r, month) {
  const key = `holidayscanner.wx.${r.id}.${month}`;
  if (weatherCache.has(key)) return weatherCache.get(key);
  const cached = store(key);
  if (cached) {
    try {
      const v = JSON.parse(cached);
      weatherCache.set(key, v);
      return v;
    } catch {
      /* refetch */
    }
  }
  const year = weatherYear(month);
  const mm = String(month).padStart(2, '0');
  const lastDay = new Date(year, month, 0).getDate();
  const url = new URL('https://archive-api.open-meteo.com/v1/archive');
  url.search = new URLSearchParams({
    latitude: r.lat,
    longitude: r.lon,
    start_date: `${year}-${mm}-01`,
    end_date: `${year}-${mm}-${lastDay}`,
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
    timezone: 'auto',
  });
  // The free service throttles bursts: retry a couple of times with a growing pause.
  let res;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await fetch(url).catch(() => null);
    if (res?.ok) break;
    await new Promise((ok) => setTimeout(ok, 800 * (attempt + 1)));
  }
  if (!res?.ok) throw new Error('weather unavailable');
  const { daily } = await res.json();
  const avg = (a) => a.filter((x) => x != null).reduce((s, x, _, arr) => s + x / arr.length, 0);
  const rain = daily.precipitation_sum.filter((x) => x != null);
  const v = {
    high: Math.round(avg(daily.temperature_2m_max)),
    low: Math.round(avg(daily.temperature_2m_min)),
    rainChance: Math.round((rain.filter((x) => x >= 1).length / rain.length) * 100),
    rainMm: Math.round(rain.reduce((s, x) => s + x, 0)),
    year,
  };
  weatherCache.set(key, v);
  store(key, JSON.stringify(v));
  return v;
}

function weatherText(w) {
  const f = (c) => Math.round((c * 9) / 5 + 32);
  const temp = state.currency === 'USD' ? `${f(w.high)}° / ${f(w.low)}°F` : `${w.high}° / ${w.low}°C`;
  const sky = w.rainChance >= 50 ? '🌧️' : w.rainChance >= 25 ? '🌦️' : w.high >= 18 ? '☀️' : '⛅';
  const cold = w.high <= 5 ? ' 🥶' : '';
  return `${sky} ${temp}${cold} · ☔ ${w.rainChance}% chance of rain`;
}

async function showWeather(r, month) {
  const el = $(`[data-wx="${r.id}"]`);
  if (!el) return;
  try {
    const w = await fetchWeather(r, month);
    el.textContent = weatherText(w);
    el.title = `Average daily high / low and share of days with rain (1 mm or more) in ${MONTHS[month - 1]} ${w.year}, about ${w.rainMm} mm in the month.`;
  } catch {
    el.textContent = '';
  }
}

// ---------- theme, install, offline ----------

function initTheme() {
  const saved = store(THEME_KEY);
  if (saved) document.documentElement.dataset.theme = saved;
  $('#themeBtn').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store(THEME_KEY, next);
  });
}

function initInstall() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  // Android / desktop Chrome: offer our own Install button.
  let deferred;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    $('#installBtn').hidden = false;
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    $('#installBtn').hidden = true;
  });
  window.addEventListener('appinstalled', () => ($('#installBtn').hidden = true));
  // iPhone / iPad Safari has no install prompt: explain Add to Home Screen once.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && !standalone && !store('holidayscanner.iosHintClosed')) $('#iosHint').hidden = false;
  $('#iosHintClose').addEventListener('click', () => {
    $('#iosHint').hidden = true;
    store('holidayscanner.iosHintClosed', '1');
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

try {
  init();
} catch (err) {
  $('#formError').textContent = `Could not start the planner: ${err.message}`;
}
