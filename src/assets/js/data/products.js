// DEMONSTRATION CATALOGUE. No real property, supplier, rate or availability is represented.
// Rates are illustrative GBP net figures used to show how price summaries will work.
// Integration boundary: replace searchProducts() with a supplier/contract API call.
import { CITIES, cityBySlug } from './destinations.js';
import { FLEET } from './services.js';

const out = [];
const add = (p) => out.push(p);
const COND = {
  hotel: ['Demonstration record, not a real property', 'Availability is confirmed only by Atlas DMC in writing', 'City tax payable locally where applicable'],
  transfer: ['Demonstration rate', 'Waiting time and night supplements apply per confirmed quote'],
  vehicle: ['Vehicle model or similar category, subject to availability', 'Driver-hour regulations apply'],
  tour: ['Demonstration rate', 'Operating days and weather conditions apply'],
  attraction: ['Demonstration rate', 'Timed entry subject to issuer allocation'],
  guide: ['Demonstration rate', 'Language availability confirmed per date'],
  rail: ['Demonstration rate', 'Seat reservations and supplements may apply'],
  package: ['Demonstration programme and rate', 'Priced finally on travel dates and rooming'],
};

const HOTEL_TIERS = [
  ['grand', 'Grand Hotel', 5, 'Luxury', 310, ['Breakfast', 'Concierge', 'Room upgrade requests']],
  ['maison', 'Boutique House', 4, 'Boutique', 205, ['Breakfast', 'Historic-quarter location']],
  ['central', 'Central Hotel', 4, 'Premium', 165, ['Breakfast', 'Near transport links']],
  ['group', 'Gateway Hotel', 3, 'Group', 105, ['Breakfast', 'Coach access']],
];
CITIES.forEach((c, i) => {
  HOTEL_TIERS.forEach(([key, label, stars, style, rate, inc], j) => {
    add({ id: `h-${c.slug}-${key}`, type: 'hotel', city: c.slug, name: `${c.name.replace('The ', '')} ${label} category`, stars, style, rate: rate + ((i * 7) % 9) * 5, unit: 'per room per night', inclusions: inc,
      desc: `A representative ${stars}-star ${style.toLowerCase()} option used to demonstrate hotel requests in ${c.name}.`, img: j % 2 ? 'hoteli' : c.slug, conditions: COND.hotel });
  });
  const gw = c.gateway.split(',')[0];
  [['mercedes-benz-e-class', 95], ['mercedes-benz-v-class', 140], ['mercedes-benz-vito-tourer', 130]].forEach(([v, rate]) => {
    const veh = FLEET.find((f) => f.slug === v);
    add({ id: `t-${c.slug}-${v}`, type: 'transfer', city: c.slug, name: `Arrival transfer, ${veh.type.toLowerCase()}`, route: `${gw} to ${c.name} hotel`, vehicle: veh.name, seats: veh.seats, rate, unit: 'per vehicle, one way', inclusions: ['Driver', 'Meet-and-greet on request'], desc: `Private transfer: ${gw} to a central hotel.`, img: `fleet:${v}`, conditions: COND.transfer });
  });
  add({ id: `t-${c.slug}-coach`, type: 'transfer', city: c.slug, name: 'Arrival transfer, coach', route: `${gw} to ${c.name} hotel`, vehicle: '49-seat coach', seats: 49, rate: 520, unit: 'per coach, one way', inclusions: ['Driver', 'Luggage hold'], desc: 'Group arrival or departure movement.', img: 'coach', conditions: COND.transfer });
  add({ id: `x-${c.slug}-city`, type: 'tour', city: c.slug, name: `${c.name} highlights, private`, style: 'Private', rate: 320, unit: 'per group, half day', inclusions: ['Guide', 'Itinerary planning'], desc: `Private introduction to ${c.attractions.slice(0, 2).join(' and ')}.`, img: c.slug, conditions: COND.tour });
  add({ id: `x-${c.slug}-sic`, type: 'tour', city: c.slug, name: `${c.name} shared sightseeing`, style: 'SIC', rate: 45, unit: 'per person', inclusions: ['Shared seat', 'Commentary'], desc: 'Seat-in-coach city orientation where operated.', img: c.slug, conditions: COND.tour });
  c.attractions.slice(0, 3).forEach((a, k) => add({ id: `a-${c.slug}-${k}`, type: 'attraction', city: c.slug, name: a, rate: 22 + k * 7, unit: 'per person', inclusions: ['Admission request'], desc: `Admission request for ${a}. Official entry rules and prices vary.`, img: c.slug, conditions: COND.attraction }));
  add({ id: `g-${c.slug}`, type: 'guide', city: c.slug, name: `Local guide, ${c.name}`, style: 'Half day', rate: 210, unit: 'per guide, half day', inclusions: ['English-speaking guide', 'Other languages on request'], desc: `Professional guiding in ${c.name}.`, img: 'guide', conditions: COND.guide });
});
FLEET.forEach((v) => add({ id: `v-${v.slug}`, type: 'vehicle', city: '', name: v.name, style: v.type, seats: v.seats, rate: v.seats > 3 ? 620 : 480, unit: 'per vehicle per day', inclusions: ['Professional driver', 'Daytime disposal'], desc: v.note, img: `fleet:${v.slug}`, conditions: COND.vehicle }));
[[19, 'Minibus', 780], [35, 'Midi coach', 920], [49, 'Touring coach', 1100]].forEach(([seats, name, rate]) => add({ id: `v-coach-${seats}`, type: 'vehicle', city: '', name: `${name}, ${seats} seats`, style: name, seats, rate, unit: 'per vehicle per day', inclusions: ['Professional driver', 'Luggage hold'], desc: 'Partner-supplied group vehicle.', img: 'coach', conditions: COND.vehicle }));
[['london', 'paris', 190, 'Eurostar'], ['paris', 'zurich', 130, 'High-speed rail'], ['zurich', 'lucerne', 30, 'Swiss rail'], ['lucerne', 'interlaken', 34, 'Luzern–Interlaken Express'], ['lucerne', 'milan', 80, 'Gotthard route'], ['milan', 'venice', 50, 'High-speed rail'], ['venice', 'florence', 48, 'High-speed rail'], ['florence', 'rome', 50, 'High-speed rail'], ['amsterdam', 'brussels', 45, 'High-speed rail'], ['vienna', 'salzburg', 55, 'Railjet'], ['madrid', 'barcelona', 85, 'AVE'], ['oslo', 'bergen', 75, 'Bergen Railway']]
  .forEach(([a, b, rate, line]) => add({ id: `r-${a}-${b}`, type: 'rail', city: a, to: b, name: `${cityBySlug(a).name} to ${cityBySlug(b).name}`, style: line, rate, unit: 'per person, 2nd class', inclusions: ['Ticket request', 'Seat reservation where offered'], desc: `${line} sector.`, img: 'rail', conditions: COND.rail }));
