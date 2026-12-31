// End-to-end journeys A-J. Start the server (node serve.mjs), then: node tests/journeys.mjs
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';
import { ENQUIRY_URL } from '../src/assets/js/config.js';

const PREFIX = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const BASE = (process.env.BASE || 'http://localhost:4173') + PREFIX;
const dist = join(dirname(fileURLToPath(import.meta.url)), '../dist');
const b = await launch(BASE);
// With sending on, references start at a random number.
const REF = (process.env.ENQUIRY_URL ?? ENQUIRY_URL) ? 'ATL-2027-' : 'ATL-2027-00001';
const results = [];
const has = async (selector, needle) => { const t = await b.text(selector); assert.ok(t.toLowerCase().includes(needle.toLowerCase()), `"${needle}" not found in ${selector}: ${t.slice(0, 200)}`); };
const path = async () => (await b.evaluate('location.pathname')).slice(PREFIX.length);
const stored = (expr) => b.evaluate(`(JSON.parse(localStorage.getItem('atlas-demo-v1'))||{})${expr}`);
const clean = async () => { await b.goto('/privacy/'); await b.evaluate('localStorage.clear()'); };
const iso = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

async function journey(name, fn) {
  if (process.env.ONLY && !name.startsWith(process.env.ONLY)) return;
  const before = b.errors.length;
  try {
    await b.viewport(1440);
    await clean();
    await fn();
    assert.deepEqual(b.errors.slice(before), [], 'console errors');
    results.push(['PASS', name]);
  } catch (e) { results.push(['FAIL', name, e.message]); }
  console.log(...results.at(-1));
}

async function submitEnquiry(extra = {}) {
  await b.goto('/partners/enquiry/');
  const v = { agency: 'Acme Travel', contact: 'Sam Lee', email: 'sam@acmetravel.example', lead: 'Lee family', ...extra };
  for (const [k, val] of Object.entries(v)) await b.fill(`#e-${k}`, val);
  await b.click('button', 'Review enquiry');
  await has('#app', 'Review before submitting');
  await b.click('[data-submit] input[name="ack"]');
  await b.click('button', 'Submit enquiry');
  await has('#app', REF);
  await has('#app', 'not a confirmed reservation');
  assert.equal(await stored('.requests[0].status'), 'Submitted');
}

await journey('A: Home → Destination → Services → Enquiry', async () => {
  await b.goto('/');
  await b.click('.hero a.btn', 'Explore Our Destinations');
  assert.equal(await path(), '/destinations/');
  await b.click('.country-row h2 a', 'Switzerland');
  await b.click('.city-grid .tile', 'Lucerne');
  await b.click('.service-strip a', 'Airport transfers');
  assert.equal(await path(), '/services/airport-transfers/');
  await b.click('a.btn-accent', 'Enquire about');
  await b.fill('#f-agency', 'Acme Travel'); await b.fill('#f-contact', 'Sam Lee'); await b.fill('#f-email', 'sam@acmetravel.example');
  await b.fill('#f-destinations', 'Lucerne'); await b.fill('#f-travellers', 4);
  await b.fill('#f-start', iso(60)); await b.fill('#f-end', iso(64));
  await b.click('.quick-form button.btn');
  await has('.success', REF);
  await has('.success', 'not a booking');
});

await journey('B: Registration → pending approval → portal', async () => {
  await b.goto('/become-a-partner/');
  await b.click('a.btn', 'Apply for a partner account');
  await b.click('form button', 'Submit application');
  assert.ok(await b.evaluate("document.querySelectorAll('[aria-invalid=true]').length") >= 9, 'required fields flagged');
  const v = { agency: 'Northwind Holidays', businessType: 'Tour operator', country: 'India', city: 'Mumbai', registration: 'GST 00AAAA', contact: 'Asha Rao', email: 'asha@northwind.example', phone: '+91 98000 00000', description: 'FIT and group travel to Europe.' };
  for (const [k, val] of Object.entries(v)) await b.fill(`#f-${k}`, val);
  await b.click('input[name="consent"]');
  await b.click('form button', 'Submit application');
  await has('.success', 'Pending approval');
  await b.click('.success a.btn', 'Explore the portal');
  await has('#app', 'Pending verification');
  await has('#app', 'Welcome, Asha');
});

