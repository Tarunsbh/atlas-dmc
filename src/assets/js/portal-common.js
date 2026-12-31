// Portal chrome (currency, enquiry count) and shared price table.
import { $, esc, money } from './util.js';
import { load, update } from './store.js';
import { totals } from './trip.js';

export function initChrome(render) {
  const select = $('[data-currency]');
  const paint = () => {
    const s = load();
    select.value = s.currency;
    $('[data-count]').textContent = s.basket.length + (s.trip.stops.length ? 1 : 0);
    $('[data-count]').setAttribute('aria-label', 'items in your enquiry');
  };
  select.addEventListener('change', () => { update((s) => { s.currency = select.value; }); render(); });
  document.addEventListener('atlas:change', paint);
  paint();
  // Centre the current tab without moving the page itself.
  const current = $('.portal-nav [aria-current]');
  if (current) { const row = current.parentElement; row.scrollLeft = current.offsetLeft - row.offsetLeft - (row.clientWidth - current.offsetWidth) / 2; }
}

export function priceTable(lines, cur, { markup = 0 } = {}) {
  if (!lines.length) return '<p class="meta">No services added yet.</p>';
  const t = totals(lines);
  const row = (l) => `<tr><td>${esc(l.label)}<br><span class="meta">${l.category}</span></td><td class="num">${l.qty} ${esc(l.unit)}</td><td class="num">${l.unitPrice == null ? '—' : money(l.unitPrice, cur)}</td><td class="num">${l.total == null ? 'On request' : money(l.total, cur)}</td></tr>`;
  const core = lines.filter((l) => !l.optional);
  const opt = lines.filter((l) => l.optional);
  return `<div class="table-wrap"><table><thead><tr><th scope="col">Service</th><th scope="col" class="num">Quantity</th><th scope="col" class="num">Unit (${cur})</th><th scope="col" class="num">Total</th></tr></thead>
  <tbody>${core.map(row).join('')}${opt.length ? `<tr><th colspan="4" scope="colgroup">Optional services</th></tr>${opt.map(row).join('')}` : ''}</tbody>
  <tfoot><tr><td colspan="3">Estimated total, priced items</td><td class="num">${money(t.core, cur)}</td></tr>
  ${t.optional ? `<tr><td colspan="3">Optional services, if taken</td><td class="num">${money(t.optional, cur)}</td></tr>` : ''}
  ${markup > 0 ? `<tr><td colspan="3">Your client price at ${esc(markup)}% markup</td><td class="num">${money(t.core * (1 + markup / 100), cur)}</td></tr>` : ''}</tfoot></table></div>
  <p class="hint">Demonstration net rates, not a quotation.${t.unpriced ? ` ${t.unpriced} item${t.unpriced > 1 ? 's are' : ' is'} on request and not included in the total.` : ''} Currency conversion uses fixed illustrative rates.</p>`;
}
