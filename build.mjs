// Static page generator. No dependencies: `node build.mjs` writes dist/.
import { rmSync, mkdirSync, writeFileSync, cpSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, SITE } from './src/templates/layout.mjs';
import { PHOTO_RIGHTS_CONFIRMED } from './src/assets/js/data/company.js';
import * as P from './src/templates/public.mjs';
import * as A from './src/templates/portal.mjs';
import { COUNTRIES, CITIES } from './src/assets/js/data/destinations.js';
import { SERVICE_GROUPS, ALL_SERVICES } from './src/assets/js/data/services.js';
import * as K from './src/templates/knowledge.mjs';
import { FAQ } from './src/content/faq.mjs';
import { ARTICLES } from './src/content/articles.mjs';
import { RESOURCES, csv } from './src/content/resources.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(root, 'src/assets'), join(dist, 'assets'), { recursive: true });
if (!PHOTO_RIGHTS_CONFIRMED) rmSync(join(dist, 'assets/img/fleet'), { recursive: true, force: true });

const write = (path, opts) => {
  const file = path.endsWith('.html') ? join(dist, path) : join(dist, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page({ path, ...opts }));
};
const creditsFile = join(root, 'src/credits.json');
const credits = existsSync(creditsFile) ? JSON.parse(readFileSync(creditsFile, 'utf8')) : [];
const DRAFTS = ['/privacy/', '/terms/', '/cancellation-policy/'];
const indexed = [];
const clip = (s) => (s.length <= 160 ? s : `${s.slice(0, 157).replace(/\s+\S*$/, '')}…`);
const pub = (path, title, desc, body) => {
  if (path !== '/404.html' && !DRAFTS.includes(path)) indexed.push(path);
  write(path, { title, desc: clip(desc), body, scripts: ['forms'] });
};

pub('/', 'Home', 'B2B European DMC for travel agents and tour operators: hotels, transfers, coaches, guides, FIT and group programmes across the UK, Europe and Scandinavia.', P.home());
write('/packages/', { title: 'Holiday packages', desc: 'Customisable European holiday packages for travel agents, with an instant indicative estimate.', body: P.packagesPage(), scripts: ['forms', 'packages'] });
indexed.push('/packages/');
pub('/visa/', 'Visa assistance', 'Schengen and UK visitor visa assistance for travel agents: fees, timing and documents.', P.visaPage());
pub('/destinations/', 'European destinations', 'Explore 15 European countries and their cities with Atlas DMC.', P.destinationsIndex());
for (const c of COUNTRIES) pub(`/destinations/${c.slug}/`, `${c.name} DMC for travel agents`, `${c.tagline}. B2B ground handling in ${c.name}.`, P.countryPage(c));
for (const c of CITIES) pub(c.url, `${c.name} DMC for travel agents`, `${c.intro} B2B arrangements in ${c.name}.`, P.cityPage(c));
pub('/services/', 'Services', 'Hotels, transportation, experiences and travel programmes for the travel trade.', P.servicesIndex());
for (const g of SERVICE_GROUPS) pub(g.url, `${g.name} for travel agents`, `${g.intro} B2B service across Europe from Atlas DMC.`, P.groupPage(g));
for (const s of ALL_SERVICES) pub(s.url, s.name, `${s.summary} B2B service from Atlas DMC.`, P.servicePage(s));
pub('/become-a-partner/', 'Become a Partner', 'Apply to become an Atlas DMC trade partner: a trade-only European DMC for travel agencies and tour operators.', P.partnerPage());
pub('/about/', 'About Us', 'About Atlas DMC, a B2B European destination management company serving travel agents and tour operators.', P.aboutPage());
pub('/contact/', 'Contact', 'Contact the Atlas DMC destination team about European hotels, transfers, coaches, guides and group programmes.', P.contactPage());
pub('/request-quote/', 'Request a Quote', 'Travel agents and tour operators: request a B2B quotation for European FIT, group and MICE programmes.', P.quotePage());
for (const [slug, key] of [['privacy', 'privacy'], ['terms', 'terms'], ['cancellation-policy', 'cancellation'], ['how-we-work', 'how-we-work']]) pub(`/${slug}/`, P.pageMeta(key).title, P.pageMeta(key).desc, P.textPage(key));
pub('/photo-credits/', 'Photography credits', 'Image sources, photographers and licences for the photography on the Atlas DMC website.', P.creditsPage(credits));
pub('/404.html', 'Page not found', 'Page not found.', P.notFound());

