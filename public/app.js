const $ = (sel) => document.querySelector(sel);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const PARTS = [
  { key: 'transport', label: 'Getting there', color: 'var(--c1)' },
  { key: 'stay', label: 'Stay', color: 'var(--c2)' },
  { key: 'food', label: 'Food', color: 'var(--c3)' },
  { key: 'localTransport', label: 'Local transport', color: 'var(--c6)' },
  { key: 'excursions', label: 'Tours & excursions', color: 'var(--c4)' },
  { key: 'extras', label: 'Shopping & extras', color: 'var(--c5)' },
];
const STORAGE_KEY = 'holidayscanner.form.v1';

const state = { adults: 2, childAges: [], visited: [], results: null };
const eur = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// ---------- form setup ----------

async function init() {
  const meta = await fetch('/api/meta').then((r) => r.json());
  $('#origin').innerHTML = meta.origins.map((o) => `<option value="${o.id}">${esc(o.city)}, ${esc(o.country)}</option>`).join('');
  $('#month').innerHTML = MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
  $('#knownPlaces').innerHTML = meta.knownPlaces.map((p) => `<option value="${esc(p)}"></option>`).join('');
  $('#regions').innerHTML = meta.regions.map((l) => chip('region', l.id, l.label)).join('');
  $('#landscapes').innerHTML = meta.landscapes.map((l) => chip('landscape', l.id, l.label)).join('');
  $('#interests').innerHTML = meta.interests.map((l) => chip('interest', l.id, l.label)).join('');
  $('#styles').innerHTML = meta.styles
    .map((s) => `<label title="${esc(s.stay)}"><input type="radio" name="style" value="${s.id}" ${s.id === 'comfort' ? 'checked' : ''}/> ${esc(s.label)}</label>`)
    .join('');

  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 2);
  $('#start').min = today;
  $('#start').value = addDays(today, 60);
  $('#end').value = addDays(today, 67);
  $('#month').value = String(nextMonth.getMonth() + 1);

  restore();
  bind();
  renderChildren();
  renderVisited();
  syncDateMode();
}

function chip(name, value, label) {
  return `<label><input type="checkbox" name="${name}" value="${value}" /> ${esc(label)}</label>`;
}

function bind() {
  document.querySelectorAll('input[name=dateMode]').forEach((r) => r.addEventListener('change', syncDateMode));
  ['#start', '#end', '#days', '#month'].forEach((s) => $(s).addEventListener('input', syncDateMode));
  $('#start').addEventListener('change', () => {
    if ($('#end').value <= $('#start').value) $('#end').value = addDays($('#start').value, 7);
    $('#end').min = addDays($('#start').value, 1);
    syncDateMode();
  });

  document.querySelectorAll('[data-step]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.delta);
      if (btn.dataset.step === 'adults') state.adults = Math.min(9, Math.max(1, state.adults + delta));
      else if (delta > 0 && state.childAges.length < 8) state.childAges.push(8);
      else if (delta < 0) state.childAges.pop();
      renderChildren();
    }),
  );

  $('#visitedInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addVisited(e.target.value);
    } else if (e.key === 'Backspace' && !e.target.value && state.visited.length) {
      state.visited.pop();
      renderVisited();
    }
  });
  $('#visitedInput').addEventListener('change', (e) => {
    // Picking from the datalist fires "change" without Enter.
    if ([...$('#knownPlaces').options].some((o) => o.value === e.target.value)) addVisited(e.target.value);
  });
  $('#visitedInput').addEventListener('blur', (e) => addVisited(e.target.value));

  $('#planner').addEventListener('submit', onSubmit);
}

function addVisited(raw) {
  const v = raw.trim().replace(/,$/, '');
  $('#visitedInput').value = '';
  if (v && !state.visited.some((x) => x.toLowerCase() === v.toLowerCase())) state.visited.push(v);
  renderVisited();
}

function renderVisited() {
  const box = $('#visitedTags');
  box.querySelectorAll('.tag').forEach((t) => t.remove());
  state.visited.forEach((v, i) => {
    const el = document.createElement('span');
    el.className = 'tag';
    el.innerHTML = `${esc(v)} <button type="button" aria-label="Remove ${esc(v)}">×</button>`;
    el.querySelector('button').addEventListener('click', () => {
      state.visited.splice(i, 1);
      renderVisited();
    });
    box.insertBefore(el, $('#visitedInput'));
  });
}