await journey('B2: Demo login never stores the password', async () => {
  await b.goto('/partners/login/');
  await b.fill('#f-email', 'agent@acme.example'); await b.fill('#f-password', 'not-a-real-secret');
  await b.click('form button', 'Enter demo portal');
  await b.waitFor("location.pathname.endsWith('/partners/dashboard/')");
  assert.ok(!(await b.evaluate('JSON.stringify(localStorage)')).includes('not-a-real-secret'));
});

await journey('C: Hotel search → details → booking request', async () => {
  await b.goto('/partners/hotels/');
  await b.fill('#c-city', 'lucerne'); await b.fill('#c-date', iso(90)); await b.fill('#c-out', iso(93)); await b.fill('#c-rooms', 2); await b.fill('#c-stars', '5');
  await has('.result-count', '1 result');
  await b.click('.result button', 'View and request');
  await has('dialog', 'Important conditions');
  await b.click('dialog .gallery button:nth-child(2)');
  await b.click('dialog button', 'Add to booking request');
  assert.equal(await stored('.basket[0].qty'), 6);
  await submitEnquiry({ destinations: 'Lucerne', tripStart: iso(90), tripEnd: iso(93), adults: 4 });
});

await journey('D: Airport transfer → vehicle selection → enquiry', async () => {
  await b.goto('/transportation/');
  await b.click('.fleet-grid article:nth-child(3) a', 'Select this vehicle');
  await has('dialog', 'Mercedes-Benz V-Class');
  await b.fill('#d-date', iso(30));
  await b.click('dialog button', 'Add to booking request');
  await b.goto('/partners/transfers/');
  await b.fill('#c-city', 'zurich'); await b.fill('#c-date', iso(30)); await b.fill('#c-pax', 6);
  assert.equal(await b.evaluate("document.querySelectorAll('.result').length"), 3, 'only vehicles that seat 6');
  await b.click('.result button', 'View and request');
  await b.click('dialog button', 'Add to booking request');
  assert.equal(await stored('.basket.length'), 2);
  await submitEnquiry({ destinations: 'Zurich', tripStart: iso(30), tripEnd: iso(33), adults: 6 });
});

await journey('E: London → Paris → Zurich → Lucerne → Milan → Venice → Rome', async () => {
  await b.goto('/');
  await b.click('a.btn-accent', 'Open this route in the builder');
  assert.equal(await stored(".trip.stops.map(s=>s.city).join()"), 'london,paris,zurich,lucerne,milan,venice,rome');
  await has('.summary', '14 nights, 15 days');
  await b.click('[aria-label="Move Paris earlier"]');
  assert.equal(await stored('.trip.stops[0].city'), 'paris');
  await b.click('[aria-label="Move Paris later"]');
  await b.click('.stop:nth-of-type(1) [data-act="dup"]');
  await has('.summary', '15 nights');
  await b.click('.stop:nth-of-type(1) .day-services .icon-btn');
  assert.equal(await stored('.trip.stops[0].services.length'), 1, 'duplicate day copied it; one removed');
  await b.click('[data-act="remove-stop"]');
  assert.equal(await stored('.trip.stops.length'), 6);
  await b.click('[data-act="undo"]');
  assert.equal(await stored('.trip.stops.length'), 7);
  await b.goto('/partners/hotels/'); await b.goto('/partners/itinerary-builder/');
  assert.equal(await stored('.trip.stops.length'), 7, 'kept across navigation');
  await has('#timeline', 'Day 15');
});