[['grand-tour', 'Grand European Introduction', ['london', 'paris', 'lucerne', 'venice', 'rome'], 11, 1890], ['swiss-lakes', 'Swiss Lakes and Peaks', ['zurich', 'lucerne', 'interlaken'], 6, 1420], ['italian-classics', 'Italian Classics', ['venice', 'florence', 'rome'], 7, 1180], ['nordic-capitals', 'Nordic Capitals', ['copenhagen', 'stockholm', 'oslo'], 7, 1540]]
  .forEach(([slug, name, route, nights, rate]) => add({ id: `p-${slug}`, type: 'package', city: route[0], route: route.map((r) => cityBySlug(r).name).join(' · '), stops: route, nights, name, rate, unit: 'per person, twin share', inclusions: ['Hotels with breakfast', 'Intercity travel', 'Arrival and departure transfers'], desc: `${nights} nights across ${route.length} cities.`, img: route[1], conditions: COND.package }));

export const PRODUCTS = out;
export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const searchProducts = ({ types, city, q, stars, style, pax, max }) => PRODUCTS.filter((p) =>
  types.includes(p.type) &&
  (!city || p.city === city || (p.stops || []).includes(city) || p.type === 'vehicle') &&
  (!q || `${p.name} ${p.desc} ${p.route || ''}`.toLowerCase().includes(q.toLowerCase())) &&
  (!stars || p.stars === +stars) && (!style || p.style === style) &&
  (!pax || !p.seats || p.seats >= +pax) && (!max || p.rate <= +max));
