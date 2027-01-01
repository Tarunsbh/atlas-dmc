import { readFileSync } from 'node:fs';
// node --test tests/unit.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/assets/js/trip.js';
import { newTrip, nextRef } from '../src/assets/js/store.js';
import { COUNTRIES, CITIES, cityBySlug, countryBySlug } from '../src/assets/js/data/destinations.js';
import { SERVICE_GROUPS } from '../src/assets/js/data/services.js';

const trip = () => Object.assign(newTrip(), { startDate: '2027-05-01', stops: [T.newStop('london', 2), T.newStop('paris', 3)] });

test('dates and days follow nights, with one departure day', () => {
  const t = trip();
  assert.deepEqual(T.schedule(t).map((s) => [s.arrive, s.depart]), [['2027-05-01', '2027-05-03'], ['2027-05-03', '2027-05-06']]);
  const d = T.days(t);
  assert.equal(d.length, 6);
  assert.equal(d.at(-1).overnight, 'Departure');
  assert.equal(d[2].travel.from, 'london');
});
test('reordering keeps services inside their stop', () => {
  const t = trip();
  t.stops[1].services = [T.newService(3, 'transfer', 'Departure')];
  T.moveStop(t, 1, 0);
  assert.equal(t.stops[0].city, 'paris');
  assert.equal(t.stops[0].services[0].day, 2);
});
test('duplicating a day copies services and shifts later ones', () => {
  const t = trip();
  t.stops[1].services = [T.newService(0, 'guide', 'A'), T.newService(1, 'tour', 'B')];
  T.duplicateDay(t, t.stops[1].id, 0);
  assert.equal(t.stops[1].nights, 4);
  assert.deepEqual(t.stops[1].services.map((s) => `${s.label}${s.day}`).sort(), ['A0', 'A1', 'B2']);
});
test('arrival and departure edits reject impossible dates', () => {
  const t = trip();
  assert.equal(T.setDeparture(t, 0, '2027-05-01'), false);
  assert.equal(T.setArrival(t, 1, '2027-05-01'), false);
  assert.equal(T.setArrival(t, 1, '2027-05-05'), true);
  assert.equal(t.stops[0].nights, 4);
});
test('pricing: room-nights, per-person and on-request lines', () => {
  const t = trip();
  t.adults = 4;
  Object.assign(t.stops[0], { hotelId: 'h-london-group', rooms: { single: 0, double: 0, twin: 2, triple: 0 } });
  t.stops[0].services = [T.newService(0, 'attraction', 'Tower', 'a-london-0'), T.newService(0, 'meal', 'Dinner')];
  const l = T.tripLines(t);
  assert.equal(l[0].qty, 4);
  assert.equal(l[0].total, 4 * l[0].unitPrice);
  assert.equal(l.find((x) => x.category === 'Attractions').qty, 4);
  assert.equal(l.find((x) => x.category === 'Meals').total, null);
  const tot = T.totals([...l, ...T.basketLines([{ productId: 'g-paris', qty: 1, optional: true }])]);
  assert.equal(tot.optional, 210);
  assert.ok(tot.unpriced >= 2);
});
test('open items flag under-sized rooms and vehicles for a group of 35', () => {
  const t = trip();
  t.adults = 35;
  t.stops[0].services = [T.newService(0, 'transfer', 'Van', 't-london-mercedes-benz-v-class')];
  const items = T.openItems(t).join('|');
  assert.match(items, /sleep 2 of 35/);
  assert.match(items, /seats 7/);
});
test('references are sequential', () => {
  const s = { seq: 0 };
  assert.equal(nextRef(s), 'ATL-2027-00001');
  assert.equal(nextRef(s), 'ATL-2027-00002');
});
test('destination and service data has no dangling references', () => {
  for (const c of COUNTRIES) {
    assert.ok(c.cities.length, c.slug);
    c.nearby.forEach((n) => assert.ok(countryBySlug(n), `${c.slug} nearby ${n}`));
    c.itineraries.forEach((i) => i.route.forEach((r) => assert.ok(cityBySlug(r), `${c.slug} route ${r}`)));
  }
  SERVICE_GROUPS.forEach((g) => g.cities.forEach((x) => assert.ok(cityBySlug(x), x)));
  assert.equal(new Set(CITIES.map((c) => c.slug)).size, CITIES.length);
});

