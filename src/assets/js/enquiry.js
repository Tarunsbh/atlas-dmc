// Consolidated enquiry: edit -> review -> simulated submission.
import { $, $$, esc, fmtDate, today, validate, toast, CURRENCIES } from './util.js';
import { load, update, nextRef, uid, newTrip } from './store.js';
import { cityBySlug } from './data/destinations.js';
import { productById } from './data/products.js';
import { schedule, tripLines, basketLines, paxOf, roomCount, bedCount, ROOMS } from './trip.js';
import { initChrome, priceTable } from './portal-common.js';
import { prepare } from './core.js';
import { deliver, deliveryNotice, wireResend, sendingOn } from './send.js';

const app = $('#app');
let step = 'edit';
const opt = (v, cur) => `<option${v === cur ? ' selected' : ''}>${esc(v)}</option>`;

// Values derived from the itinerary take precedence over typed ones.
function derived(s) {
  const t = s.trip;
  if (!t.stops.length) return {};
  const sched = schedule(t);
  return { destinations: t.stops.map((x) => cityBySlug(x.city).name).join(', '), tripStart: t.startDate, tripEnd: sched.at(-1).depart, adults: String(t.adults), children: String(t.children) };
}
const data = (s) => ({ ...s.enquiry, agency: s.enquiry.agency || s.agency?.agency || '', contact: s.enquiry.contact || s.agency?.contact || '', email: s.enquiry.email || s.agency?.email || '', phone: s.enquiry.phone || s.agency?.phone || '', ...derived(s) });
const lines = (s) => [...tripLines(s.trip), ...basketLines(s.basket)];

function fromSelections(s) {
  const out = { hotelReq: [], roomReq: [], transportReq: [], tourReq: [], attractionReq: [], guideReq: [], railReq: [], mealReq: [] };
  const map = { Hotels: 'hotelReq', Transportation: 'transportReq', Tours: 'tourReq', Attractions: 'attractionReq', Guides: 'guideReq', Rail: 'railReq', Meals: 'mealReq', Packages: 'tourReq', Other: 'tourReq' };
  lines(s).forEach((l) => out[map[l.category]].push(l.label));
  schedule(s.trip).forEach((st) => {
    const name = cityBySlug(st.city).name;
    if (roomCount(st)) out.roomReq.push(`${name}: ${ROOMS.filter((r) => st.rooms[r]).map((r) => `${st.rooms[r]} ${r}`).join(', ')}, ${st.nights} night(s)`);
    out.mealReq.push(`${name}: ${st.meals.toLowerCase()}`);
  });
  return out;
}

const REQ = [['hotelReq', 'Hotel requirements'], ['roomReq', 'Room requirements'], ['transportReq', 'Transportation'], ['tourReq', 'Tours'], ['attractionReq', 'Attractions'], ['guideReq', 'Guides'], ['railReq', 'Rail'], ['mealReq', 'Meals']];

function warnings(s, d) {
  const out = [];
  const pax = (+d.adults || 0) + (+d.children || 0);
  s.trip.stops.forEach((st) => { if (roomCount(st) && bedCount(st) < paxOf(s.trip)) out.push(`${cityBySlug(st.city).name}: rooms sleep ${bedCount(st)} of ${paxOf(s.trip)} travellers.`); });
  const small = s.basket.map((b) => productById(b.productId)).filter((p) => p?.seats && p.seats < pax);
  small.forEach((p) => out.push(`${p.name} seats ${p.seats}, fewer than ${pax} travellers.`));
  return out;
}

const f = (name, label, value, { type = 'text', required = false, attrs = '', wide = false, locked = false } = {}) => `<div class="field${wide ? ' wide' : ''}"><label for="e-${name}">${label}${required ? '' : ' <em>optional</em>'}</label>${type === 'textarea'
  ? `<textarea id="e-${name}" name="${name}" rows="2" ${attrs}>${esc(value)}</textarea>`
  : `<input id="e-${name}" name="${name}" type="${type}" value="${esc(value)}" ${required ? 'required' : ''} ${locked ? 'readonly' : ''} ${attrs}>`}${locked ? '<p class="hint">From your itinerary. <a href="/partners/itinerary-builder/">Change there</a></p>' : ''}<p class="error" id="e-${name}-err" hidden></p></div>`;