function renderChildren() {
  $('#adults').textContent = state.adults;
  $('#children').textContent = state.childAges.length;
  $('#childAges').innerHTML = state.childAges
    .map(
      (age, i) => `<label>Child ${i + 1} age
        <select data-child="${i}">${Array.from({ length: 18 }, (_, a) => `<option value="${a}" ${a === age ? 'selected' : ''}>${a === 0 ? 'under 1' : a}</option>`).join('')}</select>
      </label>`,
    )
    .join('');
  document.querySelectorAll('[data-child]').forEach((s) =>
    s.addEventListener('change', () => {
      state.childAges[Number(s.dataset.child)] = Number(s.value);
    }),
  );
}

function dateMode() {
  return document.querySelector('input[name=dateMode]:checked').value;
}

function syncDateMode() {
  const exact = dateMode() === 'exact';
  $('#exactDates').hidden = !exact;
  $('#flexDates').hidden = exact;
  let text = '';
  if (exact && $('#start').value && $('#end').value) {
    const nights = Math.round((new Date($('#end').value) - new Date($('#start').value)) / 86400000);
    text = nights > 0 ? `${nights + 1} days, ${nights} nights` : 'The return date must be after the departure.';
  } else if (!exact) {
    const d = Number($('#days').value);
    text = d >= 2 ? `${d} days, ${d - 1} nights, sometime in ${MONTHS[$('#month').value - 1]}` : '';
  }
  $('#tripLength').textContent = text;
}

function checked(name) {
  return [...document.querySelectorAll(`input[name=${name}]:checked`)].map((i) => i.value);
}

function collect() {
  const exact = dateMode() === 'exact';
  return {
    origin: $('#origin').value,
    dates: exact
      ? { mode: 'exact', start: $('#start').value, end: $('#end').value }
      : { mode: 'flexible', month: Number($('#month').value), days: Number($('#days').value) },
    adults: state.adults,
    childAges: state.childAges,
    visited: state.visited,
    visitedMode: checked('visitedMode')[0],
    regions: checked('region'),
    landscapes: checked('landscape'),
    interests: checked('interest'),
    style: checked('style')[0],
    transport: checked('transport')[0],
    maxBudgetPerPerson: $('#maxBudget').value ? Number($('#maxBudget').value) : null,
  };
}

// Remember the last search in this browser so a reload keeps it.
function save(req) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(req));
  } catch {
    /* storage unavailable: fine */
  }
}

function restore() {
  let req;
  try {
    req = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return;
  }
  if (!req) return;
  if (req.origin) $('#origin').value = req.origin;
  state.adults = req.adults ?? state.adults;
  state.childAges = req.childAges ?? [];
  state.visited = req.visited ?? [];
  const setRadio = (name, v) => v && document.querySelector(`input[name=${name}][value="${v}"]`)?.click();
  setRadio('dateMode', req.dates?.mode);
  if (req.dates?.mode === 'flexible') {
    $('#month').value = String(req.dates.month);
    $('#days').value = String(req.dates.days);
  } else if (req.dates?.start && req.dates.start >= $('#start').min) {
    $('#start').value = req.dates.start;
    $('#end').value = req.dates.end;
  }
  setRadio('visitedMode', req.visitedMode);
  setRadio('style', req.style);
  setRadio('transport', req.transport);
  for (const v of req.regions ?? []) document.querySelector(`input[name=region][value="${v}"]`)?.click();
  for (const v of req.landscapes ?? []) document.querySelector(`input[name=landscape][value="${v}"]`)?.click();
  for (const v of req.interests ?? []) document.querySelector(`input[name=interest][value="${v}"]`)?.click();
  if (req.maxBudgetPerPerson) $('#maxBudget').value = req.maxBudgetPerPerson;
}

// ---------- search ----------

async function onSubmit(e) {
  e.preventDefault();
  addVisited($('#visitedInput').value);
  const req = collect();
  $('#formError').textContent = '';
  $('#submit').disabled = true;
  $('#submit').textContent = 'Scanning…';
  try {
    const res = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Search failed.');
    save(req);
    state.results = data;
    renderResults(data);
    $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    $('#formError').textContent = err.message;
  } finally {
    $('#submit').disabled = false;
    $('#submit').textContent = 'Find my holiday';
  }
}

// ---------- results ----------

function travellersText(trip) {
  const a = `${trip.adults} adult${trip.adults > 1 ? 's' : ''}`;
  return trip.children ? `${a} and ${trip.children} child${trip.children > 1 ? 'ren' : ''}` : a;
}