test('mailer: owner gets the enquiry, requester gets a fixed acknowledgement once', () => {
  const sent = [], seen = {};
  const run = new Function('MailApp', 'Session', 'CacheService', 'ContentService', `${readFileSync(new URL('../google-apps-script/enquiries.gs', import.meta.url), 'utf8')}; return doPost;`)(
    { getRemainingDailyQuota: () => 100, sendEmail: (m) => sent.push(m) },
    { getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' }) },
    { getScriptCache: () => ({ get: (k) => seen[k], put: (k, v) => { seen[k] = v; } }) },
    { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
  );
  const post = (fields) => run({ postData: { contents: JSON.stringify({ subject: 'Enquiry', fields }) } });
  assert.deepEqual(post({ email: 'sam@acme.example', Reference: 'ATL-2027-00001', Requirements: 'buy-now.example' }), { success: true, acknowledged: true });
  assert.deepEqual(sent.map((m) => m.to), ['owner@example.com', 'sam@acme.example']);
  assert.equal(sent[0].replyTo, 'sam@acme.example');
  assert.ok(!sent[1].body.includes('buy-now'));
  assert.equal(post({ email: 'sam@acme.example' }).acknowledged, false);
  assert.equal(post({ email: 'a@b.co,c@d.co' }).success, false);
});

test('package quotes: every package prices, and options change the total', async () => {
  const { PACKAGES } = await import('../src/assets/js/data/packages.js');
  const { quote, defaultChoice, activitiesFor } = await import('../src/assets/js/quote.js');
  for (const p of PACKAGES) {
    const q = quote(p, defaultChoice(p));
    assert.equal(q.unpriced, 0, p.slug);
    assert.ok(q.total > 0 && activitiesFor(p).length >= p.stops.length, p.slug);
  }
  const p = PACKAGES[0];
  const base = quote(p, defaultChoice(p));
  assert.equal(base.rooms, 1);
  assert.ok(quote(p, { ...defaultChoice(p), stars: 5 }).total > base.total);
  assert.ok(quote(p, { ...defaultChoice(p), transfers: false }).total < base.total);
  const visa = quote(p, { ...defaultChoice(p), children: 1, visa: true });
  assert.deepEqual(visa.visas.map((v) => v.total), [225, 405]);
  const odd = quote(p, { ...defaultChoice(p), adults: 999, children: -4, nights: ['x', 99], rooms: 500 });
  assert.deepEqual([odd.adults, odd.children, odd.nights, odd.rooms], [49, 0, [2, 14], 49]);
});

test('itineraries have one more day than nights', async () => {
  const { PACKAGES, nightsOf, duration } = await import('../src/assets/js/data/packages.js');
  const { itinerary } = await import('../src/assets/js/quote.js');
  for (const p of PACKAGES) assert.equal(itinerary(p, p.stops.map(([, n]) => n)).length, nightsOf(p) + 1, p.slug);
  assert.equal(duration(4), '4N / 5D');
  assert.equal(new Set(PACKAGES.map((p) => p.slug)).size, PACKAGES.length);
});

test('currency follows the time zone and converts from GBP', async () => {
  const { currencyFor, money, setRates, FX } = await import('../src/assets/js/util.js');
  assert.deepEqual(['Asia/Kolkata', 'Asia/Calcutta', 'Europe/London', 'Europe/Paris', 'Europe/Zurich', 'Asia/Dubai', 'America/New_York', ''].map(currencyFor), ['INR', 'INR', 'GBP', 'EUR', 'CHF', 'AED', 'USD', 'USD']);
  assert.equal(money(1000, 'INR'), '₹1,19,000');
  const before = FX.INR;
  setRates({ INR: 'bad', USD: -1 });
  assert.equal(FX.INR, before);
});

test('crm: leads are saved once, formulas are neutralised and overdue follow-ups are emailed', () => {
  const rows = [], mail = [], props = {};
  const chain = new Proxy(function () {}, { get: () => chain, apply: () => chain });
  const sheet = { setName: () => sheet, setFrozenRows() {}, appendRow: (r) => rows.push(r), getLastRow: () => rows.length, getDataRange: () => ({ getValues: () => rows }), getParent: () => ({ getUrl: () => 'sheet-url' }),
    getRange: (a) => (typeof a === 'number' ? { getValues: () => rows.map((r) => r.slice(5, 7)), setFontWeight() {} } : { setDataValidation() {}, setNumberFormat() {} }) };
  const book = { getSheets: () => [sheet], getSheetByName: () => sheet, insertSheet: () => ({ appendRow() {} }), getId: () => 'id' };
  const gs = new Function('MailApp', 'Session', 'CacheService', 'ContentService', 'SpreadsheetApp', 'PropertiesService', 'LockService', 'ScriptApp', `${readFileSync(new URL('../google-apps-script/enquiries.gs', import.meta.url), 'utf8')}; return { doPost, setup, remindFollowUps };`)(
    { getRemainingDailyQuota: () => 100, sendEmail: (...m) => mail.push(m) },
    { getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' }) },
    { getScriptCache: () => ({ get() {}, put() {} }) },
    { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    { create: () => book, openById: () => book, newDataValidation: () => chain },
    { getScriptProperties: () => ({ getProperty: (k) => props[k], setProperty: (k, v) => { props[k] = v; } }) },
    { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    { getProjectTriggers: () => [], newTrigger: () => chain },
  );
  gs.setup();
  const post = () => gs.doPost({ postData: { contents: JSON.stringify({ subject: 'Package ATL-2027-00002', fields: { Reference: 'ATL-2027-00002', email: 'sam@acme.example', Agency: '=HYPERLINK("x")', Package: 'Swiss', Adults: 2, Children: 1 } }) } });
  post(); post();
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[1][1], rows[1][6], rows[1][7], rows[1][12], rows[1][13]], ['New', 'Package request', `'=HYPERLINK("x")`, 'Swiss', '3']);
  mail.length = 0;
  gs.remindFollowUps();
  assert.equal(mail.length, 0);
  rows[1][2] = new Date(0);
  gs.remindFollowUps();
  assert.equal(mail[0][1], '1 Atlas DMC follow-ups due');
});
