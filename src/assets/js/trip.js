// Pure itinerary and pricing logic (no DOM). Covered by tests/unit.mjs.
import { cityBySlug } from './data/destinations.js';
import { productById, PRODUCTS } from './data/products.js';
import { addDays, diffDays } from './util.js';
import { uid } from './store.js';

export const MODES = ['To be advised', 'Rail', 'Private vehicle', 'Coach', 'Flight', 'Ferry'];
export const SERVICE_TYPES = [['transfer', 'Transfer'], ['vehicle', 'Private vehicle'], ['tour', 'Sightseeing'], ['attraction', 'Attraction'], ['guide', 'Local guide'], ['meal', 'Meal'], ['note', 'Other request']];
export const ROOMS = ['single', 'double', 'twin', 'triple'];
const CAP = { single: 1, double: 2, twin: 2, triple: 3 };

export const newStop = (city, nights = 2) => ({ id: uid(), city, nights, hotelId: '', stars: '4', rooms: { single: 0, double: 1, twin: 0, triple: 0 }, meals: 'Breakfast only', notes: '', mode: 'To be advised', services: [] });
export const newService = (day, type, label, productId = '') => ({ id: uid(), day, type, label, productId });
export const paxOf = (trip) => (+trip.adults || 0) + (+trip.children || 0);
export const roomCount = (stop) => ROOMS.reduce((n, r) => n + (+stop.rooms[r] || 0), 0);
export const bedCount = (stop) => ROOMS.reduce((n, r) => n + (+stop.rooms[r] || 0) * CAP[r], 0);
export const totalNights = (trip) => trip.stops.reduce((n, s) => n + s.nights, 0);

export function schedule(trip) {
  let night = 0;
  return trip.stops.map((s) => {
    const arrive = trip.startDate ? addDays(trip.startDate, night) : '';
    const depart = trip.startDate ? addDays(arrive, s.nights) : '';
    const out = { ...s, arrive, depart, firstDay: night + 1 };
    night += s.nights;
    return out;
  });
}

// One entry per calendar day; the final departure day belongs to the last stop.
export function days(trip) {
  const stops = schedule(trip);
  const list = [];
  stops.forEach((s, i) => {
    const count = s.nights + (i === stops.length - 1 ? 1 : 0);
    for (let d = 0; d < count; d++) {
      list.push({ number: s.firstDay + d, date: s.arrive ? addDays(s.arrive, d) : '', stopId: s.id, index: d, city: s.city,
        overnight: d < s.nights ? cityBySlug(s.city).name : 'Departure', travel: d === 0 && i > 0 ? { from: stops[i - 1].city, to: s.city, mode: s.mode } : null,
        services: s.services.filter((x) => x.day === d) });
    }
  });
  return list;
}

export function setNights(trip, i, nights) {
  const stop = trip.stops[i];
  stop.nights = Math.min(30, Math.max(1, Math.round(+nights) || 1));
  const last = stop.nights - (i === trip.stops.length - 1 ? 0 : 1);
  stop.services.forEach((x) => { x.day = Math.min(x.day, last); });
}
export function moveStop(trip, from, to) {
  if (to < 0 || to >= trip.stops.length) return;
  trip.stops.splice(to, 0, ...trip.stops.splice(from, 1));
  trip.stops.forEach((_, i) => setNights(trip, i, trip.stops[i].nights));
}
export function duplicateDay(trip, stopId, day) {
  const stop = trip.stops.find((s) => s.id === stopId);
  if (!stop || stop.nights >= 30) return;
  const copies = stop.services.filter((x) => x.day === day).map((x) => ({ ...x, id: uid(), day: day + 1 }));
  stop.services.forEach((x) => { if (x.day > day) x.day += 1; });
  stop.services.push(...copies);
  stop.nights += 1;
}
// Set an explicit arrival/departure date for a stop.
export function setArrival(trip, i, date) {
  if (i === 0) { trip.startDate = date; return true; }
  const prevArrive = schedule(trip)[i - 1].arrive;
  if (!prevArrive || diffDays(prevArrive, date) < 1) return false;
  setNights(trip, i - 1, diffDays(prevArrive, date));
  return true;
}
export function setDeparture(trip, i, date) {
  const arrive = schedule(trip)[i].arrive;
  if (!arrive || diffDays(arrive, date) < 1) return false;
  setNights(trip, i, diffDays(arrive, date));
  return true;
}