function renderResults(data) {
  const { trip, results } = data;
  const when = trip.flexible
    ? `${trip.days} days in ${MONTHS[trip.month - 1]} (priced from ${fmtDate(trip.start)})`
    : `${fmtDate(trip.start)} – ${fmtDate(trip.end)}, ${trip.days} days`;
  const head = `<div class="summary">
      <h2>${results.length} holidays for you</h2>
      <p>From ${esc(trip.origin)} · ${when} · ${travellersText(trip)}${data.skippedVisited ? ` · ${data.skippedVisited} place${data.skippedVisited > 1 ? 's' : ''} you have visited left out` : ''}</p>
    </div>`;
  if (!results.length) {
    $('#results').innerHTML = head + `<p class="empty">Nothing matched. Try fewer filters or another month.</p>`;
    return;
  }
  $('#results').innerHTML = head + results.map((r, i) => resultCard(r, i, trip)).join('');
  results.forEach((r, i) => wireExcursions(r, i));
}

function resultCard(r, i, trip) {
  const t = r.transport.options.find((o) => o.mode === r.transport.chosen);
  const pills = [
    `<span class="pill ${r.season === 'best' ? 'good' : r.season === 'off' ? 'warn' : ''}">${seasonText(r, trip.month)}</span>`,
    ...r.festivals.map((f) => `<span class="pill good">🎉 ${esc(f.name)}</span>`),
    ...r.reasons.filter((x) => !x.startsWith('Festival') && !x.includes('best months')).map((x) => `<span class="pill">${esc(x)}</span>`),
    r.overBudget ? `<span class="pill warn">Over your budget</span>` : '',
  ].join('');

  return `<article class="card result" id="r${i}">
    <div class="result-head">
      <div>
        <h3>${i + 1}. ${esc(r.city)} <span class="country">${esc(r.country)}</span></h3>
        <p class="sum">${esc(r.summary)}</p>
        <div class="pills">${pills}</div>
      </div>
      <div class="score"><b>${r.score}</b><span>match</span></div>
    </div>

    <div class="money">
      <div><b data-total>${eur.format(r.total)}</b><span>Whole trip, ${trip.days} days</span></div>
      <div><b data-pp>${eur.format(r.perPerson)}</b><span>Average per person</span></div>
      <div><b data-adult>${eur.format(r.perAdult)}</b><span>Per adult</span></div>
      ${childSummary(r)}
      <div><b>${t.mode === 'train' ? '🚆' : '✈️'} ${t.hours} h</b><span>${t.mode === 'train' ? 'Train' : 'Flight'} each way</span></div>
    </div>

    <details class="more">
      <summary>Budget, deals, tours and festivals</summary>
      <div class="body">
        <div>
          <h4>Where the money goes</h4>
          <div data-breakdown>${breakdownHtml(r)}</div>
          <h4 style="margin-top:16px">Per traveller</h4>
          <ul data-travellers>${travellersHtml(r)}</ul>
        </div>
        <div>
          <h4>Getting there <span class="muted">(return, all travellers)</span></h4>
          <ul>${r.transport.options
            .map(
              (o) => `<li class="row"><span>${o.mode === 'train' ? '🚆 Train' : '✈️ Flight'} · ~${o.hours} h · ${esc(o.note)}${o.mode === r.transport.chosen ? ' <b>(in budget)</b>' : ''}</span><span class="num">${eur.format(o.total)}</span></li>`,
            )
            .join('')}</ul>
          <h4 style="margin-top:16px">Stay</h4>
          <ul><li class="row"><span>${r.stay.rooms} room${r.stay.rooms > 1 ? 's' : ''} × ${r.stay.nights} nights, ${esc(r.stay.kind)}</span><span class="num">${eur.format(r.stay.nightlyRate)}/night</span></li></ul>
          ${
            r.festivals.length
              ? `<h4 style="margin-top:16px">Festivals while you are there</h4><ul>${r.festivals.map((f) => `<li><b>${esc(f.name)}</b><br><span class="muted">${esc(f.note)}</span></li>`).join('')}</ul>`
              : ''
          }
          <h4 style="margin-top:16px">Best months</h4>
          <p class="muted" style="margin:0">${r.bestMonths.map((m) => MONTHS[m - 1]).join(', ')}</p>
        </div>
        <div>
          <h4>Tours & excursions <span class="muted">(tick to add)</span></h4>
          <ul>${r.excursions
            .map(
              (x, xi) => `<li><label class="excursion">
                <input type="checkbox" data-ex="${xi}" ${x.suggested ? 'checked' : ''} />
                <span class="grow">${esc(x.name)}<br><span class="muted">${esc(x.kind)} · ~${x.hours} h · ${eur.format(x.pricePerAdult)} per adult</span></span>
                <span class="num">${eur.format(x.groupCost)}</span>
              </label></li>`,
            )
            .join('')}</ul>
        </div>
        <div>
          <h4>Deals & ways to save</h4>
          <ul>${r.deals
            .map(
              (d) => `<li><b>${esc(d.title)}</b>${d.saving ? ` <span class="saving">save ~${eur.format(d.saving)}</span>` : ''}<br><span class="muted">${esc(d.detail)}</span></li>`,
            )
            .join('')}</ul>
        </div>
      </div>
      <div class="links">
        <a class="button ghost" href="${esc(r.links.flights)}" target="_blank" rel="noopener">Live flight prices</a>
        ${r.transport.options.some((o) => o.mode === 'train') ? `<a class="button ghost" href="${esc(r.links.train)}" target="_blank" rel="noopener">Train tickets</a>` : ''}
        <a class="button ghost" href="${esc(r.links.hotels)}" target="_blank" rel="noopener">Hotels for your dates</a>
        <a class="button ghost" href="${esc(r.links.tours)}" target="_blank" rel="noopener">Book tours</a>
      </div>
    </details>
  </article>`;
}

