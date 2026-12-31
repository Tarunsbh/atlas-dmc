import { CURRENCIES, currencyFor } from './util.js';
import { ENQUIRY_URL } from './config.js';
// Local demonstration state. Integration boundary: swap these functions for API calls.
// Passwords are never passed to this module.
const KEY = 'atlas-demo-v1';

export const STATUSES = ['Draft', 'Submitted', 'Under review', 'Additional information required', 'Costing in progress', 'Quotation ready', 'Revision requested', 'Accepted', 'Booking requested', 'Confirmed by DMC', 'Cancelled'];

export const newTrip = () => ({ title: '', startDate: '', adults: 2, children: 0, stops: [] });
const blankEnquiry = () => ({ agency: '', contact: '', email: '', phone: '', lead: '', nationality: '', budget: '', special: '', tripStart: '', tripEnd: '', destinations: '', adults: '', children: '', hotelReq: '', roomReq: '', transportReq: '', tourReq: '', attractionReq: '', guideReq: '', railReq: '', mealReq: '' });
const defaults = () => ({ trip: newTrip(), basket: [], enquiry: blankEnquiry(), requests: [], seq: ENQUIRY_URL ? Math.floor(Math.random() * 90000) : 0, agency: null, currency: currencyFor(Intl.DateTimeFormat().resolvedOptions().timeZone), picked: false, markup: 0, recent: [] });

let memory = null;
export function load() {
  if (memory) return memory;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* corrupt or blocked storage: start clean */ }
  memory = { ...defaults(), ...saved, enquiry: { ...blankEnquiry(), ...saved.enquiry } };
  // An earlier visit saved GBP by default; only a currency the visitor chose overrides the guess.
  if (!memory.picked || !CURRENCIES.includes(memory.currency)) memory.currency = defaults().currency;
  return memory;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* keeps working in memory */ }
  document.dispatchEvent(new CustomEvent('atlas:change'));
}
export function update(fn) { const s = load(); fn(s); save(); return s; }
export function setCurrency(c) { update((s) => { s.currency = c; s.picked = true; }); }
export function reset() { memory = null; try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
globalThis.addEventListener?.('storage', (e) => { if (e.key === KEY) { memory = null; document.dispatchEvent(new CustomEvent('atlas:change')); } });

export const uid = () => Math.random().toString(36).slice(2, 9);
export const nextRef = (s) => `ATL-2027-${String(++s.seq).padStart(5, '0')}`;

export function addToBasket(productId, qty = 1) {
  update((s) => {
    const hit = s.basket.find((b) => b.productId === productId);
    if (hit) hit.qty += qty; else s.basket.push({ productId, qty, optional: false });
  });
}