await journey('F: Group of 35 → coach, hotels, guides → enquiry', async () => {
  await b.goto('/group-travel/');
  await b.click('a.btn', 'Start a 35-passenger example');
  await has('.summary', '35');
  const services = await stored(".trip.stops.flatMap(s=>s.services.map(x=>x.type))");
  assert.ok(services.includes('guide') && services.includes('vehicle') && services.includes('transfer'));
  assert.ok(await stored(".trip.stops.every(s=>s.hotelId && s.rooms.twin===17 && s.rooms.single===1)"));
  assert.ok(!(await b.text('.summary')).includes('rooms sleep'), '35 beds allocated');
  await b.click('.summary a.btn', 'Review and submit');
  await submitEnquiry({ mealReq: 'Indian dinners requested' });
  assert.equal(await stored('.requests[0].pax'), 35);
});

await journey('G: FIT → add → edit → submit → quote → booking request', async () => {
  await b.goto('/partners/itinerary-builder/');
  await b.fill('#add-city', 'florence'); await b.click('[data-add-city] button', 'Add city');
  await b.fill('#t-start', iso(45)); await b.fill('#t-title', 'Florence FIT');
  await b.fill('.day-add input[name="label"]', 'Florence highlights, private'); await b.click('.day-add button', 'Add');
  await b.fill('.day-add input[name="label"]', 'Window table <b>please</b>'); await b.fill('.day-add select', 'meal'); await b.click('.day-add button', 'Add');
  assert.equal(await stored('.trip.stops[0].services.length'), 2);
  assert.equal(await b.evaluate("document.querySelectorAll('.day-services b').length"), 0, 'typed markup is escaped');
  await b.click('.stop details summary', 'Hotel and rooms');
  await b.fill('[data-prop="hotelId"]', 'h-florence-maison');
  await b.click('.day-services li:nth-child(2) .icon-btn');
  await has('#app', 'Price summary');
  await submitEnquiry();
  await b.click('a.btn', 'Track this request');
  for (const step of ['Simulate: Under review', 'Simulate: Costing in progress', 'Simulate: Quotation ready']) await b.click('button', step);
  await b.click('button', 'Accept quotation');
  await b.click('button', 'Request booking');
  assert.equal(await stored('.requests[0].status'), 'Booking requested', 'never auto-confirmed');
  await b.goto('/partners/quotations/');
  await has('#app', 'No quotations yet');
});

await journey('H: Mobile navigation → search → form → confirmation (390px)', async () => {
  await b.viewport(390, 844);
  await b.goto('/');
  await b.click('.burger');
  await b.click('#drawer-q'); await b.type('luc');
  await b.click('.drawer .ac-list li', 'Lucerne');
  await b.click('.drawer-search button');
  assert.equal(await path(), '/destinations/switzerland/lucerne/');
  await b.click('.burger');
  await b.click('.drawer-actions a', 'Request a Quote');
  await b.fill('#f-agency', 'Acme'); await b.fill('#f-contact', 'Sam'); await b.fill('#f-email', 'sam@acme.example');
  await b.fill('#f-destinations', 'Lucerne'); await b.fill('#f-travellers', 2); await b.fill('#f-start', iso(20)); await b.fill('#f-end', iso(23));
  await b.click('.quick-form button.btn');
  await has('.success', REF);
});

await journey('I: Validation and invalid dates', async () => {
  await b.goto('/request-quote/');
  await b.click('.quick-form button.btn');
  await has('.quick-form', 'This field is required');
  await b.fill('#f-email', 'nope'); await b.fill('#f-start', '2020-01-01'); await b.fill('#f-end', '2019-12-30'); await b.fill('#f-travellers', 0);
  await b.click('.quick-form button.btn');
  for (const m of ['valid email', 'from today onwards', 'Must be at least 1']) await has('.quick-form', m);
  await b.fill('#f-start', iso(10)); await b.fill('#f-end', iso(5));
  await b.click('.quick-form button.btn');
  await has('.quick-form', 'Departure must be after arrival');
  assert.equal(await b.evaluate('document.querySelector(".success")'), null);
  await b.goto('/partners/hotels/');
  await b.fill('#c-date', iso(9)); await b.fill('#c-out', iso(7));
  await has('#search-error', 'Check-out must be after check-in');
  await b.goto('/partners/itinerary-builder/?add=rome');
  await b.fill('#t-start', '2020-01-01');
  assert.equal(await stored('.trip.startDate'), '');
  await b.goto('/partners/enquiry/');
  await b.click('button', 'Review enquiry');
  await has('#app', 'This field is required');
});

