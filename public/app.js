// HolidayScanner front end. The planning engine runs right here in the browser, so the same files
// work from the local dev server, from GitHub Pages and offline as an installed app.
import { search, resolveOrigin, STYLES, PASSPORTS, VISA_DATE } from './src/engine.js';
import { DESTINATIONS, INTERESTS, LANDSCAPES, REGIONS } from './src/data/destinations.js';
import { ORIGINS, originForTimeZone } from './src/data/origins.js';
import { t, monthName } from './src/i18n.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const PARTS = [
  { key: 'transport', color: 'var(--c1)' },
  { key: 'stay', color: 'var(--c2)' },
  { key: 'food', color: 'var(--c3)' },
  { key: 'localTransport', color: 'var(--c6)' },
  { key: 'excursions', color: 'var(--c4)' },
  { key: 'extras', color: 'var(--c5)' },
  { key: 'pet', color: 'var(--c7)' },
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
const state = { view: 'list', stops: 'any', lang: 'en', texts: null, hint: null, lastReq: null, currency: 'EUR', rates: { ...FALLBACK_RATES }, adults: 2, childAges: [], visited: [], location: null, data: null, shown: PAGE, sort: 'match', withinBudget: false };
// ---------- language ----------
// English and German. Page and engine text come from src/i18n.js; German destination texts
// (src/data/de-places.js, ~90 KB) load only when German is picked.
const LANG_KEY = 'holidayscanner.lang';
const L = (key, vars) => t(state.lang, key, vars);
const monthOf = (m) => monthName(state.lang, m);
const nameOf = (n) => state.texts?.names?.[n] ?? n;
const countryOf = (c) => c.split(' / ').map(nameOf).join(' / ');
const loadedTexts = {};

async function loadTexts(lang) {
  if (lang === 'en') return null;
  loadedTexts[lang] ??= import('./src/data/de-places.js').then((m) => ({ places: m.DE_PLACES, names: m.DE_NAMES }));
  return loadedTexts[lang];
}

function defaultLanguage() {
  const saved = store(LANG_KEY);
  if (saved === 'en' || saved === 'de') return saved;
  // The browser's first choice decides; German speakers get German, everyone else English.
  return /^de\b/i.test((navigator.languages ?? [])[0] ?? navigator.language ?? '') ? 'de' : 'en';
}

async function setLanguage(lang) {
  state.lang = lang === 'de' ? 'de' : 'en';
  state.texts = await loadTexts(state.lang);
  store(LANG_KEY, state.lang);
  $('#langSel').value = state.lang;
  applyStaticText();
  buildLists();
  renderChildren();
  syncDates();
  if (state.hint) setHint(...state.hint);
  const hereOpt = $('#origin option[value="HERE"]');
  if (hereOpt && state.location) hereOpt.textContent = L('loc.option', { city: nameOf(state.location.hub), country: nameOf(state.location.country) });
  $('#locateBtn').textContent = L(state.location ? 's1.relocate' : 's1.locate');
  if (state.lastReq) runSearch(state.lastReq, { keepView: true });
}

function applyStaticText() {
  document.documentElement.lang = state.lang;
  $$('[data-i18n]').forEach((el) => (el.textContent = L(el.dataset.i18n)));
  $$('[data-i18n-html]').forEach((el) => (el.innerHTML = L(el.dataset.i18nHtml)));
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', L(el.dataset.i18nAria)));
  $$('[data-i18n-ph]').forEach((el) => (el.placeholder = L(el.dataset.i18nPh)));
  $$('[data-i18n-content]').forEach((el) => (el.content = L(el.dataset.i18nContent)));
}

// Hints that must follow a language change are set through here.
function setHint(key, vars) {
  state.hint = [key, vars];
  $('#originHint').textContent = L(key, vars);
}

// ---------- currency ----------
// The engine prices everything in EUR; the page converts for display. Rates come from the
// European Central Bank (via frankfurter.dev), cached for a day; built-in rates cover offline use.
const CURRENCIES = {
  EUR: { locale: 'en-IE', symbol: '€', step: 50, roundTo: 1 },
  USD: { locale: 'en-US', symbol: '$', step: 50, roundTo: 1 },
  INR: { locale: 'en-IN', symbol: '₹', step: 5000, roundTo: 10 },
  // German number style (1.234 €) for every currency when the page is in German.
};
const CURRENCY_KEY = 'holidayscanner.currency';
const RATES_KEY = 'holidayscanner.rates';
const RATES_URL = 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,INR';
const formatters = {};

function money(eurAmount) {
  const c = state.currency;
  const { roundTo } = CURRENCIES[c];
  const locale = state.lang === 'de' ? 'de-DE' : CURRENCIES[c].locale;
  formatters[locale + c] ??= new Intl.NumberFormat(locale, { style: 'currency', currency: c, maximumFractionDigits: 0 });
  const value = Math.round((eurAmount * state.rates[c]) / roundTo) * roundTo;
  return formatters[locale + c].format(value);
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
  if (state.currency === 'EUR') return L('rate.eur');
  const r = state.rates[state.currency];
  const shown = r.toLocaleString(state.lang === 'de' ? 'de-DE' : 'en-GB', { minimumFractionDigits: state.currency === 'INR' ? 1 : 3, maximumFractionDigits: state.currency === 'INR' ? 1 : 3 });
  return L('rate.conv', { rate: `${CURRENCIES[state.currency].symbol}${shown}` }) + (state.rates.date ? L('rate.ecb', { date: state.rates.date }) : L('rate.approx'));
}

