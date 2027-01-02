// Package customiser: every change re-prices immediately in the browser.
import { $, $$, esc, money, validate, toast, today, fmtDate, addDays } from './util.js';
import { load, update, nextRef, uid, setCurrency } from './store.js';
import { deliver, deliveryNotice, wireResend, sendingOn } from './send.js';
import { PACKAGES, packageBySlug, duration } from './data/packages.js';
import { cityBySlug } from './data/destinations.js';
import { defaultChoice, activitiesFor, quote, itinerary } from './quote.js';

const app = $('#packager');
const asked = new URLSearchParams(location.search).get('p');
let pkg = packageBySlug(asked) || PACKAGES[0];
let choice = defaultChoice(pkg);
// Travellers and hotel category chosen on the home page carry over.
const params = new URLSearchParams(location.search);
for (const key of ['adults', 'children', 'stars']) if (params.has(key)) choice[key] = Number(params.get(key));
for (const key of ['adults', 'children', 'stars']) $(`[data-opt="${key}"]`, app).value = choice[key];
const fee = (v) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: v.currency, maximumFractionDigits: 0 }).format(v.total);

function paintOptions() {
  const offered = activitiesFor(pkg);
  $('[data-nights]', app).innerHTML = pkg.stops.map(([slug], i) => `<div class="field"><label for="n-${i}">Nights in ${esc(cityBySlug(slug).name)}</label><input id="n-${i}" type="number" min="1" max="14" data-night="${i}" value="${choice.nights[i]}" inputmode="numeric"></div>`).join('');
  $('[data-activities]', app).innerHTML = pkg.stops.map(([slug]) => `<fieldset class="pick"><legend>${esc(cityBySlug(slug).name)}</legend>${offered.filter((p) => p.city === slug).map((p) => `<label class="check"><input type="checkbox" data-activity="${p.id}"> <span>${esc(p.name)} <small data-price="${p.rate}" data-per="${p.unit.startsWith('per person') ? 'person' : 'group'}"></small></span></label>`).join('')}</fieldset>`).join('');
  $('[data-pkg]', app).value = pkg.slug;
}

function paintQuote() {
  const q = quote(pkg, choice);
  const cur = load().currency;
  $('[data-currency]', app).value = cur;
  $$('[data-price]', app).forEach((el) => { el.textContent = `${money(+el.dataset.price, cur)} per ${el.dataset.per}`; });
  $('[data-quote]', app).innerHTML = `<p class="label">Live estimate</p><h2>${esc(pkg.name)}</h2>
  <p class="pkg-meta"><b>${duration(q.totalNights)}</b> · <b>${pkg.stops.map(([c]) => esc(cityBySlug(c).name)).join(', ')}</b></p>
  <p class="meta"><b>${q.adults}</b> adult(s), <b>${q.children}</b> child(ren) · <b>${q.rooms}</b> room(s) · <b>${q.stars}-star</b></p>
  <p class="big">${money(q.total, cur)}</p><p class="meta">${money(q.perPerson, cur)} per person</p>
  <ul class="lines">${q.lines.map((l) => `<li><span>${esc(l.label)}<small>${l.qty} ${l.unit}</small></span><b>${l.total == null ? 'On request' : money(l.total, cur)}</b></li>`).join('')}</ul>
  ${q.unpriced ? `<p class="hint">${q.unpriced} item(s) on request are not in the total.</p>` : ''}
  ${q.visas.length ? `<p class="notice">Government visa fees, paid separately and only if each traveller needs the visa:<br>${q.visas.map((v) => `${esc(v.name)}: <strong>${fee(v)}</strong>`).join('<br>')}<br><a href="/visa/">Visa notes</a></p>` : ''}
  <p class="hint">Indicative estimate${cur === 'INR' ? ' in rounded figures' : ''}, not a quotation or live availability. Travel dates do not change the price yet. International flights, city taxes and insurance are excluded.</p>
  <a class="btn btn-accent" href="#send">Request this package</a>`;
  $('[data-days]', app).innerHTML = itinerary(pkg, q.nights).map((d, i) => `<li><b>Day ${i + 1}: ${esc(d.title)}</b><span>${esc(d.text)}</span></li>`).join('');
  $('[data-bar]', app).innerHTML = `<span><b>${money(q.total, cur)}</b> estimate</span><a href="#quote">See breakdown</a>`;
}

function select(slug) {
  pkg = packageBySlug(slug);
  choice = { ...defaultChoice(pkg), adults: choice.adults, children: choice.children, stars: choice.stars };
  history.replaceState(null, '', `?p=${slug}`);
  paintOptions(); paintQuote();
}
document.addEventListener('atlas:change', paintQuote);

app.addEventListener('change', (e) => { if (e.target.matches('[data-pkg]')) select(e.target.value); });
app.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.opt) choice[el.dataset.opt] = el.type === 'checkbox' ? el.checked : el.value === '' ? undefined : el.value;
  else if (el.dataset.night) choice.nights[+el.dataset.night] = el.value === '' ? undefined : el.value;
  else if (el.dataset.activity) choice.activities = $$('[data-activity]:checked', app).map((x) => x.dataset.activity);
  else if (el.matches('[data-currency]')) setCurrency(el.value);
  else return;
  paintQuote();
});

const form = $('[data-package-form]', app);
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validate(form)) { toast('Please correct the highlighted fields.'); return; }
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, String(x).trim()]));
  if (v.botcheck) return;
  if (v.start < today()) { toast('Choose a date from today onwards.'); return; }
  const button = $('button', form);
  if (button.disabled) return;
  button.disabled = true;
  if (sendingOn) button.textContent = 'Sending…';
  const q = quote(pkg, choice);
  const cur = load().currency;
  const end = addDays(v.start, q.totalNights);
  const services = q.lines.map((l) => `${l.label}: ${l.qty} ${l.unit}, ${l.total == null ? 'on request' : money(l.total, cur)}`).join('\n');
  let ref;
  update((s) => {
    ref = nextRef(s);
    const now = new Date().toISOString();
    s.requests.unshift({ id: uid(), ref, status: 'Submitted', submitted: now, source: 'Package customiser', title: pkg.name, start: v.start, end, pax: q.pax, data: v, lines: [], history: [['Submitted', now]] });
  });
  const subject = `Package ${ref}: ${pkg.name}`;
  const fields = { Reference: ref, Agency: v.agency, Contact: v.contact, email: v.email, Phone: v.phone, Package: pkg.name, Duration: duration(q.totalNights), Arrival: v.start, Departure: end, Adults: q.adults, Children: q.children, Rooms: q.rooms, Hotels: `${q.stars}-star`, Services: services, 'Estimate shown': `${money(q.total, cur)} (indicative, GBP ${Math.round(q.total)})`, 'Visa fees shown': q.visas.map((x) => `${x.name} ${fee(x)}`).join('; '), Page: location.pathname };
  const result = await deliver(subject, fields);
  const box = document.createElement('div');
  box.className = 'success'; box.tabIndex = -1;
  box.innerHTML = `<p class="label">Request recorded</p><p class="ref">${ref}</p><p><strong>This is not a booking or a confirmed price.</strong></p><p>${esc(pkg.name)} · ${fmtDate(v.start)} to ${fmtDate(end)}</p>${deliveryNotice(result)}`;
  form.replaceWith(box); box.focus(); box.scrollIntoView({ block: 'center' });
  wireResend(box, subject, fields);
});

paintOptions(); paintQuote();