await journey('I2: Date picker and keyboard autocomplete', async () => {
  await b.viewport(1280);
  await b.goto('/request-quote/');
  await b.click('#f-start');
  await has('.cal', 'Mo');
  await b.click('.cal [data-m="1"]');
  await b.click('.cal-grid button:not([disabled])');
  assert.match(await b.evaluate('document.querySelector("#f-start").value'), /^\d{4}-\d\d-01$/);
  await b.click('#f-destinations'); await b.type('ven'); await b.key('ArrowDown', 40); await b.key('Enter', 13);
  assert.equal(await b.evaluate('document.querySelector("#f-destinations").value'), 'Venice');
});

await journey('J: every internal link and image resolves', async () => {
  const pages = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => { const p = join(dir, e.name); e.isDirectory() ? walk(p) : p.endsWith('.html') && pages.push(p); });
  walk(dist);
  const bad = new Set(), titles = new Map();
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    titles.set(title, (titles.get(title) || 0) + 1);
    if ((html.match(/<h1[ >]/g) || []).length !== 1 && !file.includes('/partners/')) bad.add(`h1 count: ${file}`);
    if (/<img(?![^>]*\balt=)/.test(html)) bad.add(`img without alt: ${file}`);
    for (const [, url] of html.matchAll(/(?:href|src|action)="(\/[^"#?]*)/g)) {
      if (!url.startsWith(`${PREFIX}/`)) bad.add(`${url} is outside the base path`);
      let f = join(dist, url.slice(PREFIX.length));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) bad.add(`${url} (from ${file.replace(dist, '')})`);
    }
    for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) set.split(',').forEach((s) => { const u = s.trim().split(' ')[0]; if (!existsSync(join(dist, u.slice(PREFIX.length)))) bad.add(u); });
  }
  assert.deepEqual([...bad].slice(0, 20), [], `${bad.size} problems`);
  assert.deepEqual([...titles].filter(([, n]) => n > 1), [], 'duplicate titles');
});

await journey('J2: no horizontal overflow or broken images at 375, 390, 430, 768, 1024, 1440', async () => {
  await b.goto('/partners/itinerary-builder/?sample=grand');
  const urls = ['/', '/destinations/', '/destinations/italy/', '/destinations/italy/venice/', '/services/', '/hotels/', '/transportation/', '/experiences/', '/group-travel/', '/services/mice/', '/become-a-partner/', '/about/', '/contact/', '/request-quote/', '/photo-credits/', '/partners/login/', '/partners/register/', '/partners/dashboard/', '/partners/destinations/', '/partners/hotels/', '/partners/transfers/', '/partners/experiences/', '/partners/itinerary-builder/', '/partners/enquiry/', '/partners/quotations/', '/partners/booking-requests/'];
  const bad = [];
  for (const w of [375, 390, 430, 768, 1024, 1440]) {
    await b.viewport(w);
    for (const u of urls) {
      await b.goto(u);
      const r = await b.evaluate(`(async () => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
        const W = document.documentElement.clientWidth;
        const scroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (['auto','scroll','hidden'].includes(getComputedStyle(p).overflowX)) return true; return false; };
        const wide = [...document.querySelectorAll('body *')].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > W + 1 && !scroller(e)).slice(0, 3).map(e => e.tagName + '.' + e.className);
        return { wide, broken: [...document.images].filter(i => i.classList.contains('broken') || !i.naturalWidth).map(i => i.src) }; })()`);
      if (r.wide.length || r.broken.length) bad.push(`${w} ${u} ${JSON.stringify(r)}`);
    }
  }
  assert.deepEqual(bad.slice(0, 15), [], `${bad.length} layout problems`);
});

