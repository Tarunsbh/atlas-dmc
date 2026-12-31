import { md } from '../content/md.mjs';
import { FAQ, BASIS } from '../content/faq.mjs';
import { TERMS } from '../content/glossary.mjs';
import { ARTICLES, UPDATED } from '../content/articles.mjs';
import { RESOURCES } from '../content/resources.mjs';
import { slug } from '../content/faq.mjs';
import { esc } from './layout.mjs';

const crumbs = (list) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map(([t, h]) => (h ? `<li><a href="${h}">${t}</a></li>` : `<li aria-current="page">${t}</li>`)).join('')}</ol></nav>`;
const head = (trail, h1, lede, extra = '') => `<section class="page-head"><div class="wrap">${crumbs(trail)}<h1>${h1}</h1><p class="lede">${lede}</p>${extra}</div></section>`;
const links = (list) => `<ul class="pill-links">${list.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>`;
const cta = (label, href, text = 'Tell us the route, dates and traveller numbers.') => `<aside class="k-cta"><p>${text}</p><a class="btn btn-accent" href="${href}">${label}</a></aside>`;
const searchBox = (id, label) => `<div class="field k-search"><label for="${id}">${label}</label><input id="${id}" type="search" autocomplete="off" data-k-search></div><p class="result-count" aria-live="polite" data-k-count></p>`;
const count = () => FAQ.reduce((n, c) => n + c.items.length, 0);
export const minutes = (a) => Math.max(1, Math.round((a.intro + a.sections.map((s) => s.join(' ')).join(' ')).replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));

export const knowledgeHub = () => `${head([['Home', '/'], ['Knowledge']], 'Knowledge for travel professionals', 'Answers, definitions, guides and working templates for planning European ground programmes.')}
<section class="section tight"><div class="wrap"><ul class="k-index">
<li><a href="/faq/"><b>Trade FAQ</b><span>${count()} answers in ${FAQ.length} categories, searchable</span></a></li>
<li><a href="/glossary/"><b>Glossary</b><span>${TERMS.length} travel trade terms, A to Z</span></a></li>
<li><a href="/insights/"><b>Insights</b><span>${ARTICLES.length} practical guides on quotations, groups and operations</span></a></li>
<li><a href="/resources/"><b>Resources</b><span>${RESOURCES.length} checklists and templates</span></a></li>
<li><a href="/destinations/"><b>Destination notes</b><span>Seasons, stay length and planning points by country</span></a></li>
</ul></div></section>
<section class="section tint"><div class="wrap"><h2>Latest guides</h2>${articleList(ARTICLES.slice(0, 4))}<a class="arrow" href="/insights/">All guides</a></div></section>`;

export const faqHub = () => `${head([['Home', '/'], ['Knowledge', '/knowledge/'], ['FAQ']], 'B2B travel FAQ', 'Search questions and answers, or browse by category.')}
<section class="section tight"><div class="wrap narrow" data-faq-search>${searchBox('faq-q', 'Search the FAQ, for example “net rate”')}
<div data-k-results></div>
<div data-k-browse><ul class="k-index">${FAQ.map((c) => `<li><a href="/faq/${c.id}/"><b>${c.name}</b><span>${c.items.length} questions. ${c.intro}</span></a></li>`).join('')}</ul></div>
${cta('Contact our team', '/contact/', 'Not answered here?')}</div></section>`;

export const faqCategory = (c) => `${head([['Knowledge', '/knowledge/'], ['FAQ', '/faq/'], [c.name]], c.name, c.intro)}
<section class="section tight"><div class="wrap narrow">${searchBox('cat-q', 'Filter these questions')}
<div data-k-list>${c.items.map((i) => `<details class="faq" id="${i.id}" data-k-item><summary>${i.q}</summary><p>${i.a}</p><p>${i.more}</p><p class="hint">${BASIS[i.basis]}. <a href="/faq/${c.id}/#${i.id}">Link to this answer</a></p></details>`).join('')}</div>
<h2 class="k-sub">Related</h2>${links(c.related)}
<h2 class="k-sub">Other categories</h2>${links(FAQ.filter((x) => x.id !== c.id).map((x) => [x.name, `/faq/${x.id}/`]))}
${cta(c.id === 'working-with-atlas' ? 'Become a travel partner' : 'Request a proposal', c.id === 'working-with-atlas' ? '/become-a-partner/' : '/request-quote/')}</div></section>`;

export const faqIndex = () => FAQ.flatMap((c) => c.items.map((i) => ({ q: i.q, a: `${i.a} ${i.more}`, b: BASIS[i.basis], c: c.name, u: `/faq/${c.id}/#${i.id}` })));

export const glossaryPage = () => {
  const letters = [...new Set(TERMS.map((t) => t.term[0].toUpperCase()))];
  return `${head([['Home', '/'], ['Knowledge', '/knowledge/'], ['Glossary']], 'Travel trade glossary', 'Working definitions for agents and operators. Contract wording always takes priority over a general definition. Examples are hypothetical.')}
<section class="section tight"><div class="wrap narrow">${searchBox('term-q', 'Search terms')}
<div class="chips" role="group" aria-label="Filter by first letter"><button class="chip" aria-pressed="true" data-letter="">All</button>${letters.map((l) => `<button class="chip" aria-pressed="false" data-letter="${l}">${l}</button>`).join('')}</div>
<dl class="k-terms" data-k-list>${TERMS.map((t) => `<div id="${slug(t.term)}" data-k-item data-letter="${t.term[0].toUpperCase()}"><dt>${t.term}</dt><dd><p><b>${t.meaning}</b> ${t.use}</p><p class="meta">Example: ${t.example}</p><p class="meta">Related: ${t.related.map((r) => `<a href="#${slug(r)}">${r}</a>`).join(', ')}</p></dd></div>`).join('')}</dl>
${cta('Request a proposal', '/request-quote/')}</div></section>`;
};

const FEATURED = ['what-is-a-dmc', 'group-travel-planning-europe', 'schengen-visa-guide-for-travel-agents'];
const articleList = (list) => `<ul class="k-articles">${list.map((a) => `<li data-k-item data-topic="${a.topic}" data-tags="${(a.tags || []).join(', ')}"><p class="label">${a.topic} · ${minutes(a)} min read</p><h3><a href="/insights/${a.slug}/">${a.title}</a></h3><p>${a.desc}</p></li>`).join('')}</ul>`;

export const insightsPage = () => `${head([['Home', '/'], ['Knowledge', '/knowledge/'], ['Insights']], 'Insights for the travel trade', 'Practical guides to quoting, contracting and operating European programmes.')}
<section class="section tight"><div class="wrap narrow">${searchBox('art-q', 'Search guides')}
<div class="chips" role="group" aria-label="Topic"><button class="chip" aria-pressed="true" data-topic="">All</button>${[...new Set(ARTICLES.map((a) => a.topic))].map((t) => `<button class="chip" aria-pressed="false" data-topic="${t}">${t}</button>`).join('')}</div>
<h2 class="k-sub">Featured</h2>${articleList(ARTICLES.filter((a) => FEATURED.includes(a.slug))).replace(/ data-k-item/g, '')}<h2 class="k-sub">All guides, latest first</h2><div data-k-list>${articleList(ARTICLES)}</div></div></section>`;

export const articlePage = (a) => `${head([['Knowledge', '/knowledge/'], ['Insights', '/insights/'], [a.title]], a.title, a.desc, `<p class="meta">Atlas DMC editorial · ${a.topic} · ${minutes(a)} min read · Published and checked ${UPDATED}</p>${a.audience ? `<p class="meta">For: ${a.audience}</p>` : ''}`)}
<section class="section tight"><article class="wrap narrow k-article">
<p class="intro">${a.intro}</p>
<nav class="k-toc" aria-label="Contents"><p class="label">Contents</p><ol>${a.sections.map(([h]) => `<li><a href="#${slug(h)}">${h}</a></li>`).join('')}</ol></nav>
${a.sections.map(([h, b]) => `<h2 id="${slug(h)}">${h}</h2>${b}`).join('')}
${a.sources.length ? `<h2>Sources</h2><ul>${a.sources.map(([t, u]) => `<li><a href="${u}" rel="noopener">${t}</a></li>`).join('')}</ul>` : '<p class="meta">Based on general trade practice. Check the terms and rules that apply to your booking.</p>'}
<p class="meta">General information, not legal or financial advice. Example figures are hypothetical.</p>
${cta(a.cta[0], a.cta[1])}
<h2 class="k-sub">Related</h2>${links(a.related)}
<h2 class="k-sub">More guides</h2>${links(ARTICLES.filter((x) => x.slug !== a.slug).sort((x, y) => (y.topic === a.topic) - (x.topic === a.topic)).slice(0, 3).map((x) => [x.title, `/insights/${x.slug}/`]))}
${a.tags?.length ? `<p class="meta">Tags: ${a.tags.map((t) => `<a href="/insights/?tag=${encodeURIComponent(t)}">${t}</a>`).join(', ')}</p>` : ''}
<p><button type="button" class="textbtn" data-share>Copy link to this guide</button></p>
</article></section>`;

const KIND = { guide: 'Guide', checklist: 'Printable checklist', template: 'CSV template', sample: 'Sample itinerary (illustrative)' };
const open_ = (r) => r.kind === 'template' ? `<a class="arrow" href="/assets/downloads/${r.slug}.csv" download>Download CSV</a>` : `<a class="arrow" href="/resources/${r.slug}/">Open ${r.kind === 'sample' ? 'itinerary' : r.kind}</a>`;

export const resourcesPage = () => `${head([['Home', '/'], ['Knowledge', '/knowledge/'], ['Resources']], 'Resources', 'Free working documents. Pages print to paper or PDF; CSV files open in any spreadsheet.')}
<section class="section tight"><div class="wrap narrow">${Object.entries({ guide: 'Guides', checklist: 'Checklists', template: 'Templates', sample: 'Sample itineraries' }).map(([k, t]) => `<h2 class="k-sub">${t}</h2><ul class="k-articles">${RESOURCES.filter((r) => r.kind === k).map((r) => `<li><p class="label">${KIND[k]}</p><h3>${r.name || r.title}</h3><p>${r.desc}</p><p>${open_(r)}</p></li>`).join('')}</ul>`).join('')}
<h2 class="k-sub">Glossary</h2><p><a class="arrow" href="/assets/downloads/atlas-dmc-glossary.pdf" download>Download the glossary (PDF)</a></p></div></section>`;

const printButton = '<p><button type="button" class="btn btn-line" data-print>Print or save as PDF</button></p>';
export const checklistPage = (r) => {
  const name = r.name || r.title;
  const top = head([['Knowledge', '/knowledge/'], ['Resources', '/resources/'], [name]], name, r.desc, printButton);
  if (r.kind === 'guide') return `${top}<section class="section tight"><div class="wrap narrow k-article">${md(r.body)}</div></section>`;
  if (r.kind === 'sample') {
    const [cols, ...rows] = r.rows;
    return `${top}<section class="section tight"><div class="wrap k-article"><p>Illustrative planning sketch. No price, availability or supplier is implied. Travel times are approximate.</p><p><a class="arrow" href="/assets/downloads/${r.slug}.csv" download>Download CSV</a></p>
${rows.map((d) => `<h2 class="k-sub">Day ${d[0]}: ${esc(d[2])}</h2><dl class="arrange">${cols.slice(1).map((c, i) => `<div><dt>${c}</dt><dd>${esc(d[i + 1])}</dd></div>`).join('')}</dl>`).join('')}
<p><a class="btn" href="/request-quote/">Request a Tailor-Made Proposal</a></p></div></section>`;
  }
  return `${top}<section class="section tight"><div class="wrap narrow">${r.groups.map(([h, items]) => `<h2 class="k-sub">${h}</h2><ul class="k-check">${items.map((i) => `<li><label class="check"><input type="checkbox"> <span>${esc(i)}</span></label></li>`).join('')}</ul>`).join('')}</div></section>`;
};
