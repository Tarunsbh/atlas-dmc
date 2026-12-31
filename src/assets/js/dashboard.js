import { $, esc, fmtDate, today } from './util.js';
import { load } from './store.js';
import { CITIES, cityBySlug } from './data/destinations.js';
import { COMPANY } from './data/company.js';
import { initChrome } from './portal-common.js';

const app = $('#app');
const tone = (s) => ({ 'Quotation ready': 's-ready', Accepted: 's-accepted', 'Confirmed by DMC': 's-confirmed', Cancelled: 's-cancelled', 'Additional information required': 's-attention' }[s] || '');
const item = (r, page = 'booking-requests') => `<li><a href="/partners/${page}/#${r.ref}"><strong>${r.ref}</strong> · ${esc(r.title)}<br><span class="meta">${fmtDate(r.start)} · ${r.pax} passengers</span></a><span class="status ${tone(r.status)}">${r.status}</span></li>`;

function render() {
  const s = load();
  const a = s.agency;
  const pending = s.requests.filter((r) => ['Costing in progress', 'Quotation ready', 'Revision requested'].includes(r.status));
  const bookings = s.requests.filter((r) => ['Booking requested', 'Confirmed by DMC'].includes(r.status));
  const upcoming = s.requests.filter((r) => r.status !== 'Cancelled' && r.start >= today()).sort((x, y) => x.start.localeCompare(y.start)).slice(0, 4);
  const recent = s.recent.map(cityBySlug).filter(Boolean);
  app.innerHTML = `<div class="dash"><div class="stack">
  <section class="panel-box"><h2>Welcome${a?.contact ? `, ${esc(a.contact.split(' ')[0])}` : ''}</h2>
    <p class="status-line">${a ? `${esc(a.agency)} <span class="status ${a.status === 'Pending verification' ? 's-pending' : ''}">${esc(a.status)}</span>` : '<span class="status">Guest demonstration</span> <a href="/partners/register/">Register your agency</a>'}</p>
    ${a?.status === 'Pending verification' ? '<p class="meta">Your application is awaiting verification (simulated). You can explore with demonstration data.</p>' : ''}
    <form class="search-bar" action="/partners/hotels/" data-quick><div class="field"><label for="q-type">Quick search</label><select id="q-type"><option value="hotels">Hotels</option><option value="transfers">Transfers</option><option value="experiences">Experiences</option></select></div><div class="field"><label for="q-city">Destination</label><select id="q-city" name="city">${CITIES.map((c) => `<option value="${c.slug}">${c.name}</option>`).join('')}</select></div><div class="field" style="align-self:end"><button class="btn">Search</button></div></form></section>
  <div class="stats"><a href="/partners/quotations/"><b>${pending.length}</b><span>Pending quotations</span></a><a href="/partners/booking-requests/"><b>${bookings.length}</b><span>Booking requests</span></a><a href="/partners/booking-requests/"><b>${upcoming.length}</b><span>Upcoming travel</span></a></div>
  <section class="panel-box"><h2>Recent enquiries</h2>${s.requests.length ? `<ul class="list">${s.requests.slice(0, 5).map((r) => item(r)).join('')}</ul>` : '<p class="meta">No enquiries yet. <a href="/partners/itinerary-builder/">Build your first programme</a>.</p>'}</section>
  <section class="panel-box"><h2>Upcoming travel</h2>${upcoming.length ? `<ul class="list">${upcoming.map((r) => item(r)).join('')}</ul><p class="hint">Includes unconfirmed requests. Check each status.</p>` : '<p class="meta">Nothing scheduled.</p>'}</section>
  </div><div class="stack">
  <section class="panel-box"><h2>Recently explored</h2>${recent.length ? `<ul class="list">${recent.map((c) => `<li><a href="/partners/hotels/?city=${c.slug}">${c.name}</a><span class="meta">${c.country}</span></li>`).join('')}</ul>` : '<p class="meta">Destinations you open will appear here. <a href="/partners/destinations/">Browse</a></p>'}</section>
  <section class="panel-box"><h2>Partner notes</h2><p class="meta">Example announcements</p><ul class="ticks"><li>Request Christmas market and festive programmes early.</li><li>Rail rates change by season; ask for the current sheet.</li><li>Send rooming lists with group enquiries.</li></ul></section>
  <section class="panel-box"><h2>Support</h2><p><a href="mailto:${COMPANY.email}">${COMPANY.email}</a><br><a href="tel:+919555009712">${COMPANY.phone}</a><br><a href="${COMPANY.whatsapp}" rel="noopener">WhatsApp</a></p><button class="textbtn" data-reset>Clear demonstration data</button></section>
  </div></div>`;
}
app.addEventListener('submit', (e) => { e.preventDefault(); location.href = `/partners/${$('#q-type').value}/?city=${$('#q-city').value}`; });
app.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) setTimeout(render); });
initChrome(render);
render();