await journey('K: mega menu by mouse and keyboard; drawer closes on Escape', async () => {
  await b.goto('/');
  await b.click('.has-mega .mega-toggle');
  await b.sleep(300);
  assert.equal(await b.evaluate("getComputedStyle(document.querySelector('#mega-dest')).visibility"), 'visible', 'mouse click keeps the menu open');
  await b.key('Escape', 27); await b.sleep(300);
  await b.evaluate("document.querySelector('.has-mega .mega-toggle').focus()");
  await b.key('Enter', 13); await b.sleep(300);
  assert.equal(await b.evaluate("document.querySelector('.mega-toggle').getAttribute('aria-expanded')"), 'true');
  await b.key('Escape', 27);
  await b.viewport(390, 844); await b.goto('/'); await b.click('.burger');
  assert.equal(await b.evaluate("document.querySelector('#main').inert"), true);
  await b.key('Escape', 27);
  assert.equal(await b.evaluate("document.querySelector('#drawer').hidden"), true);
});

await journey('L: text contrast (WCAG AA, solid backgrounds) and font size', async () => {
  await b.goto('/partners/itinerary-builder/?sample=group');
  const bad = [];
  for (const u of ['/', '/destinations/', '/destinations/italy/', '/destinations/italy/rome/', '/transportation/', '/become-a-partner/', '/request-quote/', '/partners/login/', '/partners/dashboard/', '/partners/hotels/', '/partners/itinerary-builder/', '/partners/enquiry/']) {
    await b.goto(u);
    bad.push(...(await b.evaluate(`(() => {
      const rgb = (c) => c.match(/[\\d.]+/g).map(Number);
      const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        if (!el.getClientRects().length || el.closest('.tile, .skip, .sr, option, svg, [disabled]') || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const s = getComputedStyle(el); if (s.visibility === 'hidden') continue;
        let bg = null; for (let p = el; p && !bg; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length === 3 || c[3] > .9) bg = c; }
        const a = lum(rgb(s.color)), z = lum(bg || [255, 255, 255]); const ratio = (Math.max(a, z) + .05) / (Math.min(a, z) + .05);
        const size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.6 && +s.fontWeight >= 700);
        if (ratio < (large ? 3 : 4.5) || size < 10.5) out.push(location.pathname + ' ' + el.tagName + '.' + el.className + ' "' + el.textContent.trim().slice(0, 24) + '" ' + ratio.toFixed(2) + ' ' + size + 'px');
      }
      return out.slice(0, 4); })()`)));
  }
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length} contrast/size problems`);
});

await journey('M: enquiry delivery (intercepted), failure and retry', async () => {
  if (!(process.env.ENQUIRY_URL ?? ENQUIRY_URL)) return;
  await b.goto('/request-quote/');
  await b.evaluate("sessionStorage.setItem('failSend', '1')");
  const v = { agency: 'Acme', contact: 'Sam', email: 'sam@acme.example', destinations: 'Rome', travellers: 2, start: iso(20), end: iso(23) };
  for (const [k, val] of Object.entries(v)) await b.fill(`#f-${k}`, val);
  await b.click('.quick-form button.btn');
  await has('.success', 'could not be sent');
  await b.evaluate("sessionStorage.removeItem('failSend')");
  await b.click('[data-resend]');
  await has('.success', 'acknowledgement has been emailed');
  const body = JSON.parse(await b.evaluate("sessionStorage.getItem('sent')"));
  assert.match(body.fields.Reference, /^ATL-2027-\d{5}$/);
  assert.equal(body.fields.email, 'sam@acme.example');
});

await b.close();
const failed = results.filter((r) => r[0] === 'FAIL').length;
console.log(`\n${results.length - failed}/${results.length} journeys passed`);
process.exit(failed ? 1 : 0);
