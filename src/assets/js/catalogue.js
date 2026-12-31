// Agent product search: destinations, hotels, transport and experiences.
import { $, $$, esc, money, imgSrc, today, diffDays, addDays, toast, validate } from './util.js';
import { load, update, addToBasket } from './store.js';
import { CITIES, REGIONS, COUNTRIES, cityBySlug } from './data/destinations.js';
import { productById, searchProducts } from './data/products.js';
import { newService, newStop } from './trip.js';
import { initChrome } from './portal-common.js';
import { prepare } from './core.js';

const app = $('#app');
const page = app.dataset.page;
const params = new URLSearchParams(location.search);
const TABS = {
  hotels: [['hotel', 'Hotels']],
  transfers: [['transfer', 'Transfers'], ['vehicle', 'Vehicles'], ['rail', 'Rail']],
  experiences: [['tour', 'Tours'], ['attraction', 'Attractions'], ['guide', 'Guides'], ['package', 'Packages']],
};
const requested = params.get('tab') || (params.get('vehicle') ? 'vehicle' : '');
let tab = TABS[page]?.some(([k]) => k === requested) ? requested : TABS[page]?.[0][0];
const filters = { city: cityBySlug(params.get('city')) ? params.get('city') : '', q: '', stars: '', style: '', pax: '', max: '', date: '', out: '', rooms: '1', lang: 'English', region: '' };

