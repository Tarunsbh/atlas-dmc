// Behaviour shared by every page: navigation, autocomplete, date picker, image fallback.
import { $, $$, esc, today, toast, money } from './util.js';
import { load, setCurrency } from './store.js';
import { refreshRates } from './rates.js';
import { COUNTRIES, CITIES } from './data/destinations.js';
import { reset } from './store.js';
import './analytics.js';

/* mega menus: pointer hover plus explicit toggle button for keyboard and touch */
const megas = $$('.has-mega');
const setMega = (li, open) => { li.classList.toggle('open', open); $('.mega-toggle', li).setAttribute('aria-expanded', String(open)); };
megas.forEach((li) => {
  let timer, hovered = false;
  li.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hovered = true; clearTimeout(timer); megas.forEach((o) => o !== li && setMega(o, false)); setMega(li, true); });
  li.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; hovered = false; timer = setTimeout(() => setMega(li, false), 160); });
  $('.mega-toggle', li).addEventListener('click', (e) => { // a mouse click on a menu that hover has just opened must not close it
    const open = (hovered && e.detail > 0) || !li.classList.contains('open'); megas.forEach((o) => setMega(o, false)); setMega(li, open); });
  li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) setMega(li, false); });
});
document.addEventListener('click', (e) => { if (!e.target.closest('.has-mega')) megas.forEach((o) => setMega(o, false)); });

/* mobile drawer */
const burger = $('.burger');
const drawer = $('#drawer');
const setDrawer = (open) => {
  burger.setAttribute('aria-expanded', String(open)); drawer.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  for (const el of [$('#main'), $('.site-footer')]) if (el) el.inert = open;
  if (open) drawer.style.top = `${$('.site-header').getBoundingClientRect().bottom}px`;
};
burger?.addEventListener('click', () => setDrawer(drawer.hidden));
matchMedia('(min-width: 1101px)').addEventListener('change', (e) => e.matches && drawer && !drawer.hidden && setDrawer(false));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  megas.forEach((o) => setMega(o, false));
  if (drawer && !drawer.hidden) { setDrawer(false); burger.focus(); }
});

/* destination autocomplete */
const PLACES = [...CITIES.map((c) => ({ name: c.name, note: c.country, url: c.url })), ...COUNTRIES.map((c) => ({ name: c.name, note: 'Country', url: `/destinations/${c.slug}/` }))];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
let acId = 0;
export function autocomplete(input) {
  if (input.dataset.acReady) return;
  input.dataset.acReady = '1';
  const multi = input.dataset.autocomplete === 'multi';
  const wrap = document.createElement('div'); wrap.className = 'ac';
  input.replaceWith(wrap); wrap.append(input);
  const list = document.createElement('ul'); list.className = 'ac-list'; list.id = `ac-${++acId}`; list.role = 'listbox'; list.hidden = true; wrap.append(list);
  Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': list.id, 'aria-expanded': 'false' }).forEach(([k, v]) => input.setAttribute(k, v));
  let items = [], active = -1;
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; };
  const term = () => (multi ? input.value.split(',').pop() : input.value).trim();
  const paint = () => {
    list.innerHTML = items.map((p, i) => `<li role="option" id="${list.id}-${i}" aria-selected="${i === active}" data-i="${i}"><span>${esc(p.name)}</span><small>${esc(p.note)}</small></li>`).join('');
    if (active >= 0) input.setAttribute('aria-activedescendant', `${list.id}-${active}`);
  };
  const pick = (p) => {
    if (multi) input.value = [...input.value.split(',').slice(0, -1).map((s) => s.trim()), p.name].filter(Boolean).join(', ');
    else input.value = p.name;
    close();
    input.dispatchEvent(new CustomEvent('ac:pick', { bubbles: true, detail: p }));
  };
  input.addEventListener('input', () => {
    const q = norm(term());
    // Names (or words) that start with the term come before mid-word matches.
    const rank = (p) => (norm(p.name).startsWith(q) ? 0 : norm(p.name).split(' ').some((w) => w.startsWith(q)) ? 1 : 2);
    items = q ? PLACES.filter((p) => norm(p.name).includes(q)).sort((x, y) => rank(x) - rank(y)).slice(0, 8) : [];
    active = -1; list.hidden = !items.length; input.setAttribute('aria-expanded', String(!!items.length)); paint();
  });
  input.addEventListener('keydown', (e) => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : items.length - 1 + (active < 0 ? 1 : 0))) % items.length; paint(); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(items[active]); }
    else if (e.key === 'Escape') { e.stopPropagation(); close(); }
  });
  list.addEventListener('pointerdown', (e) => { e.preventDefault(); const li = e.target.closest('li'); if (li) pick(items[+li.dataset.i]); });
  input.addEventListener('blur', close);
}