const perPerson = (p) => p.unit.startsWith('per person');
const unitName = (p) => (perPerson(p) ? 'persons' : p.unit.replace(/^per /, '').split(',')[0].replace(' per day', ' day'));
const line = (category, label, qty, unit, unitPrice, optional = false) => ({ category, label, qty, unit, unitPrice, optional, total: unitPrice == null ? null : qty * unitPrice });

export function tripLines(trip) {
  const pax = paxOf(trip);
  const out = [];
  schedule(trip).forEach((s, i) => {
    const name = cityBySlug(s.city).name;
    const hotel = productById(s.hotelId);
    const rooms = roomCount(s);
    if (rooms) out.push(line('Hotels', hotel ? `${hotel.name}, ${name}` : `${s.stars}-star hotel, ${name}`, rooms * s.nights, 'room-nights', hotel ? hotel.rate : null));
    if (i > 0) {
      const from = trip.stops[i - 1].city;
      const rail = s.mode === 'Rail' && PRODUCTS.find((p) => p.type === 'rail' && p.city === from && p.to === s.city);
      out.push(line(s.mode === 'Rail' ? 'Rail' : 'Transportation', `${cityBySlug(from).name} to ${name} (${s.mode.toLowerCase()})`, rail ? pax : 1, rail ? 'persons' : 'sector', rail ? rail.rate : null));
    }
    s.services.forEach((x) => {
      const p = productById(x.productId);
      const category = { transfer: 'Transportation', vehicle: 'Transportation', tour: 'Tours', attraction: 'Attractions', guide: 'Guides', meal: 'Meals', note: 'Other' }[x.type];
      const qty = p ? (perPerson(p) ? pax : 1) : 1;
      out.push(line(category, x.label.includes(name) ? x.label : `${x.label}, ${name}`, qty, p ? unitName(p) : 'request', p ? p.rate : null));
    });
  });
  return out;
}

export function basketLines(basket) {
  const cat = { hotel: 'Hotels', transfer: 'Transportation', vehicle: 'Transportation', rail: 'Rail', tour: 'Tours', attraction: 'Attractions', guide: 'Guides', package: 'Packages' };
  return basket.flatMap((b) => {
    const p = productById(b.productId);
    if (!p) return [];
    const unit = { hotel: 'room-nights', rail: 'persons' }[p.type] || unitName(p);
    const where = p.city && p.type !== 'rail' ? `, ${cityBySlug(p.city).name}` : '';
    return [{ ...line(cat[p.type], `${p.name}${where}${b.date ? ` (${b.date})` : ''}`, b.qty, unit, p.rate, b.optional), productId: p.id }];
  });
}

export function totals(lines) {
  const sum = (f) => lines.filter(f).reduce((n, l) => n + (l.total || 0), 0);
  return { core: sum((l) => !l.optional), optional: sum((l) => l.optional), unpriced: lines.filter((l) => l.total == null).length };
}

// Items that still need an answer before the programme can be costed.
export function openItems(trip) {
  const pax = paxOf(trip);
  const out = [];
  if (!trip.startDate) out.push('Arrival date not set');
  trip.stops.forEach((s, i) => {
    const name = cityBySlug(s.city).name;
    if (!roomCount(s)) out.push(`${name}: no rooms requested`);
    else if (bedCount(s) < pax) out.push(`${name}: rooms sleep ${bedCount(s)} of ${pax} travellers`);
    if (roomCount(s) && !s.hotelId) out.push(`${name}: hotel to be proposed`);
    if (i > 0 && s.mode === 'To be advised') out.push(`${name}: travel from previous city not chosen`);
    s.services.forEach((x) => {
      const p = productById(x.productId);
      if (p?.seats && p.seats < pax) out.push(`${name}: ${x.label} seats ${p.seats}, fewer than ${pax} travellers`);
    });
  });
  return out;
}