const know = (path, title, desc, body, extra) => {
  indexed.push(path);
  write(path, { title, desc: clip(desc), body, scripts: ['knowledge'], ...extra });
};
know('/knowledge/', 'Knowledge centre', 'FAQ, glossary, guides and templates for travel agents and tour operators planning European programmes.', K.knowledgeHub());
know('/faq/', 'B2B travel FAQ', 'Searchable answers on DMCs, quotations, bookings, payments, transport, hotels and groups.', K.faqHub());
for (const c of FAQ) know(`/faq/${c.id}/`, `${c.name}: FAQ`, `${c.name}. ${c.intro}`, K.faqCategory(c));
know('/glossary/', 'Travel trade glossary', 'DMC, net rate, allotment, release period and other travel trade terms explained with examples.', K.glossaryPage());
know('/insights/', 'Insights for the travel trade', 'Practical guides on choosing a DMC, quotations, rooming lists, arrivals and cancellations.', K.insightsPage());
for (const a of ARTICLES) know(`/insights/${a.slug}/`, a.title, a.desc, K.articlePage(a), { article: a });
know('/resources/', 'Resources for travel professionals', 'Printable checklists and CSV templates for quotations, groups and operations.', K.resourcesPage());
for (const r of RESOURCES.filter((x) => x.kind !== 'template')) know(`/resources/${r.slug}/`, r.name || r.title, r.desc, K.checklistPage(r));
mkdirSync(join(dist, 'assets/downloads'), { recursive: true });
for (const r of RESOURCES.filter((x) => x.rows)) writeFileSync(join(dist, `assets/downloads/${r.slug}.csv`), `\ufeff${csv(r.rows)}`);
writeFileSync(join(dist, 'assets/js/data/faq-index.js'), `export default ${JSON.stringify(K.faqIndex())};\n`);

write('/partners/login/', { title: 'Partner Login', desc: 'Partner login (demonstration).', portal: true, bodyClass: 'auth-page', body: A.login(), scripts: ['forms'] });
write('/partners/register/', { title: 'Partner Registration', desc: 'Register your agency (demonstration).', portal: true, bodyClass: 'auth-page', body: A.register(), scripts: ['forms'] });
const PORTAL = [
  ['dashboard', 'Dashboard', '', 'dashboard'],
  ['destinations', 'Destinations', 'Find a city and add it to your itinerary.', 'catalogue'],
  ['hotels', 'Hotel search', 'Hotel categories and demonstration net rates.', 'catalogue'],
  ['transfers', 'Transport search', 'Transfers, vehicles and rail.', 'catalogue'],
  ['experiences', 'Experiences search', 'Tours, attractions, guides and packages.', 'catalogue'],
  ['itinerary-builder', 'Itinerary builder', 'Plan a multi-country programme, day by day. Saved automatically in this browser.', 'builder'],
  ['enquiry', 'Your enquiry', 'One consolidated request. Review everything before you submit.', 'enquiry'],
  ['quotations', 'Quotations', 'Requests being costed and quotations ready for review.', 'requests'],
  ['booking-requests', 'Booking requests', 'Everything you have submitted, with its current status.', 'requests'],
];
for (const [key, title, intro, script] of PORTAL) write(`/partners/${key}/`, { title, desc: `${title}: partner portal demonstration.`, portal: true, bodyClass: 'portal', body: A.shell(key, title, intro), scripts: [script] });
if (process.env.DEMO !== '1') {
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
}
// Hosting under a subfolder (GitHub Pages project sites): BASE_PATH=/repo-name node build.mjs
// Test builds can override the form key without editing source.
if (process.env.ENQUIRY_URL !== undefined) writeFileSync(join(dist, 'assets/js/config.js'), `export const ENQUIRY_URL = ${JSON.stringify(process.env.ENQUIRY_URL)};\n`);
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const SECTIONS = 'assets|partners|destinations|services|hotels|transportation|experiences|group-travel|become-a-partner|about|contact|request-quote|privacy|photo-credits|packages|visa|faq|glossary|insights|knowledge|resources|how-we-work|terms|cancellation-policy';
const rooted = new RegExp(`(["'\`( ])/(?=(?:${SECTIONS})/)`, 'g');
// DEMO=1 keeps a public preview out of search engines.
const demo = process.env.DEMO === '1';
if (base || demo) {
  for (const name of readdirSync(dist, { recursive: true })) {
    if (!/\.(html|css|js)$/.test(name)) continue;
    const file = join(dist, name);
    let text = readFileSync(file, 'utf8');
    if (base) text = text.replace(rooted, `$1${base}/`).replace(/\b(href|action)="\/(?=["?#])/g, `$1="${base}/`);
    if (demo && name.endsWith('.html')) text = text.replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">');
    writeFileSync(file, text);
  }
}
console.log(`Built ${COUNTRIES.length} countries, ${CITIES.length} cities, ${ALL_SERVICES.length} services.`);
