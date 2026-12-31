// Search and filtering for the FAQ, glossary and guides.
import { $, $$, esc, toast } from './util.js';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const words = (s) => norm(s).split(/\s+/).filter(Boolean);
const has = (text, term) => words(term).every((w) => text.includes(w));
const count = (n, noun) => { $('[data-k-count]').textContent = `${n} ${noun}${n === 1 ? '' : 's'}`; };
const input = $('[data-k-search]');

const faq = $('[data-faq-search]');
if (faq) {
  const { default: index } = await import('./data/faq-index.js');
  const results = $('[data-k-results]');
  const browse = $('[data-k-browse]');
  const run = () => {
    const term = input.value.trim();
    browse.hidden = Boolean(term);
    if (!term) { results.innerHTML = ''; $('[data-k-count]').textContent = ''; return; }
    // Matches in the question rank above matches found only in the answer.
    const hits = index.filter((i) => has(norm(`${i.q} ${i.a}`), term)).sort((a, b) => has(norm(b.q), term) - has(norm(a.q), term));
    count(hits.length, 'answer');
    results.innerHTML = hits.slice(0, 20).map((h, n) => `<details class="faq"${n ? '' : ' open'}><summary>${esc(h.q)}</summary><p>${esc(h.a)}</p><p class="hint">${esc(h.c)} · ${esc(h.b)} · <a href="${h.u}">Open with related questions</a></p></details>`).join('')
      || '<p class="empty">No answer found. Try fewer words, or <a href="/contact/">ask our team</a>.</p>';
  };
  input.value = new URLSearchParams(location.search).get('q') || '';
  input.addEventListener('input', run);
  run();
} else if (input) {
  const items = $$('[data-k-item]');
  const chips = $$('.chip');
  const key = chips[0] && ('topic' in chips[0].dataset ? 'topic' : 'letter');
  let chosen = '';
  const run = () => {
    let n = 0;
    items.forEach((el) => {
      const show = has(norm(`${el.textContent} ${el.dataset.tags || ''}`), input.value) && (!chosen || el.dataset[key] === chosen);
      el.hidden = !show; if (show) n++;
    });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset[key] === chosen)));
    count(n, key === 'letter' ? 'term' : key === 'topic' ? 'guide' : 'question');
  };
  input.addEventListener('input', run);
  chips.forEach((c) => c.addEventListener('click', () => { chosen = c.dataset[key]; run(); }));
  // A link to one answer opens it.
  const open = () => { const el = location.hash ? document.getElementById(location.hash.slice(1)) : null; if (el?.matches('details')) el.open = true; if (el?.hidden) { chosen = ''; input.value = ''; run(); el.scrollIntoView(); } };
  addEventListener('hashchange', open);
  open();
  const q = new URLSearchParams(location.search).get('tag');
  if (q) { input.value = q; run(); }
}

$('[data-print]')?.addEventListener('click', () => print());
$('[data-share]')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); toast('Link copied.'); } catch { toast('Copy the address from your browser bar.'); }
});