function editView(s) {
  const d = data(s);
  const locked = s.trip.stops.length > 0;
  const sel = fromSelections(s);
  const items = s.basket.map((b) => ({ b, p: productById(b.productId) })).filter((x) => x.p);
  return `<form class="form stack" novalidate>
  <section class="panel-box"><h2>Selected services</h2>
    ${locked ? `<p><strong>Itinerary:</strong> ${esc(s.trip.title || 'Untitled')} — ${esc(d.destinations)}. <a href="/partners/itinerary-builder/">Edit itinerary</a></p>` : '<p class="meta">No itinerary yet. <a href="/partners/itinerary-builder/">Build one</a>, or describe the trip below.</p>'}
    ${items.length ? `<ul class="list">${items.map(({ b, p }) => `<li><span><strong>${esc(p.name)}</strong><br><span class="meta">${esc(b.date || '')}</span></span><span class="status-line"><label class="meta">Qty <input type="number" min="1" max="2000" value="${b.qty}" data-qty="${p.id}" style="width:90px"></label><label class="check" style="margin:0"><input type="checkbox" data-optional="${p.id}" ${b.optional ? 'checked' : ''}> Optional</label><button type="button" class="textbtn danger" data-remove="${p.id}">Remove</button></span></li>`).join('')}</ul>` : '<p class="meta">Nothing added from search. <a href="/partners/hotels/">Hotels</a> · <a href="/partners/transfers/">Transport</a> · <a href="/partners/experiences/">Experiences</a></p>'}
  </section>
  <section class="panel-box"><h2>Agency details</h2><div class="fields">${f('agency', 'Agency name', d.agency, { required: true })}${f('contact', 'Contact person', d.contact, { required: true })}${f('email', 'Business email', d.email, { type: 'email', required: true })}${f('phone', 'Phone', d.phone, { type: 'tel' })}</div></section>
  <section class="panel-box"><h2>Travellers and dates</h2><div class="fields">${f('lead', 'Lead traveller or group name', d.lead, { required: true })}${f('nationality', 'Passenger nationality', d.nationality)}
    ${f('destinations', 'Destinations', d.destinations, { required: true, locked, attrs: locked ? '' : 'data-autocomplete="multi" autocomplete="off"', wide: true })}
    ${f('tripStart', 'Start date', d.tripStart, { type: 'date', required: true, attrs: locked ? '' : 'data-future', locked: locked && !!d.tripStart })}${f('tripEnd', 'End date', d.tripEnd, { type: 'date', required: true, attrs: locked ? '' : 'data-future data-after="tripStart"', locked: locked && !!d.tripEnd })}
    ${f('adults', 'Adults', d.adults, { type: 'number', required: true, attrs: 'min="1" max="500"', locked })}${f('children', 'Children', d.children, { type: 'number', attrs: 'min="0" max="200"', locked })}</div></section>
  <section class="panel-box"><h2>Requirements</h2><p class="meta">Your selections are listed under each heading. Add anything else in the box.</p><div class="fields">
    ${REQ.map(([k, label]) => `<div class="field"><label for="e-${k}">${label} <em>optional</em></label>${sel[k].length ? `<ul class="ticks meta">${sel[k].slice(0, 12).map((x) => `<li>${esc(x)}</li>`).join('')}${sel[k].length > 12 ? `<li>and ${sel[k].length - 12} more</li>` : ''}</ul>` : ''}<textarea id="e-${k}" name="${k}" rows="2">${esc(d[k])}</textarea></div>`).join('')}
    ${f('special', 'Special requests', d.special, { type: 'textarea', wide: true })}
    ${f('budget', 'Budget (total)', d.budget, { type: 'number', attrs: 'min="0" step="1" inputmode="numeric"' })}
    <div class="field"><label for="e-currency">Currency</label><select id="e-currency" name="currency">${CURRENCIES.map((c) => opt(c, s.currency)).join('')}</select></div>
    <div class="field"><label for="e-markup">Your markup % <em>optional, private to you</em></label><input id="e-markup" name="markup" type="number" min="0" max="100" value="${s.markup || ''}"></div>
  </div></section>
  <section class="panel-box"><h2>Price summary</h2>${priceTable(lines(s), s.currency, { markup: s.markup })}</section>
  <div class="btns"><button class="btn btn-accent">Review enquiry</button><a class="btn btn-line" href="/partners/booking-requests/">Keep as draft</a></div></form>`;
}

