// Home page quick price: the same calculator as /packages/, re-priced on every change.
import { $, money } from './util.js';
import { load } from './store.js';
import { packageBySlug } from './data/packages.js';
import { defaultChoice, quote } from './quote.js';

const form = $('[data-quick]');
function paint() {
  const pkg = packageBySlug(form.elements.p.value);
  const q = quote(pkg, { ...defaultChoice(pkg), adults: form.elements.adults.value, children: form.elements.children.value, stars: Number(form.elements.stars.value) });
  const cur = load().currency;
  $('[data-quick-total]', form).textContent = money(q.total, cur);
  $('[data-quick-each]', form).textContent = `${money(q.perPerson, cur)} per person`;
}
form.addEventListener('input', paint);
document.addEventListener('change', paint);
paint();