const opt = (v, label, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(label)}</option>`;
const cityField = (label = 'Destination') => `<div class="field"><label for="c-city">${label}</label><select id="c-city" name="city">${opt('', 'All destinations', filters.city)}${COUNTRIES.map((c) => `<optgroup label="${c.name}">${c.cities.map((x) => opt(x.slug, x.name, filters.city)).join('')}</optgroup>`).join('')}</select></div>`;
const input = (name, label, type, attrs = '') => `<div class="field"><label for="c-${name}">${label}</label><input id="c-${name}" name="${name}" type="${type}" value="${esc(filters[name])}" ${attrs}></div>`;
const select = (name, label, options) => `<div class="field"><label for="c-${name}">${label}</label><select id="c-${name}" name="${name}">${options.map(([v, t]) => opt(v, t, filters[name])).join('')}</select></div>`;
const dateField = (name, label, attrs = '') => input(name, label, 'date', `data-future ${attrs}`);
const paxField = () => input('pax', 'Passengers', 'number', 'min="1" max="500" inputmode="numeric"');

const FIELDS = {
  hotel: () => [cityField(), dateField('date', 'Check-in'), dateField('out', 'Check-out', 'data-after="date"'), input('rooms', 'Rooms', 'number', 'min="1" max="200"'), select('stars', 'Category', [['', 'Any'], ['5', '5-star'], ['4', '4-star'], ['3', '3-star']]), select('style', 'Style', [['', 'Any'], ['Luxury', 'Luxury'], ['Boutique', 'Boutique'], ['Premium', 'Premium'], ['Group', 'Group']]), input('max', 'Max GBP per night', 'number', 'min="0" step="1"')],
  transfer: () => [cityField(), dateField('date', 'Transfer date'), paxField()],
  vehicle: () => [paxField(), dateField('date', 'First day of hire')],
  rail: () => [cityField('From'), dateField('date', 'Travel date'), paxField()],
  tour: () => [cityField(), dateField('date', 'Tour date'), select('style', 'Tour type', [['', 'Private or shared'], ['Private', 'Private'], ['SIC', 'Seat-in-coach (SIC)']]), input('q', 'Keyword', 'search')],
  attraction: () => [cityField(), dateField('date', 'Visit date'), input('q', 'Attraction name', 'search')],
  guide: () => [cityField(), dateField('date', 'Guiding date'), select('lang', 'Language', ['English', 'French', 'German', 'Italian', 'Spanish', 'Hindi', 'Mandarin', 'Arabic'].map((l) => [l, l]))],
  package: () => [cityField('Includes'), dateField('date', 'Arrival date')],
};

const results = () => searchProducts({ types: [tab], city: filters.city, q: filters.q, stars: filters.stars, style: filters.style, pax: filters.pax, max: filters.max });

function card(p) {
  const s = load();
  const where = p.city ? cityBySlug(p.city).name : 'Europe-wide, subject to destination';
  return `<article class="result" data-id="${p.id}"><img src="${imgSrc(p.img)}" alt="Representative photograph for ${esc(p.name)}" loading="lazy">
  <div><p class="meta">${esc(where)}${p.stars ? ` · ${p.stars}-star` : ''}${p.style ? ` · ${esc(p.style)}` : ''}${p.seats ? ` · up to ${p.seats} passengers` : ''}</p><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
  <ul class="tags">${p.inclusions.map((i) => `<li>${esc(i)}</li>`).join('')}</ul><p class="meta">${esc(p.conditions[0])}</p></div>
  <div class="price"><div><small>Demo net rate from</small><b>${money(p.rate, s.currency)}</b><small>${esc(p.unit)}</small></div><button class="btn btn-sm" data-view="${p.id}">View and request</button></div></article>`;
}

function paintResults() {
  const list = results();
  $('.result-count', app).textContent = `${list.length} sample ${list.length === 1 ? 'result' : 'results'}${list.length > 30 ? ', showing 30. Choose a destination to narrow.' : ''}`;
  $('.results', app).innerHTML = list.length ? list.slice(0, 30).map(card).join('') : `<div class="empty"><h3>Nothing matches these filters</h3><p>Try fewer filters, or add the requirement to your enquiry as free text.</p><button class="btn btn-line btn-sm" data-clear>Clear filters</button></div>`;
}

function paintSearch() {
  app.innerHTML = `${TABS[page].length > 1 ? `<div class="tabs" role="tablist" aria-label="Category">${TABS[page].map(([k, t]) => `<button role="tab" class="chip" aria-selected="${k === tab}" data-tab="${k}">${t}</button>`).join('')}</div>` : ''}
  <form class="search-bar" novalidate>${FIELDS[tab]().join('')}</form><p class="error" id="search-error" role="alert" hidden></p><p class="result-count" aria-live="polite"></p><div class="results"></div>`;
  prepare(app);
  paintResults();
}

function dateProblem() {
  if (filters.date && filters.date < today()) return 'That date is in the past. Choose today or later.';
  if (tab === 'hotel' && filters.date && filters.out && filters.out <= filters.date) return 'Check-out must be after check-in.';
  return '';
}

/* detail dialog */
function openProduct(id) {
  const p = productById(id);
  const s = load();
  const c = p.city ? cityBySlug(p.city) : null;
  const shots = [...new Set([p.img, c?.slug, p.type === 'hotel' ? 'hoteli' : p.type === 'vehicle' ? 'fleet:car-fleet' : null].filter(Boolean))];
  const perPerson = p.unit.startsWith('per person');
  const nights = filters.date && filters.out && filters.out > filters.date ? diffDays(filters.date, filters.out) : 2;
  const stop = s.trip.stops.find((x) => x.city === p.city);
  const canTrip = stop && !['package', 'rail'].includes(p.type);
  $('dialog')?.remove();
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'dlg-title');
  d.innerHTML = `<button class="dialog-close" aria-label="Close">×</button><img class="dialog-media" src="${imgSrc(shots[0])}" alt="Representative photograph">
  <div class="dialog-body">${shots.length > 1 ? `<div class="gallery">${shots.map((k, i) => `<button type="button" data-shot="${imgSrc(k)}" aria-pressed="${i === 0}" aria-label="Photograph ${i + 1}"><img src="${imgSrc(k)}" alt=""></button>`).join('')}</div>` : ''}
  <p class="label">${esc(c ? `${c.name}, ${c.country}` : 'Europe')} · Demonstration record</p><h2 id="dlg-title">${esc(p.name)}</h2><p>${esc(p.desc)}</p>${p.route ? `<p><strong>Route:</strong> ${esc(p.route)}</p>` : ''}
  <h3>Inclusions</h3><ul class="ticks">${p.inclusions.map((i) => `<li>${esc(i)}</li>`).join('')}</ul><h3>Important conditions</h3><ul class="ticks">${p.conditions.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  <p><strong>${money(p.rate, s.currency)}</strong> ${esc(p.unit)} <span class="meta">(demonstration net rate)</span></p>
  <form class="form" data-add novalidate><div class="fields">
  ${p.type === 'hotel' ? `<div class="field"><label for="d-date">Check-in</label><input id="d-date" name="date" type="date" data-future required value="${filters.date}"></div>
    <div class="field"><label for="d-out">Check-out</label><input id="d-out" name="out" type="date" data-future data-after="date" required value="${filters.out || (filters.date ? addDays(filters.date, nights) : '')}"></div>
    <div class="field"><label for="d-rooms">Rooms</label><input id="d-rooms" name="rooms" type="number" min="1" max="200" required value="${esc(filters.rooms || 1)}"></div>`
    : `<div class="field"><label for="d-date">Date</label><input id="d-date" name="date" type="date" data-future required value="${filters.date}"></div>
    <div class="field"><label for="d-qty">${perPerson ? 'Passengers' : 'Quantity'}</label><input id="d-qty" name="qty" type="number" min="1" max="500" required value="${perPerson ? filters.pax || s.trip.adults || 2 : 1}"></div>`}
  </div><label class="check"><input type="checkbox" name="optional"> Price as an optional extra</label>
  <div class="btns"><button class="btn btn-accent" value="enquiry">Add to booking request</button>${canTrip ? '<button class="btn btn-line" value="trip">Add to itinerary</button>' : ''}${p.type === 'package' ? '<button type="button" class="btn btn-line" data-pack>Open in itinerary builder</button>' : ''}</div></form></div>`;
  document.body.append(d);
  d.showModal();
  prepare(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('.dialog-close')) d.close();
    const shot = e.target.closest('[data-shot]');
    if (shot) { $('.dialog-media', d).src = shot.dataset.shot; $$('[data-shot]', d).forEach((b) => b.setAttribute('aria-pressed', String(b === shot))); }
    if (e.target.closest('[data-pack]')) location.href = `/partners/itinerary-builder/?route=${p.stops.join(',')}&nights=${p.nights}`;
  });
  $('form[data-add]', d).addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const toTrip = e.submitter?.value === 'trip';
    if (p.type === 'hotel' && toTrip) {
      update((st) => { st.trip.stops.find((x) => x.id === stop.id).hotelId = p.id; });
      d.close(); toast('Hotel set on your itinerary.<a href="/partners/itinerary-builder/">Open builder</a>'); return;
    }
    if (toTrip) {
      update((st) => { st.trip.stops.find((x) => x.id === stop.id).services.push(newService(0, p.type, p.name, p.id)); });
      d.close(); toast(`Added to the first day in ${esc(c.name)}.<a href="/partners/itinerary-builder/">Open builder</a>`); return;
    }
    if (!validate(f)) return;
    const date = f.elements.date.value;
    const qty = p.type === 'hotel' ? +f.elements.rooms.value * diffDays(date, f.elements.out.value) : +f.elements.qty.value;
    const label = p.type === 'hotel' ? `${date} to ${f.elements.out.value}, ${f.elements.rooms.value} room(s)` : p.type === 'guide' ? `${date}, ${filters.lang}` : date;
    addToBasket(p.id, qty);
    update((st) => { Object.assign(st.basket.find((b) => b.productId === p.id), { qty, date: label, optional: f.elements.optional.checked }); });
    d.close();
    toast('Added to your booking request.<a href="/partners/enquiry/">Review enquiry</a>');
  });
}

/* destinations tab */
function paintDestinations() {
  const q = filters.q.toLowerCase();
  const list = CITIES.filter((c) => (!filters.region || COUNTRIES.find((x) => x.slug === c.countrySlug).region === filters.region) && (!q || `${c.name} ${c.country} ${c.attractions.join(' ')}`.toLowerCase().includes(q)));
  $('.result-count', app).textContent = `${list.length} ${list.length === 1 ? 'destination' : 'destinations'}`;
  $('.dest-cards', app).innerHTML = list.map((c) => `<article><img src="/assets/img/photo/${c.slug}-960.jpg" alt="${esc(c.name)}" loading="lazy"><div><h3>${c.name}</h3><p class="meta">${c.country}</p><p><a href="${c.url}" data-visit="${c.slug}">Destination notes</a> · <a href="/partners/hotels/?city=${c.slug}" data-visit="${c.slug}">Hotels</a> · <a href="/partners/experiences/?city=${c.slug}" data-visit="${c.slug}">Experiences</a></p><button class="btn btn-sm btn-line" data-add-city="${c.slug}">Add to itinerary</button></div></article>`).join('');
}

function render() {
  if (page === 'destinations') {
    app.innerHTML = `<form class="search-bar" novalidate>${input('q', 'City, country or sight', 'search')}${select('region', 'Region', [['', 'All regions'], ...REGIONS.map((r) => [r, r])])}</form><p class="result-count" aria-live="polite"></p><div class="dest-cards"></div>`;
    paintDestinations();
  } else paintSearch();
}

app.addEventListener('input', (e) => {
  if (!e.target.name) return;
  filters[e.target.name] = e.target.value;
  if (page === 'destinations') return paintDestinations();
  const err = dateProblem();
  const box = $('#search-error'); box.textContent = err; box.hidden = !err;
  paintResults();
});
app.addEventListener('submit', (e) => e.preventDefault());
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab],[data-view],[data-clear],[data-add-city],[data-visit]');
  if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; Object.assign(filters, { q: '', style: '', pax: '' }); render(); }
  if (t.dataset.view) { const err = dateProblem(); if (err) { toast(esc(err)); return; } openProduct(t.dataset.view); }
  if ('clear' in t.dataset) { Object.assign(filters, { city: '', q: '', stars: '', style: '', pax: '', max: '' }); render(); }
  if (t.dataset.visit) update((s) => { s.recent = [t.dataset.visit, ...s.recent.filter((r) => r !== t.dataset.visit)].slice(0, 4); });
  if (t.dataset.addCity) { update((s) => { s.trip.stops.push(newStop(t.dataset.addCity)); }); toast(`${esc(cityBySlug(t.dataset.addCity).name)} added.<a href="/partners/itinerary-builder/">Open builder</a>`); }
});

initChrome(render);
if (filters.city) update((s) => { s.recent = [filters.city, ...s.recent.filter((r) => r !== filters.city)].slice(0, 4); });
render();
if (params.get('vehicle')) openProduct(`v-${params.get('vehicle')}`);
