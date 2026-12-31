import { PHOTO_RIGHTS_CONFIRMED } from './data/company.js';
// Small shared helpers: escaping, dates, money, validation, toast.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Dates are handled as yyyy-mm-dd strings in UTC to avoid timezone drift.
const pad = (n) => String(n).padStart(2, '0');
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const addDays = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const diffDays = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);
export const fmtDate = (iso) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : 'Date to be set');

// Prices are held in GBP. These are fallback rates (ECB, 30 December 2026); rates.js refreshes them daily.
export const FX = { GBP: 1, INR: 118.96, EUR: 1.1984, USD: 1.2699, CHF: 1.1037, AED: 4.6637, AUD: 1.9617, SGD: 1.6537 };
export const CURRENCIES = Object.keys(FX);
export function setRates(rates) {
  for (const c of CURRENCIES) if (c !== 'GBP' && Number.isFinite(rates?.[c]) && rates[c] > 0) FX[c] = rates[c];
  if (rates?.USD > 0) FX.AED = rates.USD * 3.6725; // the dirham is pegged to the US dollar
}
// Rupee prices are shown in round figures: nearest 100, or nearest 500 from 10,000.
const round = (n, cur) => { const step = cur !== 'INR' ? 1 : n >= 10000 ? 500 : 100; return Math.round(n / step) * step; };
export const money = (gbp, cur) => new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-GB', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(round(gbp * FX[cur], cur));

// Guessed from the device time zone: no location permission and no IP lookup.
export function currencyFor(zone = '') {
  if (/^Asia\/(Kolkata|Calcutta)$/.test(zone)) return 'INR';
  if (zone === 'Europe/London') return 'GBP';
  if (/^Europe\/(Zurich|Vaduz)$/.test(zone)) return 'CHF';
  if (zone === 'Asia/Dubai') return 'AED';
  if (zone === 'Asia/Singapore') return 'SGD';
  if (zone.startsWith('Australia/')) return 'AUD';
  if (zone.startsWith('Europe/')) return 'EUR';
  return 'USD';
}

export const imgSrc = (key) => (key.startsWith('fleet:') && !PHOTO_RIGHTS_CONFIRMED ? '/assets/img/photo/coach-960.jpg' : key.startsWith('fleet:') ? `/assets/img/fleet/${key.slice(6)}.jpg` : `/assets/img/photo/${key}-960.jpg`);

export function toast(html) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = html;
  (document.querySelector('dialog[open]') || document.body).append(t);
  setTimeout(() => t.remove(), 4500);
}

const MESSAGES = { valueMissing: 'This field is required.', typeMismatch: { email: 'Enter a valid email address, such as name@agency.com.', url: 'Enter a full web address beginning with https://' } };

function problem(el, form) {
  const v = el.validity;
  if (el.required && !String(el.value).trim()) return MESSAGES.valueMissing;
  if (el.type === 'checkbox') return v.valueMissing ? 'Please tick this box to continue.' : '';
  if (v.typeMismatch) return MESSAGES.typeMismatch[el.type] || 'Check this value.';
  if (el.type === 'email' && el.value && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(el.value)) return MESSAGES.typeMismatch.email;
  if (el.type === 'tel' && el.value && !/^\+?[\d\s()-]{7,}$/.test(el.value)) return 'Enter a phone number with at least 7 digits.';
  if (el.type === 'date' && el.value) {
    if (el.hasAttribute('data-future') && el.value < today()) return 'Choose a date from today onwards.';
    const start = el.dataset.after && form.elements[el.dataset.after]?.value;
    if (start && el.value <= start) return 'Departure must be after arrival.';
  }
  if (v.badInput) return 'Enter a valid value.';
  if (v.rangeUnderflow) return `Must be at least ${el.min}.`;
  if (v.rangeOverflow) return `Must be no more than ${el.max}.`;
  if (v.stepMismatch) return 'Enter a whole number.';
  if (v.tooShort || (el.minLength > 0 && el.value.length < el.minLength)) return `Use at least ${el.minLength} characters.`;
  return '';
}

export function validate(form) {
  let first = null;
  for (const el of form.elements) {
    if (!el.name || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue;
    const msg = problem(el, form);
    const box = el.closest('.field, .check');
    let out = box?.querySelector('.error') || (el.type === 'checkbox' && box?.nextElementSibling?.matches('.error') ? box.nextElementSibling : null);
    if (!out && msg && box) { out = document.createElement('p'); out.className = 'error'; el.type === 'checkbox' ? box.after(out) : box.append(out); }
    el.toggleAttribute('aria-invalid', Boolean(msg));
    if (msg) el.setAttribute('aria-invalid', 'true');
    if (out) { out.textContent = msg; out.hidden = !msg; if (msg && out.id) el.setAttribute('aria-describedby', out.id); }
    if (msg && !first) first = el;
  }
  first?.focus();
  return !first;
}