function seasonText(r, month) {
  const m = MONTHS[month - 1];
  if (r.season === 'best') return `☀️ ${m} is ideal`;
  if (r.season === 'ok') return `${m} is fine`;
  return `${m} is off-season`;
}

function childSummary(r) {
  const kids = r.perTraveller.filter((p) => p.kind !== 'adult');
  if (!kids.length) return '';
  const ages = kids.map((k) => k.age).join(', ');
  const total = kids.reduce((s, k) => s + k.total, 0);
  return `<div><b data-kids>${eur.format(total)}</b><span>All children (age ${ages})</span></div>`;
}

function breakdownHtml(r) {
  const total = Object.values(r.breakdown).reduce((a, b) => a + b, 0) || 1;
  const bar = PARTS.map((p) => `<i style="width:${(r.breakdown[p.key] / total) * 100}%;background:${p.color}" title="${p.label}"></i>`).join('');
  const rows = PARTS.map(
    (p) => `<li class="row"><span><span class="legend"><span><i style="background:${p.color}"></i>${p.label}</span></span></span><span class="num">${eur.format(r.breakdown[p.key])}</span></li>`,
  ).join('');
  return `<div class="bar">${bar}</div><ul>${rows}<li class="row"><b>Total</b><b class="num">${eur.format(r.total)}</b></li></ul>`;
}

function travellersHtml(r) {
  return r.perTraveller.map((p) => `<li class="row"><span>${esc(p.label)}</span><span class="num">${eur.format(p.total)}</span></li>`).join('');
}

// Ticking an excursion changes the excursion line and every total that includes it.
const EXCURSION_SHARE = { adult: 1, teen: 1, child: 0.5, infant: 0 };

function wireExcursions(r, i) {
  const card = $(`#r${i}`);
  const base = {
    breakdown: { ...r.breakdown },
    perTraveller: r.perTraveller.map((p) => ({ ...p, parts: { ...p.parts } })),
  };
  card.querySelectorAll('[data-ex]').forEach((box) =>
    box.addEventListener('change', () => {
      const chosen = [...card.querySelectorAll('[data-ex]:checked')].map((b) => r.excursions[Number(b.dataset.ex)]);
      r.perTraveller = base.perTraveller.map((p) => {
        const ex = Math.round(chosen.reduce((s, x) => s + x.pricePerAdult * EXCURSION_SHARE[p.kind], 0));
        return { ...p, total: p.total - p.parts.excursions + ex, parts: { ...p.parts, excursions: ex } };
      });
      r.breakdown = { ...base.breakdown, excursions: r.perTraveller.reduce((s, p) => s + p.parts.excursions, 0) };
      r.total = Object.values(r.breakdown).reduce((a, b) => a + b, 0);
      r.perPerson = Math.round(r.total / r.perTraveller.length);
      r.perAdult = r.perTraveller.find((p) => p.kind === 'adult').total;
      card.querySelector('[data-total]').textContent = eur.format(r.total);
      card.querySelector('[data-pp]').textContent = eur.format(r.perPerson);
      card.querySelector('[data-adult]').textContent = eur.format(r.perAdult);
      const kids = card.querySelector('[data-kids]');
      if (kids) kids.textContent = eur.format(r.perTraveller.filter((p) => p.kind !== 'adult').reduce((s, k) => s + k.total, 0));
      card.querySelector('[data-breakdown]').innerHTML = breakdownHtml(r);
      card.querySelector('[data-travellers]').innerHTML = travellersHtml(r);
    }),
  );
}

init().catch((err) => {
  $('#formError').textContent = `Could not load the planner: ${err.message}`;
});