/* date picker: calendar popover for mouse users; touch devices keep the native control */
const fine = matchMedia('(pointer: fine)').matches;
let cal;
const closeCal = () => { cal?.remove(); cal = null; };
function openCal(input, month) {
  closeCal();
  const min = input.min || (input.hasAttribute('data-future') ? today() : '1900-01-01');
  const after = input.dataset.after && input.form?.elements[input.dataset.after]?.value;
  const base = new Date(`${month || input.value || after || (min > today() ? min : today())}T00:00:00Z`);
  const y = base.getUTCFullYear(), m = base.getUTCMonth();
  const iso = (d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  cal = document.createElement('div'); cal.className = 'cal'; cal.role = 'dialog'; cal.setAttribute('aria-label', 'Choose date');
  cal.innerHTML = `<div class="cal-head"><button type="button" data-m="-1" aria-label="Previous month">‹</button><span>${base.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span><button type="button" data-m="1" aria-label="Next month">›</button></div>
  <div class="cal-grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<span>${d}</span>`).join('')}${'<i></i>'.repeat(offset)}${Array.from({ length: days }, (_, i) => { const v = iso(i + 1); return `<button type="button" data-v="${v}" aria-pressed="${v === input.value}" aria-label="${v}" ${v < min || (after && v <= after) ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}</div>`;
  const host = input.closest('dialog') || document.body;
  host.append(cal);
  const r = input.getBoundingClientRect();
  cal.style.top = `${r.bottom + scrollY + 4}px`;
  cal.style.left = `${Math.min(r.left + scrollX, scrollX + document.documentElement.clientWidth - 326)}px`;
  cal.addEventListener('pointerdown', (e) => e.preventDefault());
  cal.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.m) return openCal(input, new Date(Date.UTC(y, m + +b.dataset.m, 1)).toISOString().slice(0, 10));
    input.value = b.dataset.v; closeCal();
    input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
if (fine) {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('input[type="date"]');
    if (el) { e.preventDefault(); openCal(el); } else if (!e.target.closest('.cal')) closeCal();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Tab') closeCal(); });
}

/* date inputs: keep native min in step with the rules */
export function prepare(root = document) {
  $$('[data-autocomplete]', root).forEach(autocomplete);
  $$('input[type="date"][data-future]', root).forEach((i) => { i.min = today(); });
}
prepare();

/* broken images fall back to a tinted panel */
const fail = (img) => { img.classList.add('broken'); img.removeAttribute('srcset'); };
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && !e.target.classList.contains('broken')) fail(e.target); }, true);

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-reset]')) { reset(); toast('Demonstration data cleared from this browser.'); }
});

/* prices written into the pages in GBP are shown in the visitor's currency */
const paintPrices = () => {
  const cur = load().currency;
  $$('[data-gbp]').forEach((el) => { el.textContent = money(+el.dataset.gbp, cur); });
  $$('[data-cur-global]').forEach((el) => { el.value = cur; });
};
document.addEventListener('change', (e) => { if (e.target.matches('[data-cur-global]')) setCurrency(e.target.value); });
document.addEventListener('atlas:change', paintPrices);
paintPrices();
refreshRates();
