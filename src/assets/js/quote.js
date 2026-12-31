// Pure package pricing (no DOM). All amounts are demonstration net GBP. Covered by tests/unit.mjs.
import { productById } from './data/products.js';
import { cityBySlug } from './data/destinations.js';
import { VISA, UK_CITIES } from './data/packages.js';

const HOTEL = { 3: 'group', 4: 'central', 5: 'grand' };
const clamp = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

export const defaultChoice = (pkg) => ({ adults: 2, children: 0, stars: 4, rooms: 0, nights: pkg.stops.map(([, n]) => n), transfers: true, intercity: true, visa: false, guide: false, activities: [] });

export function activitiesFor(pkg) {
  return pkg.stops.flatMap(([city]) => [`x-${city}-sic`, `x-${city}-city`, `a-${city}-0`, `a-${city}-1`, `a-${city}-2`].map(productById).filter(Boolean));
}

const vehicleFor = (city, pax) => {
  const [id, seats] = pax <= 3 ? ['mercedes-benz-e-class', 3] : pax <= 7 ? ['mercedes-benz-v-class', 7] : pax <= 8 ? ['mercedes-benz-vito-tourer', 8] : ['coach', 49];
  return { product: productById(`t-${city}-${id}`), count: Math.ceil(pax / seats) };
};

export function quote(pkg, choice) {
  const adults = clamp(choice.adults, 1, 49, 2);
  const children = clamp(choice.children, 0, 49 - adults, 0);
  const pax = adults + children;
  const rooms = clamp(choice.rooms, 0, pax, 0) || Math.ceil(pax / 2);
  const stars = HOTEL[choice.stars] ? Number(choice.stars) : 4;
  const nights = pkg.stops.map(([, n], i) => clamp(choice.nights?.[i], 1, 14, n));
  const lines = [];
  const add = (label, qty, unit, unitPrice) => lines.push({ label, qty, unit, total: unitPrice == null ? null : qty * unitPrice });

  pkg.stops.forEach(([slug], i) => {
    const name = cityBySlug(slug).name;
    add(`${stars}-star hotel with breakfast, ${name}`, rooms * nights[i], 'room-nights', productById(`h-${slug}-${HOTEL[stars]}`).rate);
    if (choice.intercity && i > 0) {
      const from = pkg.stops[i - 1][0];
      const rail = productById(`r-${from}-${slug}`);
      add(`${cityBySlug(from).name} to ${name} by rail`, pax, 'persons', rail ? rail.rate : null);
    }
  });
  if (choice.transfers) {
    [[pkg.stops[0][0], 'Arrival'], [pkg.stops.at(-1)[0], 'Departure']].forEach(([slug, label]) => {
      const { product, count } = vehicleFor(slug, pax);
      add(`${label} transfer, ${cityBySlug(slug).name}`, count, 'vehicle', product.rate);
    });
  }
  const offered = activitiesFor(pkg);
  offered.filter((p) => choice.activities?.includes(p.id)).forEach((p) => {
    const each = p.unit.startsWith('per person');
    add(`${p.name}${p.type === 'attraction' ? `, ${cityBySlug(p.city).name}` : ''}`, each ? pax : 1, each ? 'persons' : 'group', p.rate);
  });
  if (choice.guide) pkg.stops.forEach(([slug]) => add(`Half-day local guide, ${cityBySlug(slug).name}`, 1, 'guide', productById(`g-${slug}`).rate));

  // Visa fees are government charges in their own currency, so they stay outside the package total.
  const visas = [];
  if (choice.visa) {
    const uk = pkg.stops.some(([c]) => UK_CITIES.includes(c));
    const schengen = pkg.stops.some(([c]) => !UK_CITIES.includes(c));
    for (const v of [schengen && VISA.schengen, uk && VISA.uk]) if (v) visas.push({ name: v.name, currency: v.currency, total: adults * v.adult + children * v.child });
  }
  const total = lines.reduce((n, l) => n + (l.total || 0), 0);
  return { adults, children, pax, rooms, stars, nights, totalNights: nights.reduce((a, b) => a + b, 0), lines, visas, total, perPerson: total / pax, unpriced: lines.filter((l) => l.total == null).length };
}

// Day-by-day outline: one day more than the number of nights. Sightseeing is suggested, not included unless ticked.
export function itinerary(pkg, nights) {
  const out = [];
  pkg.stops.forEach(([slug], i) => {
    const city = cityBySlug(slug);
    const see = [...city.attractions];
    for (let d = 0; d < nights[i]; d++) {
      const two = see.splice(0, 2).join(' and ');
      const ideas = two ? `Suggested: ${two}.` : 'Free day at leisure.';
      if (d > 0) out.push({ title: city.name, text: ideas });
      else if (i === 0) out.push({ title: `Arrive in ${city.name}`, text: 'Arrival, check-in and time to settle.' });
      else out.push({ title: `${cityBySlug(pkg.stops[i - 1][0]).name} to ${city.name}`, text: `Travel and check-in. ${two ? `If time allows: ${two}.` : ''}`.trim() });
    }
  });
  out.push({ title: `Depart ${cityBySlug(pkg.stops.at(-1)[0]).name}`, text: 'Check out and departure.' });
  return out;
}
