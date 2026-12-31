// Static page generator. No dependencies: `node build.mjs` writes dist/.
import { rmSync, mkdirSync, writeFileSync, cpSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page } from './src/templates/layout.mjs';
import * as P from './src/templates/public.mjs';
import * as A from './src/templates/portal.mjs';
import { COUNTRIES, CITIES } from './src/assets/js/data/destinations.js';
import { SERVICE_GROUPS, ALL_SERVICES } from './src/assets/js/data/services.js';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(root, 'src/assets'), join(dist, 'assets'), { recursive: true });

const write = (path, opts) => {
  const file = path.endsWith('.html') ? join(dist, path) : join(dist, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page({ path, ...opts }));
};
const creditsFile = join(root, 'src/credits.json');
const credits = existsSync(creditsFile) ? JSON.parse(readFileSync(creditsFile, 'utf8')) : [];
const pub = (path, title, desc, body) => write(path, { title, desc, body, scripts: ['forms'] });

pub('/', 'Home', 'B2B European DMC for travel agents and tour operators: hotels, transfers, coaches, guides, FIT and group programmes across the UK, Europe and Scandinavia.', P.home());
pub('/destinations/', 'European destinations', 'Explore 15 European countries and their cities with Atlas DMC.', P.destinationsIndex());
for (const c of COUNTRIES) pub(`/destinations/${c.slug}/`, `${c.name} DMC for travel agents`, `${c.tagline}. B2B ground handling in ${c.name}.`, P.countryPage(c));
for (const c of CITIES) pub(c.url, `${c.name}, ${c.country}`, `${c.intro} B2B arrangements in ${c.name}.`, P.cityPage(c));
pub('/services/', 'Services', 'Hotels, transportation, experiences and travel programmes for the travel trade.', P.servicesIndex());
for (const g of SERVICE_GROUPS) pub(g.url, g.nav, g.intro, P.groupPage(g));
for (const s of ALL_SERVICES) pub(s.url, s.name, `${s.summary} B2B service from Atlas DMC.`, P.servicePage(s));
pub('/become-a-partner/', 'Become a Partner', 'Apply to become a Atlas DMC trade partner.', P.partnerPage());
pub('/about/', 'About Us', 'About Atlas DMC, a B2B European destination management company.', P.aboutPage());
pub('/contact/', 'Contact', 'Contact the Atlas DMC destination team.', P.contactPage());
pub('/request-quote/', 'Request a Quote', 'Request a B2B European quotation.', P.quotePage());
pub('/privacy/', 'Prototype and data notice', 'How this demonstration handles data.', P.privacyPage());
pub('/photo-credits/', 'Photography credits', 'Image sources and licences.', P.creditsPage(credits));
pub('/404.html', 'Page not found', 'Page not found.', P.notFound());

write('/partners/login/', { title: 'Partner Login', desc: 'Partner login (demonstration).', portal: true, bodyClass: 'auth-page', body: A.login(), scripts: ['forms'] });
write('/partners/register/', { title: 'Partner Registration', desc: 'Register your agency (demonstration).', portal: true, bodyClass: 'auth-page', body: A.register(), scripts: ['forms'] });
const PORTAL = [
  ['dashboard', 'Dashboard', '', 'dashboard'],
  ['destinations', 'Destinations', 'Find a city and add it to your itinerary.', 'catalogue'],
  ['hotels', 'Hotel search', 'Sample properties and demonstration net rates.', 'catalogue'],
  ['transfers', 'Transport search', 'Transfers, vehicles and rail.', 'catalogue'],
  ['experiences', 'Experiences search', 'Tours, attractions, guides and packages.', 'catalogue'],
  ['itinerary-builder', 'Itinerary builder', 'Plan a multi-country programme, day by day. Saved automatically in this browser.', 'builder'],
  ['enquiry', 'Your enquiry', 'One consolidated request. Review everything before you submit.', 'enquiry'],
  ['quotations', 'Quotations', 'Requests being costed and quotations ready for review.', 'requests'],
  ['booking-requests', 'Booking requests', 'Everything you have submitted, with its current status.', 'requests'],
];
for (const [key, title, intro, script] of PORTAL) write(`/partners/${key}/`, { title, desc: `${title}: partner portal demonstration.`, portal: true, bodyClass: 'portal', body: A.shell(key, title, intro), scripts: [script] });
// Hosting under a subfolder (GitHub Pages project sites): BASE_PATH=/repo-name node build.mjs
// Test builds can override the form key without editing source.
if (process.env.ENQUIRY_KEY !== undefined) writeFileSync(join(dist, 'assets/js/config.js'), `export const ENQUIRY_KEY = ${JSON.stringify(process.env.ENQUIRY_KEY)};\n`);
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const SECTIONS = 'assets|partners|destinations|services|hotels|transportation|experiences|group-travel|become-a-partner|about|contact|request-quote|privacy|photo-credits';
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
