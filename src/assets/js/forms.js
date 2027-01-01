// Public enquiry, partner registration, demo login and destination filtering.
import { $, $$, esc, validate, toast, fmtDate } from './util.js';
import { load, update, nextRef, uid } from './store.js';
import { deliver, deliveryNotice, wireResend, sendingOn } from './send.js';
import { CITIES, COUNTRIES } from './data/destinations.js';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const values = (form) => Object.fromEntries([...new FormData(form)].filter(([k]) => k !== 'password').map(([k, v]) => [k, String(v).trim()]));

function showSuccess(form, html) {
  const box = document.createElement('div');
  box.className = 'success'; box.tabIndex = -1; box.innerHTML = html;
  form.replaceWith(box); box.focus(); box.scrollIntoView({ block: 'center' });
}

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  if (!validate(form)) return;
  const kind = form.dataset.form;
  const v = values(form);
  const spam = Boolean(v.botcheck);
  delete v.botcheck;
  const button = form.querySelector('button:not([type="button"])');
  const send = async (subject, fields) => {
    if (spam) return 'off';
    if (sendingOn) { button.disabled = true; button.textContent = 'Sending…'; }
    return deliver(subject, fields);
  };

  if (kind === 'public-enquiry') {
    if (button.disabled) return;
    let ref;
    update((s) => {
      ref = nextRef(s);
      s.requests.unshift({ id: uid(), ref, status: 'Submitted', submitted: new Date().toISOString(), source: 'Website enquiry', title: v.destinations, start: v.start, end: v.end, pax: +v.travellers || 0, data: v, lines: [], history: [['Submitted', new Date().toISOString()]] });
    });
    const subject = `Enquiry ${ref}: ${v.destinations}`;
    const fields = { Reference: ref, Agency: v.agency, Contact: v.contact, email: v.email, Phone: v.phone, Country: v.country, Destinations: v.destinations, Passengers: v.travellers, Adults: v.adults, Children: v.children, Rooms: v.rooms, 'Hotel category': v.stars, 'Travel type': v.travelType, Services: v.services, Budget: v.budget, Arrival: v.start, Departure: v.end, Requirements: v.notes, Page: location.pathname };
    const result = await send(subject, fields);
    showSuccess(form, `<p class="label">Enquiry recorded</p><p class="ref">${ref}</p><p><strong>Status: Submitted.</strong> This is not a booking or a confirmation.</p><p>${[esc(v.destinations), v.travellers && `${esc(v.travellers)} passengers`, (v.start || v.end) && `${fmtDate(v.start)} to ${fmtDate(v.end)}`].filter(Boolean).join(' · ')}</p>${deliveryNotice(result)}<p><a class="btn btn-line" href="/partners/booking-requests/">Track it in the demo portal</a></p>`);
    wireResend(document, subject, fields);
  }

  if (kind === 'register') {
    if (button.disabled) return;
    update((s) => { s.agency = { ...v, status: 'Pending verification', applied: new Date().toISOString() }; });
    const subject = `Partner application: ${v.agency}`;
    const fields = { Agency: v.agency, 'Business type': v.businessType, Contact: v.contact, email: v.email, Phone: v.phone, Country: v.country, City: v.city, Website: v.website, 'Destinations of interest': v.destinations, 'Annual travellers': v.volume, Registration: v.registration, Description: v.description };
    const result = await send(subject, fields);
    showSuccess(form, `<p class="label">Application received</p><h2>Pending approval</h2><p><strong>${esc(v.agency)}</strong> is recorded as <span class="status s-pending">Pending verification</span>. Registration details are checked before trade access is granted. No account has been created yet.</p>${deliveryNotice(result)}<p><a class="btn" href="/partners/dashboard/">Explore the portal in demo mode</a></p>`);
    wireResend(document, subject, fields);
  }

  if (kind === 'login') {
    update((s) => { s.signedIn = true; if (!s.agency) s.agency = { agency: 'Demo Travel Agency', contact: 'Demo Agent', email: v.email, status: 'Demo access' }; });
    location.href = '/partners/dashboard/';
  }
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-forgot]')) toast('Password reset is not active in this demonstration. Use the contact form for help.');
});

/* carry a home-page search through to the destinations index */
const list = $('.country-list');
if (list) {
  const q = $('#dest-q');
  const chips = $$('[data-region]', $('[data-dest-filter]'));
  let region = '';
  const apply = () => {
    const term = norm(q.value.trim());
    let n = 0;
    $$('.country-row', list).forEach((row) => {
      const show = (!region || row.dataset.region === region) && (!term || norm(row.dataset.text).includes(term));
      row.hidden = !show; if (show) n++;
    });
    $('[data-empty]').hidden = n > 0;
    $('.result-count').textContent = `${n} ${n === 1 ? 'country' : 'countries'} shown`;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.region === region)));
  };
  const params = new URLSearchParams(location.search);
  const query = params.get('q')?.trim();
  if (query) {
    const hit = CITIES.find((c) => norm(c.name) === norm(query)) || COUNTRIES.find((c) => norm(c.name) === norm(query));
    if (hit) location.replace(hit.url || `/destinations/${hit.slug}/`);
  }
  q.value = query || '';
  region = params.get('region') || '';
  q.addEventListener('input', apply);
  chips.forEach((c) => c.addEventListener('click', () => { region = c.dataset.region; apply(); }));
  apply();
}

/* pre-fill public enquiry from a signed-in demo agency */
const agency = load().agency;
if (agency && agency.status !== 'Demo access') {
  $$('form[data-form="public-enquiry"]').forEach((f) => ['agency', 'contact', 'email', 'phone'].forEach((k) => { if (!f.elements[k].value) f.elements[k].value = agency[k] || ''; }));
}