function syncCurrencyUi() {
  const c = CURRENCIES[state.currency];
  $('#budgetSymbol').textContent = c.symbol;
  $('#budgetCurrency').textContent = state.currency;
  $('#maxBudget').step = String(c.step);
  $('#maxBudget').placeholder = String(fromEur(1500));
}
const hrs = (h) => `${h.toLocaleString(state.lang === 'de' ? 'de-DE' : 'en-GB')} ${state.lang === 'de' ? 'Std.' : 'h'}`;
const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString(state.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short' });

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

async function init() {
  initTheme();
  if (store(VIEW_KEY) === 'map') state.view = 'map';
  state.lang = defaultLanguage();
  state.texts = await loadTexts(state.lang).catch(() => null);
  if (!state.texts) state.lang = 'en';
  $('#langSel').value = state.lang;
  $('#langSel').addEventListener('change', () => setLanguage($('#langSel').value));
  applyStaticText();
  initCurrency();
  buildLists();
  guessOriginFromTimeZone();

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

// Everything built from data, in the current language. Keeps whatever the person already picked.
// Passports, named in the page language and sorted by name.
function buildPassports() {
  const sel = $('#passport');
  const keep = sel.value || state.passport || '';
  const names = new Intl.DisplayNames([state.lang], { type: 'region' });
  const list = PASSPORTS.map((code) => [code, names.of(code)]).sort((a, b) => a[1].localeCompare(b[1], state.lang));
  sel.innerHTML = `<option value="">${esc(L('visa.notSet'))}</option>` + list.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
  sel.value = keep;
  syncVisa();
}

// The visa choice only matters once a passport is picked.
function syncVisa() {
  const on = Boolean($('#passport').value);
  $('#visaField').hidden = !on;
  $('#visaHint').textContent = on ? `${L(`visa.hint.${checked('visa')[0]}`)} ${L('visa.source', { date: new Date(VISA_DATE).toLocaleDateString(state.lang === 'de' ? 'de-DE' : 'en-GB', { month: 'long', year: 'numeric' }) })}` : '';
  $('#petHint').hidden = !checked('pet')[0];
}

function buildLists() {
  const picked = $$('#planner input:checked').map((i) => `${i.name}=${i.value}`);
  const origin = $('#origin').value;
  buildPassports();
  const countries = new Set(DESTINATIONS.flatMap((d) => d.country.split(' / ')));
  $('#heroStats').innerHTML = [
    `🗺️ ${L('hero.destinations', { n: DESTINATIONS.length })}`,
    `🌐 ${L('hero.countries', { n: countries.size })}`,
    `👨‍👩‍👧 ${L('hero.kids')}`,
    `🎉 ${L('hero.festivals')}`,
  ]
    .map((s) => `<li>${s}</li>`)
    .join('');

  const here = $('#origin option[value="HERE"]');
  const collator = new Intl.Collator(state.lang);
  $('#origin').innerHTML = [...ORIGINS]
    .map((o) => ({ id: o.id, city: nameOf(o.city), country: nameOf(o.country) }))
    .sort((a, b) => collator.compare(a.country, b.country) || collator.compare(a.city, b.city))
    .map((o) => `<option value="${o.id}">${esc(o.city)}, ${esc(o.country)}</option>`)
    .join('');
  if (here) $('#origin').prepend(here);
  if (origin) $('#origin').value = origin;

  $('#months').innerHTML = Array.from({ length: 12 }, (_, i) => `<label><input type="radio" name="month" value="${i + 1}" /> ${esc(monthOf(i + 1).slice(0, 3))}</label>`).join('');
  $('#regions').innerHTML = REGIONS.map((l) => chip('region', l.id, L(`region.${l.id}`))).join('');
  $('#landscapes').innerHTML = LANDSCAPES.map((l) => chip('landscape', l.id, L(`land.${l.id}`))).join('');
  $('#interests').innerHTML = INTERESTS.map((l) => chip('interest', l.id, L(`interest.${l.id}`))).join('');
  $('#styles').innerHTML = Object.keys(STYLES)
    .map(
      (id) => `<label><input type="radio" name="style" value="${id}" ${id === 'comfort' ? 'checked' : ''}/>
        <span class="ico">${ICONS[id]}</span><span><b>${esc(L(`style.${id}`))}</b><br><small>${esc(L(`stay.${id}`))}</small></span></label>`,
    )
    .join('');
  if (picked.length) {
    $$('#months input, #regions input, #landscapes input, #interests input, #styles input').forEach((i) => (i.checked = picked.includes(`${i.name}=${i.value}`)));
  }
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
    if ($('#origin').value !== 'HERE') setHint('loc.priced');
    else showLocationHint();
    updateSummary();
  });
  $('#locateBtn').addEventListener('click', locate);
  $$('input[name=pet], input[name=visa]').forEach((r) => r.addEventListener('change', () => (syncVisa(), updateSummary())));
  $('#passport').addEventListener('change', () => {
    state.passport = $('#passport').value;
    syncVisa();
  });

  $$('[data-step]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.delta);
      if (btn.dataset.step === 'adults') state.adults = Math.min(9, Math.max(1, state.adults + delta));
      else if (delta > 0 && state.childAges.length < 8) state.childAges.push(8);
      else if (delta < 0) state.childAges.pop();
      renderChildren();
    }),
  );

  initSearchBoxes();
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
  vi.addEventListener('blur', () => setTimeout(() => document.activeElement !== vi && addVisited(vi.value), 150));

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
    el.innerHTML = `${esc(v)} <button type="button" aria-label="${esc(L('s2.remove', { name: v }))}">✕</button>`;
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
      (age, i) => `<label>${esc(L('s1.childAge', { n: i + 1 }))}
        <select data-child="${i}">${Array.from({ length: 18 }, (_, a) => `<option value="${a}" ${a === age ? 'selected' : ''}>${a === 0 ? esc(L('s1.under1')) : a}</option>`).join('')}</select>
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
      ? L('s1.length', { days, nights: days - 1 })
      : L('s1.badDates')
    : L('s1.lengthMonth', { days, nights: days - 1, month: monthOf(Number(checked('month')[0])) });
  renderStops();
  updateSummary();
}

// ---------- how many places ----------
// Best mix, or 1-4 stops. A stop needs about 4 days, so longer trips unlock more stops.
const DAYS_PER_STOP = 4;
const STOP_CHOICES = ['any', '1', '2', '3', '4'];

function renderStops() {
  const days = tripDays();
  let current = state.stops ?? 'any';
  if (current !== 'any' && days && days < Number(current) * DAYS_PER_STOP) current = 'any';
  state.stops = current;
  $('#stops').innerHTML = STOP_CHOICES.map((v) => {
    const n = Number(v);
    const off = v !== 'any' && n > 1 && days < n * DAYS_PER_STOP;
    const label = v === 'any' ? L('stops.any') : n === 1 ? L('stops.1') : L('stops.n', { n });
    const title = off ? ` title="${esc(L('stops.needs', { days: n * DAYS_PER_STOP }))}"` : '';
    return `<label${off ? ' class="off"' : ''}${title}><input type="radio" name="stops" value="${v}" ${v === current ? 'checked' : ''} ${off ? 'disabled' : ''}/> ${esc(label)}</label>`;
  }).join('');
  const n = Number(current);
  $('#stopsHint').textContent =
    current === 'any'
      ? L('stops.hint.any')
      : n === 1
        ? L('stops.hint.1', { days })
        : L('stops.hint.n', { n, each: Math.round(days / n) });
  $$('input[name=stops]').forEach((r) =>
    r.addEventListener('change', () => {
      state.stops = r.value;
      renderStops();
      updateSummary();
    }),
  );
}

// ---------- type-to-search dropdowns ----------
// "Where are you now?" and "Already been to" search cities, countries (English and German) and
// airport codes as you type: "BER" finds Berlin, Germany; "ital" finds Italy and its places.
const fold = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// Lower is better; null means no match. Codes match exactly, names by start, word start or inside.
function matchRank(query, names, codes = []) {
  const q = fold(query);
  if (!q) return 5;
  if (codes.some((c) => fold(c) === q)) return 0;
  let best = null;
  for (const n of names.map(fold)) {
    const r = n.startsWith(q) ? 1 : n.split(/[^a-z0-9]+/).some((w) => w.startsWith(q)) ? 2 : q.length >= 3 && n.includes(q) ? 3 : null;
    if (r !== null && (best === null || r < best)) best = r;
  }
  if (best === null && q.length <= 3 && codes.some((c) => fold(c).startsWith(q))) best = 2;
  return best;
}

function combobox({ input, list, items, onPick, openOnFocus = false }) {
  let shown = [];
  let active = -1;
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  };
  const highlight = (i) => {
    active = i;
    $$('li', list).forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
    const li = list.children[i];
    if (li) {
      input.setAttribute('aria-activedescendant', li.id);
      li.scrollIntoView({ block: 'nearest' });
    }
  };
  // On focus the box still shows the current choice, so list everything rather than filter by it.
  const open = (query = input.value) => {
    shown = items(query);
    if (!shown.length) return close();
    list.innerHTML = shown
      .map((it, i) => `<li role="option" id="${list.id}-${i}" aria-selected="false"><span class="ci">${it.icon ?? ''}</span><span class="ct"><b>${esc(it.label)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${it.code ? `<span class="cc">${esc(it.code)}</span>` : ''}</li>`)
      .join('');
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    highlight(query.trim() ? 0 : -1);
  };
  const pick = (i) => {
    const it = shown[i];
    close();
    if (it) onPick(it);
  };
  input.addEventListener('input', () => open());
  if (openOnFocus) {
    input.addEventListener('focus', () => {
      input.select();
      open('');
    });
  }
  input.addEventListener('blur', () => setTimeout(close, 120));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) open(openOnFocus ? '' : input.value);
      else highlight(Math.max(0, Math.min(shown.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter' && !list.hidden && active >= 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      pick(active);
    } else if (e.key === 'Escape') close();
  });
  // pointerdown + preventDefault keeps the focus in the box, so blur does not close the list first.
  list.addEventListener('pointerdown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) pick([...list.children].indexOf(li));
  });
}

function originItems(query) {
  const collator = new Intl.Collator(state.lang);
  const found = ORIGINS.map((o) => ({
    o,
    rank: matchRank(query, [o.city, nameOf(o.city), o.country, nameOf(o.country)], [o.id]),
  }))
    .filter((x) => x.rank !== null)
    .sort((a, b) => a.rank - b.rank || collator.compare(nameOf(a.o.country), nameOf(b.o.country)) || collator.compare(nameOf(a.o.city), nameOf(b.o.city)))
    .map(({ o }) => ({ value: o.id, label: nameOf(o.city), sub: nameOf(o.country), code: o.id, icon: '🏙️' }));
  const here = state.location
    ? { value: 'HERE', label: L('loc.option', { city: nameOf(state.location.hub), country: nameOf(state.location.country) }).replace('📍 ', ''), icon: '📍' }
    : { value: 'LOCATE', label: L('s1.locate').replace('📍 ', ''), sub: L('combo.locateSub'), icon: '📍' };
  // Empty box: offer the location first. While typing, the matches come first so Enter picks one.
  return fold(query) ? [...found, here] : [here, ...found];
}

function visitedItems(query) {
  if (!fold(query)) return [];
  const out = [];
  const countries = new Map();
  for (const d of DESTINATIONS) {
    const localCity = state.texts?.places[d.id]?.city ?? d.city;
    const rank = matchRank(query, [d.city, localCity], [d.airport]);
    if (rank !== null) out.push({ rank, value: localCity, label: localCity, sub: countryOf(d.country), code: d.airport, icon: ICONS[d.landscapes[0]] ?? '📍' });
    for (const c of d.country.split(' / ')) countries.set(c, (countries.get(c) ?? 0) + 1);
  }
  for (const [c, n] of countries) {
    const rank = matchRank(query, [c, nameOf(c)]);
    if (rank !== null) out.push({ rank: rank - 0.5, value: nameOf(c), label: nameOf(c), sub: L('combo.country', { n }), icon: '🌐' });
  }
  return out
    .filter((x) => !state.visited.some((v) => fold(v) === fold(x.value)))
    .sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label))
    .slice(0, 8);
}

function initSearchBoxes() {
  combobox({
    input: $('#originInput'),
    list: $('#originList'),
    items: originItems,
    openOnFocus: true,
    onPick: (it) => {
      $('#originInput').blur();
      if (it.value === 'LOCATE') {
        locate();
        return;
      }
      $('#origin').value = it.value;
      $('#origin').dispatchEvent(new Event('change'));
    },
  });
  $('#originInput').addEventListener('blur', () => setTimeout(syncOriginInput, 150));
  combobox({
    input: $('#visitedInput'),
    list: $('#visitedList'),
    items: visitedItems,
    onPick: (it) => addVisited(it.value),
  });
}

// The search box shows the chosen home city unless someone is typing in it.
function syncOriginInput() {
  const box = $('#originInput');
  if (!box || document.activeElement === box) return;
  const opt = $('#origin').selectedOptions[0];
  box.value = opt ? opt.textContent : '';
}

function updateSummary() {
  syncOriginInput();
  const kids = state.childAges.length;
  const who = L(state.adults > 1 ? 'sum.adults' : 'sum.adults1', { n: state.adults }) + (kids ? `, ${L(kids > 1 ? 'sum.children' : 'sum.child1', { n: kids })}` : '');
  const origin = $('#origin').value === 'HERE' ? L('sum.yourLocation') : nameOf(ORIGINS.find((o) => o.id === $('#origin').value)?.city ?? '');
  const days = tripDays();
  const stops = state.stops && state.stops !== 'any' ? ` · ${L(state.stops === '1' ? 'sum.stops1' : 'sum.stops', { n: state.stops })}` : '';
  const pet = { dog: ' 🐕', cat: ' 🐈' }[checked('pet')[0]] ?? '';
  $('#summaryLine').textContent = `${days ? `${L('sum.days', { n: days })} · ` : ''}${who}${pet}${stops} · ${L('sum.from', { place: origin })}`;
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
    stops: state.stops === 'any' ? 'any' : Number(state.stops),
    pet: checked('pet')[0] || null,
    passport: $('#passport').value || null,
    visa: checked('visa')[0],
    schengen: $('#schengen').checked,
    // The engine works in EUR, whatever currency the page shows.
    maxBudgetPerPerson: $('#maxBudget').value ? Math.round(toEur(Number($('#maxBudget').value))) : null,
    limit: 60,
    lang: state.lang,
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
    setHint('loc.priced');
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
  set('pet', req.pet ?? '');
  set('visa', req.visa);
  $('#schengen').checked = Boolean(req.schengen);
  if (req.passport) {
    state.passport = req.passport;
    $('#passport').value = req.passport;
  }
  syncVisa();
  if (req.stops) state.stops = String(req.stops);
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
  setHint('loc.guessed');
}

function setLocation(lat, lon) {
  // About 1 km precision is plenty for pricing, and keeps less personal data around.
  const loc = { lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 };
  const origin = resolveOrigin({ location: loc, lang: state.lang });
  state.location = { ...loc, hub: origin.city, country: origin.country, toHubKm: Math.round(origin.toHubKm) };
  let opt = $('#origin option[value="HERE"]');
  if (!opt) {
    opt = document.createElement('option');
    opt.value = 'HERE';
    $('#origin').prepend(opt);
  }
  opt.textContent = L('loc.option', { city: nameOf(origin.city), country: nameOf(origin.country) });
  $('#origin').value = 'HERE';
  showLocationHint();
  updateSummary();
}

function showLocationHint() {
  const l = state.location;
  if (!l) return;
  if (l.toHubKm > 40) setHint('loc.far', { hub: nameOf(l.hub), km: l.toHubKm });
  else setHint('loc.near', { hub: nameOf(l.hub) });
}

function locate() {
  if (!('geolocation' in navigator)) {
    setHint('loc.unsupported');
    return;
  }
  const btn = $('#locateBtn');
  btn.disabled = true;
  btn.textContent = L('s1.locating');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setLocation(pos.coords.latitude, pos.coords.longitude);
      btn.disabled = false;
      btn.textContent = L('s1.relocate');
    },
    (err) => {
      btn.disabled = false;
      btn.textContent = L('s1.locate');
      setHint(err.code === err.PERMISSION_DENIED ? 'loc.denied' : 'loc.failed');
    },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
  );
}

// ---------- search ----------

function onSubmit(e) {
  e.preventDefault();
  addVisited($('#visitedInput').value);
  runSearch(collect());
}

// keepView: re-run the last search in place (after a language change), without scrolling.
function runSearch(req, { keepView = false } = {}) {
  req = { ...req, lang: state.lang };
  $('#formError').textContent = '';
  $('#submit').disabled = true;
  $('#submit').textContent = L('act.scanning');
  if (!keepView) {
    $('#results').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
    $('#results').scrollIntoView({ block: 'start' });
  }
  // Let the skeleton paint before the (fast, synchronous) search runs.
  setTimeout(
    () => {
      try {
        state.data = search(req, new Date(), state.texts);
        state.lastReq = req;
        if (!keepView) {
          state.shown = PAGE;
          state.withinBudget = false;
        }
        store(STORAGE_KEY, JSON.stringify(req));
        renderResults();
      } catch (err) {
        $('#results').innerHTML = '';
        $('#formError').textContent = err.key ? L(err.key, err.vars) : err.message;
        $('#step1').scrollIntoView();
      } finally {
        $('#submit').disabled = false;
        $('#submit').textContent = L('act.find');
      }
    },
    keepView ? 0 : 250,
  );
}

// ---------- results ----------

const SORTS = {
  match: (a, b) => b.score - a.score || a.total - b.total,
  total: (a, b) => a.total - b.total,
  perPerson: (a, b) => a.perPerson - b.perPerson,
  travel: (a, b) => chosenTransport(a).hours - chosenTransport(b).hours,
  weather: (a, b) => (a.weather?.rainChance ?? 100) - (b.weather?.rainChance ?? 100) || (b.weather?.high ?? 0) - (a.weather?.high ?? 0),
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
    ? L('res.daysIn', { days: trip.days, month: monthOf(trip.month) })
    : `${fmtDate(trip.start)} – ${fmtDate(trip.end)} · ${L('res.daysShort', { days: trip.days })}`;
  const kids = trip.children ? ` + ${L(trip.children > 1 ? 'sum.children' : 'sum.child1', { n: trip.children })}` : '';
  const n = state.data.skippedVisited;
  const { skippedPet, skippedVisa } = state.data;
  const skipped =
    (n ? ` · ${L(n > 1 ? 'res.hidden' : 'res.hidden1', { n })}` : '') +
    (skippedPet ? ` · ${L('res.petHidden', { n: skippedPet })}` : '') +
    (skippedVisa ? ` · ${L('res.visaHidden', { n: skippedVisa })}` : '');
  const from = trip.toHubKm > 40 ? L('res.fromHere', { hub: trip.departureHub, km: trip.toHubKm }) : L('res.fromHub', { hub: trip.departureHub });
  const hasBudget = state.data.results.some((r) => r.overBudget) || $('#maxBudget').value;

  $('#results').innerHTML = `
    <div class="results-head">
      <div>
        <h2>${L(list.length ? 'res.top' : 'res.none')}</h2>
        <p class="rate-note">${esc(rateNote())}</p>
        <p>${esc(from)} · ${esc(when)} · ${esc(L(trip.adults > 1 ? 'sum.adults' : 'sum.adults1', { n: trip.adults }))}${esc(kids)}${esc(skipped)}</p>
      </div>
      <div class="toolbar">
        <select id="sortBy" aria-label="${esc(L('res.sort'))}">
          ${['match', 'total', 'perPerson', 'travel', 'weather'].map((k) => `<option value="${k}">${esc(L(`sort.${k}`))}</option>`).join('')}
        </select>
        ${hasBudget ? `<label class="toggle"><input type="checkbox" id="withinBudget" ${state.withinBudget ? 'checked' : ''}/> ${esc(L('res.withinBudget'))}</label>` : ''}
        <a class="ghost-btn" href="#step1">${esc(L('res.edit'))}</a>
      </div>
    </div>
    ${
      list.length
        ? `<div class="segmented small view-switch" role="radiogroup" aria-label="${esc(L('view.label'))}">
        <label><input type="radio" name="view" value="list" ${state.view === 'list' ? 'checked' : ''}/> ${esc(L('view.list'))}</label>
        <label><input type="radio" name="view" value="map" ${state.view === 'map' ? 'checked' : ''}/> ${esc(L('view.map'))}</label>
      </div>`
        : ''
    }
    ${
      state.view === 'map' && list.length
        ? `<div id="resultsMap" class="results-map" role="region" aria-label="${esc(L('view.map'))}"><p class="map-msg">${esc(L('map.loading'))}</p></div><p class="map-note muted">${esc(L('map.note', { n: list.length }))}</p>`
        : `<div id="cards">${
            list.length ? list.slice(0, state.shown).map((r, i) => resultCard(r, i, trip)).join('') : `<p class="empty">${esc(L('res.empty'))}</p>`
          }</div>
    ${list.length > state.shown ? `<div class="more-wrap"><button type="button" class="ghost-btn" id="showMore">${esc(L('res.more', { n: Math.min(PAGE, list.length - state.shown) }))}</button></div>` : ''}`
    }`;
  $$('input[name=view]').forEach((r) =>
    r.addEventListener('change', () => {
      state.view = r.value;
      store(VIEW_KEY, state.view);
      renderResults();
    }),
  );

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
  if (state.view === 'map' && list.length) renderMap(list, trip);
  else list.slice(0, state.shown).forEach(wireCard);
}

function seasonPill(r, month) {
  const m = monthOf(month);
  const cls = { best: 'pill good', ok: 'pill', off: 'pill warn' }[r.season];
  return `<span class="${cls}">${esc(L(`season.${r.season}`, { month: m }))}</span>`;
}

function resultCard(r, i, trip) {
  const t = chosenTransport(r);
  const kids = r.perTraveller.filter((p) => p.kind !== 'adult');
  const mainLand = r.landscapes[0];
  const pills = [
    seasonPill(r, trip.month),
    ...r.festivals.map((f) => `<span class="pill good">🎉 ${esc(f.name)}</span>`),
    ...r.reasons
      .filter((x) => x !== L('why.festival', { name: r.festivals[0]?.name }) && x !== L('why.bestMonth', { month: monthOf(trip.month) }))
      .map((x) => `<span class="pill">${esc(x)}</span>`),
    r.overBudget ? `<span class="pill warn">${esc(L('res.over'))}</span>` : '',
    r.visa ? `<span class="pill ${r.visa.level <= 1 ? 'good' : r.visa.level >= 3 ? 'warn' : ''}">🛂 ${esc(r.visa.label)}</span>` : '',
    r.pet ? `<span class="pill ${{ easy: 'good', papers: '', prep: 'warn' }[r.pet.level]}">🐾 ${esc(L(`pet.short.${r.pet.level}`))}</span>` : '',
  ].join('');

  return `<article class="card result" id="res-${r.id}" style="animation-delay:${Math.min(i, 6) * 40}ms">
    <div class="band ${mainLand}">
      <div class="band-left">
        <span class="emoji" aria-hidden="true">${ICONS[mainLand] ?? '🧭'}</span>
        <div>
          <span class="rank">#${i + 1} · ${ICONS[r.region] ?? ''} ${esc(L(`region.${r.region}`))}</span>
          <h3>${esc(r.city)}</h3>
          <div class="where">${esc(r.country)}</div>
          ${!r.multi && r.weather ? `<div class="wx" title="${esc(weatherTitle(r.weather, trip.month))}">${weatherText(r.weather)}</div>` : ''}
          ${r.multi ? `<div class="wx">🧭 ${esc(L('multi.badge', { n: r.stops.length }))}</div>` : ''}
        </div>
      </div>
      <div class="ring" style="--p:${r.score}" title="${esc(L('res.matchTitle'))}"><span>${r.score}<small>${esc(L('res.match'))}</small></span></div>
    </div>
    <div class="result-body">
      ${r.multi ? routeHtml(r, trip) : `<p class="sum">${esc(r.summary)}</p>`}
      <div class="pills">${pills}</div>
      ${r.pet ? `<p class="pet-note">🐾 ${esc(r.pet.note)}</p>` : ''}
    </div>
    <div class="kpis">
      <div class="kpi main"><b data-total>${money(r.total)}</b><span>${esc(L('kpi.total', { days: trip.days }))}</span></div>
      <div class="kpi"><b data-pp>${money(r.perPerson)}</b><span>${esc(L('kpi.pp'))}</span></div>
      <div class="kpi"><b data-adult>${money(r.perAdult)}</b><span>${esc(L('kpi.adult'))}</span></div>
      ${kids.length ? `<div class="kpi"><b data-kids>${money(kids.reduce((s, k) => s + k.total, 0))}</b><span>${esc(L('kpi.kids', { ages: kids.map((k) => k.age).join(', ') }))}</span></div>` : ''}
      <div class="kpi"><b>${t.mode === 'train' ? '🚆' : '✈️'} ${hrs(t.hours)}</b><span>${esc(L(t.mode === 'train' ? 'kpi.train' : 'kpi.flight'))}</span></div>
    </div>
    <button type="button" class="expand" aria-expanded="false">${esc(L('res.expand'))} <span class="chev">▾</span></button>
    <div class="details" hidden>
      <div class="tabs" role="tablist">
        <button type="button" role="tab" aria-selected="true" data-tab="budget">${L('tab.budget')}</button>
        <button type="button" role="tab" aria-selected="false" data-tab="tours">${L('tab.tours')}</button>
        <button type="button" role="tab" aria-selected="false" data-tab="deals">${L('tab.deals')}</button>
        <button type="button" role="tab" aria-selected="false" data-tab="info">${L('tab.info')}</button>
      </div>
      <div class="panel" data-panel="budget">
        <div class="two-col">
          <div><h4>${esc(L('b.where'))}</h4><div data-breakdown>${breakdownHtml(r)}</div></div>
          <div><h4>${esc(L('b.per'))}</h4><ul data-travellers>${travellersHtml(r)}</ul></div>
        </div>
      </div>
      <div class="panel" data-panel="tours" hidden>
        <h4>${esc(L('tours.title'))} <span class="muted">${esc(L('tours.tick'))}</span></h4>
        <ul>${r.excursions
          .map(
            (x, xi) => `<li><label class="excursion">
              <input type="checkbox" data-ex="${xi}" ${x.suggested ? 'checked' : ''} />
              <span class="grow">${ICONS[x.kind] ?? ''} ${esc(x.name)}<br><span class="muted">${esc(L(`kind.${x.kind}`))} · ~${hrs(x.hours)} · ${esc(L('tours.perAdult', { price: money(x.pricePerAdult) }))}</span></span>
              <span class="num">${money(x.groupCost)}</span>
            </label></li>`,
          )
          .join('')}</ul>
      </div>
      <div class="panel" data-panel="deals" hidden>
        <ul>${r.deals
          .map((d) => `<li><div class="row"><b>${esc(d.title)}</b>${d.saving ? `<span class="saving">${esc(L('deal.save', { amount: money(d.saving) }))}</span>` : ''}</div><span class="muted">${esc(d.detail)}</span></li>`)
          .join('')}</ul>
      </div>
      <div class="panel" data-panel="info" hidden>
        <div class="two-col">
          <div>
            <h4>${esc(L('info.getting'))} <span class="muted">${esc(L('info.return'))}</span></h4>
            <ul>${r.transport.options
              .map(
                (o) => `<li class="row"><span>${L(o.mode === 'train' ? 'info.train' : 'info.flight')} · ~${hrs(o.hours)}<br><span class="muted">${esc(o.note)}${o.mode === r.transport.chosen ? ` · ${esc(L('info.inBudget'))}` : ''}</span></span><span class="num">${money(o.total)}</span></li>`,
              )
              .join('')}${(r.hops ?? [])
              .map((h) => `<li class="row"><span>${HOP_ICONS[h.mode]} ${esc(h.from)} → ${esc(h.to)} · ~${hrs(h.hours)}<br><span class="muted">${esc(L(`hop.${h.mode}`))} · ${h.km} km</span></span><span class="num">${money(h.total)}</span></li>`)
              .join('')}</ul>
            <h4>${esc(L('info.stay'))}</h4>
            <ul><li class="row"><span>${esc(L(r.stay.rooms > 1 ? 'info.rooms' : 'info.rooms1', { n: r.stay.rooms, nights: r.stay.nights }))}<br><span class="muted">${esc(r.stay.kind)}</span></span><span class="num">${esc(L('info.night', { price: money(r.stay.nightlyRate) }))}</span></li></ul>
          </div>
          <div>
            ${r.festivals.length ? `<h4>${esc(L('info.festivals'))}</h4><ul>${r.festivals.map((f) => `<li><b>🎉 ${esc(f.name)}</b><br><span class="muted">${esc(f.note)}</span></li>`).join('')}</ul>` : ''}
            <h4>${esc(L('info.best'))}</h4>
            <p class="muted" style="margin:0">${r.bestMonths.map(monthOf).join(', ')}</p>
          </div>
        </div>
      </div>
      <div class="links">
        <a class="ghost-btn" href="${esc(r.links.flights)}" target="_blank" rel="noopener">${L('link.flights')}</a>
        ${r.transport.options.some((o) => o.mode === 'train') ? `<a class="ghost-btn" href="${esc(r.links.train)}" target="_blank" rel="noopener">${L('link.trains')}</a>` : ''}
        ${
          r.multi
            ? r.stops.map((s) => `<a class="ghost-btn" href="${esc(s.links.hotels)}" target="_blank" rel="noopener">🏨 ${esc(s.city.replace(/\s*\(.*\)/, ''))}</a>`).join('')
            : `<a class="ghost-btn" href="${esc(r.links.hotels)}" target="_blank" rel="noopener">${L('link.hotels')}</a>`
        }
        <a class="ghost-btn" href="${esc(r.links.tours)}" target="_blank" rel="noopener">${L('link.tours')}</a>
      </div>
    </div>
  </article>`;
}

const HOP_ICONS = { ground: '🚆', ferry: '⛴️', flight: '✈️' };

// The stops of a multi-stop trip, with days, weather and how to get from one to the next.
function routeHtml(r, trip) {
  return `<ol class="route">${r.stops
    .map((s, i) => {
      const h = r.hops[i - 1];
      const hopLine = h ? `<li class="hop">${HOP_ICONS[h.mode]} ${esc(L(`hop.${h.mode}`))} · ~${hrs(h.hours)} · ${money(h.total)}</li>` : '';
      return `${hopLine}<li class="stop"><div class="stop-head"><b>${esc(s.city)}</b> <span class="muted">${esc(s.country)} · ${esc(L('sum.days', { n: s.days }))}</span></div>
        ${s.weather ? `<div class="stop-wx" title="${esc(weatherTitle(s.weather, trip.month))}">${weatherText(s.weather)}</div>` : ''}
        <p class="sum">${esc(s.summary)}</p></li>`;
    })
    .join('')}</ol>`;
}

function breakdownHtml(r) {
  const total = Object.values(r.breakdown).reduce((a, b) => a + b, 0) || 1;
  const parts = PARTS.filter((p) => p.key in r.breakdown);
  const bar = parts.map((p) => `<i style="width:${(r.breakdown[p.key] / total) * 100}%;background:${p.color}" title="${esc(L(`part.${p.key}`))}"></i>`).join('');
  const rows = parts.map((p) => `<li class="row"><span><span class="dot" style="background:${p.color}"></span>${esc(L(`part.${p.key}`))}</span><span class="num">${money(r.breakdown[p.key])}</span></li>`).join('');
  return `<div class="bar">${bar}</div><ul>${rows}<li class="row"><b>${esc(L('b.total'))}</b><b class="num">${money(r.total)}</b></li></ul>`;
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

// ---------- map ----------
// Leaflet (open source) and CARTO map tiles, loaded only when someone opens the map. The integrity
// hashes are those of the official Leaflet 1.9.4 files, so a changed copy is refused.
const VIEW_KEY = 'holidayscanner.view';
const LEAFLET = {
  css: { href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=' },
  js: { src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', integrity: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=' },
};
let leafletLoading = null;
let mapInstance = null;

function loadLeaflet() {
  if (window.L?.map) return Promise.resolve(window.L);
  leafletLoading ??= new Promise((ok, fail) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: LEAFLET.css.href, integrity: LEAFLET.css.integrity, crossOrigin: '' });
    const js = Object.assign(document.createElement('script'), { src: LEAFLET.js.src, integrity: LEAFLET.js.integrity, crossOrigin: '' });
    js.onload = () => (window.L?.map ? ok(window.L) : fail(new Error('no Leaflet')));
    js.onerror = () => fail(new Error('Leaflet did not load'));
    document.head.append(css, js);
  }).catch((err) => {
    leafletLoading = null; // try again next time, e.g. once back online
    throw err;
  });
  return leafletLoading;
}

const isDark = () =>
  document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const scoreColor = (score) => (score >= 80 ? 'var(--good)' : score >= 65 ? 'var(--accent-2)' : 'var(--warn)');

async function renderMap(list, trip) {
  const box = $('#resultsMap');
  let Lf;
  try {
    Lf = await loadLeaflet();
  } catch {
    if (box.isConnected) box.innerHTML = `<p class="map-msg">${esc(L('map.offline'))}</p>`;
    return;
  }
  if (!box.isConnected) return; // the results changed while Leaflet loaded
  mapInstance?.remove();
  box.innerHTML = '';
  const map = Lf.map(box, { scrollWheelZoom: false, worldCopyJump: true });
  mapInstance = map;
  // OpenStreetMap's own tiles (free with attribution); darkened with a CSS filter in dark mode.
  box.classList.toggle('dark', isDark());
  Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  const pin = (html, cls = '') => Lf.divIcon({ className: 'pin-wrap', html: `<span class="pin ${cls}">${html}</span>`, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] });
  if (trip.home?.lat != null) {
    Lf.marker([trip.home.lat, trip.home.lon], { icon: pin('🏠', 'home'), keyboard: false, title: L('map.home') }).addTo(map);
  }
  // Draw from the last result up, so the best ones end up on top.
  [...list].reverse().forEach((r) => {
    const rank = list.indexOf(r) + 1;
    const color = scoreColor(r.score);
    const popup = popupHtml(r, rank, trip);
    if (r.multi) {
      const line = r.stops.map((s) => [s.lat, s.lon]);
      Lf.polyline(line, { color: getComputedStyle(document.documentElement).getPropertyValue('--accent-2').trim() || '#0d6e8f', weight: 3, opacity: 0.75, dashArray: '6 6' }).addTo(map).bindPopup(popup);
      r.stops.forEach((s, si) => {
        const m = Lf.marker([s.lat, s.lon], { icon: pin(si === 0 ? rank : '•', si === 0 ? '' : 'stop'), title: s.city, zIndexOffset: (100 - rank) * 1000 });
        m.addTo(map).bindPopup(popup);
        m.getElement()?.querySelector('.pin')?.style.setProperty('--c', color);
      });
    } else {
      const m = Lf.marker([r.lat, r.lon], { icon: pin(rank), title: r.city, zIndexOffset: (100 - rank) * 1000 });
      m.addTo(map).bindPopup(popup);
      m.getElement()?.querySelector('.pin')?.style.setProperty('--c', color);
    }
  });
  // Frame the best results around the #1 pick (within ~3,500 km), so they are readable at once;
  // results further away are a zoom-out away.
  const coords = (r) => (r.multi ? r.stops.map((s) => [s.lat, s.lon]) : [[r.lat, r.lon]]);
  const [a] = coords(list[0]);
  const km = ([la1, lo1], [la2, lo2]) => {
    const rad = Math.PI / 180;
    const h = Math.sin(((la2 - la1) * rad) / 2) ** 2 + Math.cos(la1 * rad) * Math.cos(la2 * rad) * Math.sin(((lo2 - lo1) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const top = list.slice(0, 15).flatMap(coords).filter((p) => km(a, p) <= 3500);
  map.fitBounds(top, { padding: [30, 30], maxZoom: 7 });

  // "Details" in a popup: back to the list, open that result.
  map.on('popupopen', (e) => {
    e.popup.getElement()?.querySelector('[data-goto]')?.addEventListener('click', (ev) => {
      const id = ev.currentTarget.dataset.goto;
      const index = list.findIndex((x) => x.id === id);
      state.view = 'list';
      store(VIEW_KEY, state.view);
      state.shown = Math.max(state.shown, Math.ceil((index + 1) / PAGE) * PAGE);
      renderResults();
      const card = $(`#res-${CSS.escape(id)}`);
      if (card) {
        $('.expand', card).click();
        card.scrollIntoView({ block: 'start' });
      }
    });
  });
}

