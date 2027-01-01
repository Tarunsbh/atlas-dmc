// Quotations and booking requests, with clearly labelled simulation of DMC-side updates.
import { $, $$, esc, fmtDate, toast } from './util.js';
import { load, update, STATUSES } from './store.js';
import { initChrome, priceTable } from './portal-common.js';

const app = $('#app');
const quotes = app.dataset.page === 'quotations';
const QUOTE_STATES = ['Costing in progress', 'Quotation ready', 'Revision requested', 'Accepted'];
export const tone = (s) => ({ 'Quotation ready': 's-ready', Accepted: 's-accepted', 'Confirmed by DMC': 's-confirmed', 'Additional information required': 's-attention', 'Revision requested': 's-attention', Cancelled: 's-cancelled' }[s] || '');

// What the DMC side could do next. Confirmation only ever follows a booking request.
const SIMULATE = {
  Submitted: ['Under review'], 'Under review': ['Additional information required', 'Costing in progress'],
  'Costing in progress': ['Quotation ready'], 'Revision requested': ['Costing in progress'], 'Booking requested': ['Confirmed by DMC'],
};

function actions(r) {
  const b = (to, label, cls = '') => `<button class="btn btn-sm ${cls}" data-to="${to}" data-id="${r.id}">${label}</button>`;
  const note = (to, label, field) => `<form class="form" data-note="${to}" data-id="${r.id}"><div class="field"><label for="note-${r.id}">${field}</label><textarea id="note-${r.id}" name="note" rows="2"></textarea></div><button class="btn btn-sm btn-line">${label}</button></form>`;
  let html = '';
  if (r.status === 'Quotation ready') html += `<div class="btns">${b('Accepted', 'Accept quotation')}</div>${note('Revision requested', 'Request revision', 'What should change?')}`;
  if (r.status === 'Accepted') html += `<div class="btns">${b('Booking requested', 'Request booking', 'btn-accent')}</div>`;
  if (r.status === 'Additional information required') html += note('Under review', 'Send information', 'Additional information');
  if (!['Cancelled', 'Confirmed by DMC'].includes(r.status)) html += `<button class="textbtn danger" data-to="Cancelled" data-id="${r.id}">Cancel request</button>`;
  if (SIMULATE[r.status]) html += `<div class="demo-controls"><strong>Demonstration control</strong><p class="meta">Simulates an update that Atlas DMC staff would make.</p>${SIMULATE[r.status].map((s) => b(s, `Simulate: ${s}`, 'btn-line')).join('')}</div>`;
  return html;
}

function card(r, open) {
  const s = load();
  const d = r.data || {};
  const quoted = r.status === 'Quotation ready' || r.status === 'Accepted';
  return `<details class="panel-box req" id="${r.ref}" ${open ? 'open' : ''}><summary><span><strong>${r.ref}</strong> · ${esc(r.title)}<br><span class="meta">${fmtDate(r.start)} to ${fmtDate(r.end)} · ${r.pax || 'Unspecified'} passengers · ${esc(r.source)}</span></span><span class="status ${tone(r.status)}">${r.status}</span></summary>
  ${r.status === 'Confirmed by DMC' ? '<div class="notice">Simulated confirmation for demonstration. No reservation exists.</div>' : '<p class="meta">Not a confirmed reservation.</p>'}
  ${quoted ? '<div class="notice"><strong>Example quotation.</strong> Built from demonstration net rates; items on request are not priced.</div>' : ''}
  <dl class="review">${[['Agency', d.agency], ['Lead traveller', d.lead], ['Destinations', d.destinations], ['Special requests', d.special || d.notes], ['Budget', d.budget ? `${d.currency} ${d.budget}` : '']].filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  <h3>Services</h3>${r.lines.length ? priceTable(r.lines, s.currency, { markup: s.markup }) : `<p>${esc(d.notes || 'Described in free text.')}</p>`}
  <h3>History</h3><ul class="list">${r.history.map(([st, at, n]) => `<li><span>${esc(st)}${n ? `<br><span class="meta">${esc(n)}</span>` : ''}</span><span class="meta">${new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span></li>`).join('')}</ul>
  <p class="hint">Demonstration: status changes made here are not sent to Atlas DMC.</p>
  ${actions(r)}</details>`;
}

let filter = '';
function render() {
  const s = load();
  const openIds = new Set($$('details[open]', app).map((d) => d.id));
  if (location.hash) openIds.add(location.hash.slice(1));
  const all = quotes ? s.requests.filter((r) => QUOTE_STATES.includes(r.status)) : s.requests;
  const list = filter ? all.filter((r) => r.status === filter) : all;
  const draft = !quotes && (s.trip.stops.length || s.basket.length);
  app.innerHTML = `${draft ? `<div class="panel-box req row-between"><span><strong>Current draft</strong> · ${esc(s.trip.title || 'Unsubmitted enquiry')}</span><span class="status-line"><span class="status">Draft</span><a class="btn btn-sm" href="/partners/enquiry/">Continue</a></span></div>` : ''}
  ${all.length ? `<div class="field" style="max-width:320px;margin-bottom:16px"><label for="r-filter">Filter by status</label><select id="r-filter"><option value="">All statuses</option>${(quotes ? QUOTE_STATES : STATUSES.slice(1)).map((x) => `<option${x === filter ? ' selected' : ''}>${x}</option>`).join('')}</select></div>` : ''}
  ${list.map((r) => card(r, openIds.has(r.ref))).join('') || `<div class="empty"><h2>${quotes ? 'No quotations yet' : 'No requests yet'}</h2><p>${quotes ? 'Once a submitted request is being costed it appears here. Use the demonstration controls on a booking request to move it forward.' : 'Submit an enquiry and it will appear here with its status.'}</p><a class="btn btn-line" href="/partners/${quotes ? 'booking-requests' : 'itinerary-builder'}/">${quotes ? 'View requests' : 'Build a programme'}</a></div>`}`;
}

function move(id, to, note) {
  update((s) => { const r = s.requests.find((x) => x.id === id); r.status = to; r.history.push([to, new Date().toISOString(), note || '']); });
  render();
  toast(`Status: ${esc(to)}`);
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-to]');
  if (!b) return;
  if (b.dataset.to === 'Cancelled' && b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Press again to cancel this request'; return; }
  move(b.dataset.id, b.dataset.to);
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const note = form.elements.note.value.trim();
  if (!note) { toast('Add a short note first.'); form.elements.note.focus(); return; }
  move(form.dataset.id, form.dataset.note, note);
});
app.addEventListener('change', (e) => { if (e.target.id === 'r-filter') { filter = e.target.value; render(); } });

initChrome(render);
render();