const dl = (pairs) => `<dl>${pairs.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;

function reviewView(s) {
  const d = data(s);
  const sel = fromSelections(s);
  const warn = warnings(s, d);
  const edit = '<button class="textbtn" data-edit>Edit</button>';
  return `<div class="review panel-box"><h2>Review before submitting</h2>
  ${warn.length ? `<div class="notice warn"><strong>Please check</strong><br>${warn.map(esc).join('<br>')}</div>` : ''}
  <h3>Agency ${edit}</h3>${dl([['Agency', d.agency], ['Contact', d.contact], ['Email', d.email], ['Phone', d.phone]])}
  <h3>Travellers ${edit}</h3>${dl([['Lead traveller', d.lead], ['Nationality', d.nationality], ['Destinations', d.destinations], ['Dates', `${fmtDate(d.tripStart)} to ${fmtDate(d.tripEnd)}`], ['Passengers', `${d.adults} adult(s), ${d.children || 0} child(ren)`]])}
  <h3>Requirements ${edit}</h3>${dl([...REQ.map(([k, label]) => [label, [...sel[k], d[k]].filter(Boolean).join('; ')]), ['Special requests', d.special], ['Budget', d.budget ? `${s.currency} ${d.budget}` : ''], ['Currency', s.currency]])}
  <h3>Services and estimate</h3>${priceTable(lines(s), s.currency, { markup: s.markup })}
  <form data-submit novalidate><label class="check"><input type="checkbox" name="ack" required> I understand this is a request for quotation, not a confirmed reservation.</label>
  <div class="btns"><button class="btn btn-accent">Submit enquiry</button><button type="button" class="btn btn-line" data-edit>Back to edit</button></div></form></div>`;
}

function render() {
  const s = load();
  app.innerHTML = step === 'review' ? reviewView(s) : editView(s);
  prepare(app);
}

app.addEventListener('input', (e) => {
  const el = e.target;
  if (!el.name || el.readOnly || el.name === 'ack') return;
  update((s) => {
    if (el.name === 'currency') { s.currency = el.value; s.picked = true; }
    else if (el.name === 'markup') s.markup = Math.min(100, Math.max(0, +el.value || 0));
    else s.enquiry[el.name] = el.value;
  });
});
app.addEventListener('change', (e) => {
  const { qty, optional } = e.target.dataset;
  if (qty) update((s) => { s.basket.find((b) => b.productId === qty).qty = Math.max(1, Math.round(+e.target.value) || 1); });
  if (optional) update((s) => { s.basket.find((b) => b.productId === optional).optional = e.target.checked; });
  if (qty || optional || ['currency', 'markup'].includes(e.target.name)) render();
});
app.addEventListener('click', (e) => {
  const rm = e.target.closest('[data-remove]');
  if (rm) { update((s) => { s.basket = s.basket.filter((b) => b.productId !== rm.dataset.remove); }); render(); }
  if (e.target.closest('[data-edit]')) { step = 'edit'; render(); scrollTo({ top: 0, behavior: 'instant' }); }
});

app.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  if (!validate(form)) { toast('Please correct the highlighted fields.'); return; }
  const s = load();
  if (!('submit' in form.dataset)) {
    const d = data(s);
    // Itinerary-derived dates are read-only in the form, so check them here.
    if (d.tripStart < today()) { toast('The start date is in the past. Update it in the itinerary.'); return; }
    step = 'review'; render(); scrollTo({ top: 0, behavior: 'instant' }); return;
  }
  const button = form.querySelector('button:not([type="button"])');
  if (button.disabled) return;
  button.disabled = true;
  if (sendingOn) button.textContent = 'Sending…';
  const d = data(s);
  const snapshot = lines(s);
  const sel = fromSelections(s);
  const requirements = Object.fromEntries([...REQ.map(([k, label]) => [label, [...sel[k], d[k]].filter(Boolean).join('; ')])]);
  const services = snapshot.map((l) => `${l.label}: ${l.qty} ${l.unit}${l.optional ? ' (optional)' : ''}`).join('\n');
  let ref;
  update((st) => {
    ref = nextRef(st);
    const now = new Date().toISOString();
    st.requests.unshift({ id: uid(), ref, status: 'Submitted', submitted: now, source: 'Partner portal', title: st.trip.title || d.destinations, start: d.tripStart, end: d.tripEnd, pax: (+d.adults || 0) + (+d.children || 0), data: { ...d, currency: st.currency }, selections: fromSelections(st), lines: snapshot, trip: structuredClone(st.trip), history: [['Submitted', now]] });
    st.trip = newTrip(); st.basket = [];
    Object.assign(st.enquiry, Object.fromEntries(['lead', 'nationality', 'budget', 'special', 'tripStart', 'tripEnd', 'destinations', 'adults', 'children', ...REQ.map(([k]) => k)].map((k) => [k, ''])));
  });
  const subject = `Enquiry ${ref}: ${d.destinations}`;
  const fields = { Reference: ref, Agency: d.agency, Contact: d.contact, email: d.email, Phone: d.phone, 'Lead traveller': d.lead, Nationality: d.nationality, Destinations: d.destinations, Start: d.tripStart, End: d.tripEnd, Adults: d.adults, Children: d.children, ...requirements, 'Special requests': d.special, Budget: d.budget ? `${s.currency} ${d.budget}` : '', Currency: s.currency, Services: services };
  const result = await deliver(subject, fields);
  app.innerHTML = `<div class="success" tabindex="-1"><p class="label">Enquiry submitted</p><p class="ref">${ref}</p>
  <p><span class="status">Submitted</span> · ${esc(d.destinations)} · ${fmtDate(d.tripStart)} to ${fmtDate(d.tripEnd)}</p>
  <p><strong>This is not a confirmed reservation.</strong> A booking exists only after you accept a quotation, request booking, and Atlas DMC confirms it.</p>
  ${deliveryNotice(result)}
  <div class="btns"><a class="btn" href="/partners/booking-requests/#${ref}">Track this request</a><a class="btn btn-line" href="/partners/itinerary-builder/">Start another programme</a></div></div>`;
  wireResend(app, subject, fields);
  $('.success', app).focus(); scrollTo({ top: 0, behavior: 'instant' });
});

initChrome(render);
render();