function popupHtml(r, rank, trip) {
  const route = r.multi
    ? `<ol class="pop-route">${r.stops.map((s) => `<li>${esc(s.city)} <span class="muted">· ${esc(L('sum.days', { n: s.days }))}</span></li>`).join('')}</ol>`
    : '';
  const wx = r.multi ? '' : r.weather ? `<div class="pop-wx">${weatherText(r.weather)}</div>` : '';
  return `<div class="pop">
    <div class="pop-rank">#${rank} · ${r.score} ${esc(L('res.match'))}</div>
    <b class="pop-title">${esc(r.city)}</b>
    <div class="muted">${esc(r.country)}</div>
    ${wx}${route}
    <div class="pop-price"><b>${money(r.perPerson)}</b> <span class="muted">${esc(L('kpi.pp'))}</span><br><span class="muted">${esc(L('kpi.total', { days: trip.days }))}: ${money(r.total)}</span></div>
    <button type="button" class="ghost-btn" data-goto="${esc(r.id)}">${esc(L('map.details'))}</button>
  </div>`;
}

// ---------- weather ----------
// Typical weather for the travel month comes with each result (src/data/climate.js, built from
// two years of real daily weather), so it shows instantly and works offline.
function weatherText(w) {
  const f = (c) => Math.round((c * 9) / 5 + 32);
  const temp = state.currency === 'USD' ? `${f(w.high)}° / ${f(w.low)}°F` : `${w.high}° / ${w.low}°C`;
  const sky = w.rainChance >= 50 ? '🌧️' : w.rainChance >= 25 ? '🌦️' : w.high >= 18 ? '☀️' : '⛅';
  const cold = w.high <= 5 ? ' 🥶' : w.high >= 36 ? ' 🥵' : '';
  return `${sky} ${temp}${cold} · ☔ ${L('wx.rain', { p: w.rainChance })}`;
}

function weatherTitle(w, month) {
  return L('wx.title', { month: monthOf(month), mm: w.rainMm });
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

init().catch((err) => {
  $('#formError').textContent = L('err.start', { msg: err.message });
});
