// Multi-country itinerary builder. State lives in the store so it survives navigation.
import { $, $$, esc, fmtDate, today, addDays, toast } from './util.js';
import { load, update, newTrip } from './store.js';
import { CITIES, COUNTRIES, cityBySlug } from './data/destinations.js';
import { PRODUCTS, productById } from './data/products.js';
import { MODES, SERVICE_TYPES, ROOMS, newStop, newService, paxOf, schedule, days, setNights, moveStop, duplicateDay, setArrival, setDeparture, tripLines, totalNights, openItems } from './trip.js';
import { initChrome, priceTable } from './portal-common.js';
import { prepare } from './core.js';

const app = $('#app');
let undo = null;
const opt = (v, t, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`;
const cityOptions = (cur) => `<option value="">Choose a city</option>${COUNTRIES.map((c) => `<optgroup label="${c.name}">${c.cities.map((x) => opt(x.slug, x.name, cur)).join('')}</optgroup>`).join('')}`;
const field = (key, label, html) => `<div class="field"><label for="${key}">${label}</label>${html}</div>`;

/* samples */
function sample(kind) {
  const t = newTrip();
  t.startDate = addDays(today(), 150);
  if (kind === 'group') {
    Object.assign(t, { title: 'Autumn group, 35 travellers', adults: 35 });
    t.stops = [['london', 3], ['paris', 3], ['lucerne', 2]].map(([c, n], i) => {
      const s = newStop(c, n);
      Object.assign(s, { rooms: { single: 1, double: 0, twin: 17, triple: 0 }, hotelId: `h-${c}-group`, stars: '3', meals: 'Breakfast and dinner', mode: i ? 'Coach' : 'To be advised' });
      s.services = [newService(0, 'transfer', 'Arrival transfer, coach', `t-${c}-coach`), newService(1, 'guide', `Local guide, ${cityBySlug(c).name}`, `g-${c}`), newService(1, 'vehicle', 'Touring coach, 49 seats', 'v-coach-49')];
      return s;
    });
  } else {
    Object.assign(t, { title: 'Grand European journey', adults: 2 });
    const route = [['london', 2], ['paris', 3], ['zurich', 1], ['lucerne', 2], ['milan', 1], ['venice', 2], ['rome', 3]];
    t.stops = route.map(([c, n], i) => Object.assign(newStop(c, n), { mode: i ? 'Rail' : 'To be advised' }));
    t.stops[0].services = [newService(0, 'transfer', 'Arrival transfer, premium van', 't-london-mercedes-benz-v-class')];
  }
  return t;
}
function fromRoute(route, nights) {
  const t = newTrip();
  const cities = route.split(',').filter(cityBySlug);
  const total = Math.max(+nights || cities.length * 2, cities.length);
  t.stops = cities.map((c, i) => newStop(c, Math.floor(total / cities.length) + (i < total % cities.length ? 1 : 0)));
  t.title = cities.map((c) => cityBySlug(c).name).join(', ');
  return t;
}
function handleParams() {
  const p = new URLSearchParams(location.search);
  if (![...p.keys()].length) return;
  const s = load();
  const replacement = p.get('sample') ? sample(p.get('sample')) : p.get('route') ? fromRoute(p.get('route'), p.get('nights')) : null;
  if (replacement?.stops.length) {
    if (s.trip.stops.length) undo = { trip: s.trip, text: 'Your previous itinerary was replaced.' };
    update((st) => { st.trip = replacement; });
  } else if (cityBySlug(p.get('add'))) update((st) => { st.trip.stops.push(newStop(p.get('add'))); });
  history.replaceState(null, '', location.pathname);
}

/* rendering */
const serviceRow = (s, x) => {
  const label = SERVICE_TYPES.find(([k]) => k === x.type)?.[1] || x.type;
  return `<li><span>${esc(x.label)}<small>${label} · to be confirmed</small></span><button class="icon-btn" data-act="remove-service" data-stop="${s.id}" data-id="${x.id}" aria-label="Remove ${esc(x.label)}">×</button></li>`;
};

const dayBlock = (s, d) => `<div class="day"><div class="day-head"><h3>Day ${d.number} <span class="meta">${d.date ? fmtDate(d.date) : ''}${d.index >= s.nights ? ' · departure' : ''}</span></h3>
  ${d.index < s.nights ? `<button class="textbtn" data-act="dup" data-stop="${s.id}" data-day="${d.index}" data-fk="dup-${s.id}-${d.index}">Duplicate day</button>` : ''}</div>
  <ul class="day-services">${d.services.map((x) => serviceRow(s, x)).join('')}</ul>
  <form class="day-add" data-stop="${s.id}" data-day="${d.index}"><select name="type" aria-label="Service type, day ${d.number}" data-fk="type-${s.id}-${d.index}">${SERVICE_TYPES.map(([k, t]) => opt(k, t, 'transfer')).join('')}</select>
  <input name="label" list="dl-${s.city}" placeholder="Choose an option or type a request" aria-label="Service detail, day ${d.number}" data-fk="label-${s.id}-${d.index}" autocomplete="off"><button class="btn btn-sm btn-line">Add</button></form></div>`;

const stopBlock = (s, i, all, dayList) => {
  const c = cityBySlug(s.city);
  const hotels = PRODUCTS.filter((p) => p.type === 'hotel' && p.city === s.city);
  const leg = i ? `<div class="leg"><label for="mode-${s.id}">${cityBySlug(all[i - 1].city).name} → ${c.name}</label><select id="mode-${s.id}" data-fk="mode-${s.id}" data-stop="${s.id}" data-prop="mode">${MODES.map((m) => opt(m, m, s.mode)).join('')}</select></div>` : '';
  return `${leg}<section class="stop" data-stop="${s.id}" data-i="${i}" aria-label="${c.name}, stop ${i + 1}">
  <header><h2 draggable="true" title="Drag to reorder">${i + 1}. ${c.name}</h2><div class="stop-tools">
    <button class="icon-btn" data-act="up" data-i="${i}" data-fk="up-${s.id}" aria-label="Move ${c.name} earlier" ${i ? '' : 'disabled'}>↑</button>
    <button class="icon-btn" data-act="down" data-i="${i}" data-fk="down-${s.id}" aria-label="Move ${c.name} later" ${i < all.length - 1 ? '' : 'disabled'}>↓</button>
    <button class="textbtn danger" data-act="remove-stop" data-i="${i}">Remove city</button></div></header>
  <div class="stop-grid">
    ${field(`arr-${s.id}`, 'Arrive', `<input type="date" id="arr-${s.id}" data-fk="arr-${s.id}" data-i="${i}" data-date="arrive" value="${s.arrive}" data-future>`)}
    ${field(`dep-${s.id}`, 'Depart', `<input type="date" id="dep-${s.id}" data-fk="dep-${s.id}" data-i="${i}" data-date="depart" value="${s.depart}" min="${s.arrive ? addDays(s.arrive, 1) : ''}" ${s.arrive ? '' : 'disabled'}>`)}
    ${field(`n-${s.id}`, 'Nights', `<input type="number" id="n-${s.id}" data-fk="n-${s.id}" data-i="${i}" data-nights min="1" max="30" value="${s.nights}">`)}
    ${field(`m-${s.id}`, 'Meals', `<select id="m-${s.id}" data-fk="m-${s.id}" data-stop="${s.id}" data-prop="meals">${['Breakfast only', 'Breakfast and dinner', 'Full board', 'Room only', 'Indian meals requested', 'Jain meals requested'].map((m) => opt(m, m, s.meals)).join('')}</select>`)}
  </div>
  <details data-key="hotel-${s.id}"><summary>Hotel and rooms · ${s.hotelId ? esc(productById(s.hotelId)?.name) : `${s.stars}-star to be proposed`} · ${ROOMS.filter((r) => s.rooms[r]).map((r) => `${s.rooms[r]} ${r}`).join(', ') || 'no rooms'}</summary><div class="details-body">
    <div class="rooms">${ROOMS.map((r) => field(`${r}-${s.id}`, `${r[0].toUpperCase() + r.slice(1)} rooms`, `<input type="number" id="${r}-${s.id}" data-fk="${r}-${s.id}" data-stop="${s.id}" data-room="${r}" min="0" max="200" value="${s.rooms[r]}">`)).join('')}</div>
    <div class="fields">${field(`st-${s.id}`, 'Preferred category', `<select id="st-${s.id}" data-fk="st-${s.id}" data-stop="${s.id}" data-prop="stars">${['3', '4', '5'].map((x) => opt(x, `${x}-star`, s.stars)).join('')}</select>`)}
    ${field(`h-${s.id}`, 'Hotel', `<select id="h-${s.id}" data-fk="h-${s.id}" data-stop="${s.id}" data-prop="hotelId">${opt('', 'Ask our team to propose', s.hotelId)}${hotels.map((h) => opt(h.id, `${h.name} (${h.stars}-star, sample)`, s.hotelId)).join('')}</select>`)}</div></div></details>
  <details data-key="days-${s.id}" open><summary>Days and services</summary>${dayList.filter((d) => d.stopId === s.id).map((d) => dayBlock(s, d)).join('')}</details>
  <details data-key="notes-${s.id}"><summary>Notes${s.notes ? ' · added' : ''}</summary><div class="details-body"><label class="sr" for="note-${s.id}">Notes for ${c.name}</label><textarea id="note-${s.id}" data-fk="note-${s.id}" data-stop="${s.id}" data-prop="notes" rows="3">${esc(s.notes)}</textarea></div></details>
  <datalist id="dl-${s.city}">${PRODUCTS.filter((p) => (p.city === s.city && ['transfer', 'tour', 'attraction', 'guide'].includes(p.type)) || p.type === 'vehicle').map((p) => `<option value="${esc(p.name)}"></option>`).join('')}</datalist>
  </section>`;
};

const timeline = (trip, list) => `<section class="panel-box" id="timeline"><h2>Programme timeline</h2><ol class="timeline">${list.map((d) => {
  const stop = trip.stops.find((s) => s.id === d.stopId);
  return `<li><h4>Day ${d.number} · ${cityBySlug(d.city).name}</h4><p class="meta">${d.date ? fmtDate(d.date) : 'Date to be set'} · Overnight: ${esc(d.overnight)}</p>
  ${d.travel ? `<p><strong>Travel:</strong> ${cityBySlug(d.travel.from).name} to ${cityBySlug(d.travel.to).name}, ${esc(d.travel.mode)}</p>` : ''}
  ${d.services.length ? `<p><strong>Services:</strong> ${d.services.map((x) => esc(x.label)).join('; ')}</p>` : '<p class="meta">At leisure</p>'}
  ${d.index === 0 && stop.notes ? `<p><strong>Notes:</strong> ${esc(stop.notes)}</p>` : ''}</li>`;
}).join('')}</ol></section>`;

function render() {
  const s = load();
  const trip = s.trip;
  const open = Object.fromEntries($$('details[data-key]', app).map((d) => [d.dataset.key, d.open]));
  const focus = document.activeElement?.dataset?.fk;
  const sched = schedule(trip);
  const list = days(trip);
  const unresolved = openItems(trip);
  app.innerHTML = `${undo ? `<div class="notice row-between">${esc(undo.text)} <button class="btn btn-sm btn-line" data-act="undo">Undo</button></div>` : ''}
  <div class="builder"><div class="stack">
    <section class="panel-box"><div class="trip-setup">
      ${field('t-title', 'Programme name', `<input id="t-title" data-fk="t-title" data-trip="title" value="${esc(trip.title)}" placeholder="e.g. Sharma family, May">`)}
      ${field('t-start', 'Arrival date', `<input type="date" id="t-start" data-fk="t-start" data-trip="startDate" data-future value="${trip.startDate}">`)}
      ${field('t-adults', 'Adults', `<input type="number" id="t-adults" data-fk="t-adults" data-trip="adults" min="1" max="500" value="${trip.adults}">`)}
      ${field('t-children', 'Children', `<input type="number" id="t-children" data-fk="t-children" data-trip="children" min="0" max="200" value="${trip.children}">`)}
    </div></section>
    <form class="panel-box addbar" data-add-city>${field('add-city', 'Add a destination', `<select id="add-city" name="city" data-fk="add-city">${cityOptions('')}</select>`)}<button class="btn">Add city</button></form>
    ${trip.stops.length ? `<div>${sched.map((st, i) => stopBlock(st, i, sched, list)).join('')}</div>${timeline(trip, list)}`
    : `<div class="empty"><h2>Start your route</h2><p>Add the first city above, or load an example to see how it works.</p><div class="btns" style="justify-content:center"><button class="btn btn-line" data-act="sample" data-kind="grand">London to Rome example</button><button class="btn btn-line" data-act="sample" data-kind="group">35-passenger group example</button></div></div>`}
    ${trip.stops.length ? '<div class="sticky-actions"><a class="btn btn-line" href="#summary">Summary</a><a class="btn btn-accent" href="/partners/enquiry/">Review enquiry</a></div>' : ''}
  </div>
  <aside class="panel-box summary" id="summary" aria-label="Trip summary"><h2>Trip summary</h2>
    <dl><div><dt>Route</dt><dd>${trip.stops.map((x) => cityBySlug(x.city).name).join(' → ') || '—'}</dd></div>
    <div><dt>Duration</dt><dd>${totalNights(trip)} nights${trip.stops.length ? `, ${list.length} days` : ''}</dd></div>
    <div><dt>Dates</dt><dd>${trip.startDate && trip.stops.length ? `${fmtDate(trip.startDate)} to ${fmtDate(sched.at(-1).depart)}` : 'To be set'}</dd></div>
    <div><dt>Travellers</dt><dd>${paxOf(trip)}</dd></div>
    <div><dt>Services added</dt><dd>${trip.stops.reduce((n, x) => n + x.services.length, 0)}</dd></div></dl>
    ${trip.stops.length && unresolved.length ? `<div class="notice warn"><strong>Unconfirmed requirements</strong><ul class="ticks">${unresolved.slice(0, 8).map((u) => `<li>${esc(u)}</li>`).join('')}</ul>${unresolved.length > 8 ? `<p>and ${unresolved.length - 8} more</p>` : ''}</div>` : ''}
    <a class="btn btn-accent" href="/partners/enquiry/" style="width:100%">Review and submit</a>
    <p class="hint">Saved in this browser. Nothing is booked.</p>
    ${trip.stops.length ? `<button class="textbtn danger" data-act="clear">Clear itinerary</button>` : ''}
  </aside></div>
  ${trip.stops.length ? `<section class="panel-box" style="margin-top:24px"><h2>Price summary</h2>${priceTable(tripLines(trip), s.currency, { markup: s.markup })}</section>` : ''}`;
  prepare(app);
  $$('details[data-key]', app).forEach((d) => { if (d.dataset.key in open) d.open = open[d.dataset.key]; });
  if (focus) $(`[data-fk="${focus}"]`, app)?.focus({ preventScroll: true });
}

const change = (fn) => { undo = null; update((s) => fn(s.trip)); render(); };
const stopOf = (trip, id) => trip.stops.find((x) => x.id === id);

app.addEventListener('change', (e) => {
  const el = e.target;
  const d = el.dataset;
  if (d.trip) {
    if (d.trip === 'startDate' && el.value && el.value < today()) { toast('The arrival date cannot be in the past.'); return render(); }
    return change((t) => { t[d.trip] = el.type === 'number' ? Math.max(+el.min, Math.round(+el.value) || 0) : el.value; });
  }
  if (d.prop) return change((t) => { stopOf(t, d.stop)[d.prop] = el.value; });
  if (d.room) return change((t) => { stopOf(t, d.stop).rooms[d.room] = Math.max(0, Math.round(+el.value) || 0); });
  if ('nights' in d) return change((t) => setNights(t, +d.i, el.value));
  if (d.date) {
    let ok = true;
    change((t) => { ok = Boolean(el.value) && el.value >= today() && (d.date === 'arrive' ? setArrival(t, +d.i, el.value) : setDeparture(t, +d.i, el.value)); });
    if (!ok) toast(d.date === 'arrive' ? 'Arrival must be at least one night after the previous city’s arrival.' : 'Departure must be after arrival.');
  }
});

app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if ('addCity' in form.dataset) {
    const city = form.elements.city.value;
    if (!city) { toast('Choose a city to add.'); return; }
    change((t) => { t.stops.push(newStop(city)); });
  } else if (form.dataset.stop) {
    const typed = form.elements.label.value.trim();
    if (!typed) { toast('Describe the service first.'); form.elements.label.focus(); return; }
    change((t) => {
      const stop = stopOf(t, form.dataset.stop);
      const match = PRODUCTS.find((p) => p.name === typed && (p.city === stop.city || p.type === 'vehicle'));
      stop.services.push(newService(+form.dataset.day, match ? match.type : form.elements.type.value, typed, match?.id));
    });
  }
});

app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, i, stop, id, day, kind } = b.dataset;
  if (act === 'undo') { const prev = undo.trip; undo = null; update((s) => { s.trip = prev; }); render(); return; }
  if (act === 'remove-stop' || act === 'clear') {
    const before = structuredClone(load().trip);
    change((t) => { if (act === 'clear') Object.assign(t, newTrip()); else t.stops.splice(+i, 1); });
    undo = { trip: before, text: act === 'clear' ? 'Itinerary cleared.' : 'City removed.' }; render(); return;
  }
  if (act === 'up') change((t) => moveStop(t, +i, +i - 1));
  if (act === 'down') change((t) => moveStop(t, +i, +i + 1));
  if (act === 'dup') change((t) => duplicateDay(t, stop, +day));
  if (act === 'remove-service') change((t) => { const s = stopOf(t, stop); s.services = s.services.filter((x) => x.id !== id); });
  if (act === 'sample') change((t) => Object.assign(t, sample(kind)));
});

/* drag to reorder (the arrow buttons are the keyboard and touch equivalent) */
let dragFrom = null;
app.addEventListener('dragstart', (e) => { const s = e.target.closest?.('.stop'); if (!s) return; dragFrom = +s.dataset.i; s.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s.dataset.i); });
app.addEventListener('dragover', (e) => { const s = e.target.closest('.stop'); if (s && dragFrom !== null) { e.preventDefault(); $$('.stop.over', app).forEach((x) => x.classList.remove('over')); s.classList.add('over'); } });
app.addEventListener('drop', (e) => { const s = e.target.closest('.stop'); if (s && dragFrom !== null) { e.preventDefault(); const from = dragFrom; dragFrom = null; change((t) => moveStop(t, from, +s.dataset.i)); } });
app.addEventListener('dragend', () => { dragFrom = null; $$('.stop', app).forEach((x) => x.classList.remove('dragging', 'over')); });

initChrome(render);
handleParams();
render();
