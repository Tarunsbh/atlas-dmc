import { COUNTRIES, REGIONS, cityBySlug } from '../assets/js/data/destinations.js';
import { SERVICE_GROUPS } from '../assets/js/data/services.js';
import { CURRENCIES } from '../assets/js/util.js';
import { COMPANY, contactLinks, PHOTO_RIGHTS_CONFIRMED } from '../assets/js/data/company.js';
import { SITE_VERIFICATION } from '../assets/js/config.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function img(key, alt, { sizes = '(max-width: 800px) 100vw, 50vw', eager = false, cls = '' } = {}) {
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  if (key.startsWith('fleet:') && !PHOTO_RIGHTS_CONFIRMED) return img('coach', 'A touring coach on a European road', { sizes, eager, cls });
  if (key.startsWith('fleet:')) return `<img class="${cls}" src="/assets/img/fleet/${key.slice(6)}.jpg" alt="${esc(alt)}" width="800" height="700" ${load} decoding="async">`;
  return `<img class="${cls}" src="/assets/img/photo/${key}-960.jpg" srcset="/assets/img/photo/${key}-960.jpg 960w, /assets/img/photo/${key}-1920.jpg 1920w" sizes="${sizes}" alt="${esc(alt)}" width="960" height="640" ${load} decoding="async">`;
}

// Concept mark: an "A" drawn as a route between waypoints.
export const MARK = `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M8 41 24 8l16 33" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 30h18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="1 5" stroke-linecap="round"/><circle cx="24" cy="8" r="3.600" fill="#C77D62"/></svg>`;
export const logo = (href = '/') => `<a class="logo" href="${href}" aria-label="Atlas DMC home">${MARK}<span><b>Atlas</b><small>DMC</small></span></a>`;

const NAV = [
  ['Destinations', '/destinations/', 'dest'], ['Services', '/services/', 'svc'], ['Holidays', '/packages/'], ['Visa', '/visa/'], ['Hotels', '/hotels/'],
  ['Transportation', '/transportation/'], ['Activities', '/experiences/'], ['Group Travel', '/group-travel/'], ['Knowledge', '/knowledge/'], ['About Us', '/about/'],
];

const megaDest = () => `<div class="mega" id="mega-dest"><div class="wrap mega-grid mega-dest">
${REGIONS.map((r) => `<div><p class="label">${r}</p><ul>${COUNTRIES.filter((c) => c.region === r).map((c) => `<li><a href="/destinations/${c.slug}/">${c.name}</a></li>`).join('')}</ul></div>`).join('')}
<a class="mega-feature" href="/destinations/switzerland/lucerne/">${img('lucerne', 'Chapel Bridge, Lucerne', { sizes: '260px' })}<span>Featured city <b>${cityBySlug('lucerne').name}</b></span></a>
<p class="mega-foot"><a class="arrow" href="/destinations/">All destinations and city search</a></p></div></div>`;

const megaSvc = () => `<div class="mega" id="mega-svc"><div class="wrap mega-grid mega-svc">
${SERVICE_GROUPS.map((g) => `<div><p class="label"><a href="${g.url}">${g.name}</a></p><ul>${g.items.map((i) => `<li><a href="/services/${i.slug}/">${i.name}</a></li>`).join('')}</ul></div>`).join('')}
</div></div>`;

const curSelect = () => `<select class="cur-select" data-cur-global aria-label="Currency">${CURRENCIES.map((c) => `<option>${c}</option>`).join('')}</select>`;

const header = (path) => `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap header-row">${logo()}
<nav aria-label="Main" class="main-nav"><ul>${NAV.map(([t, h, m]) => {
  const cur = (h === '/' ? path === '/' : path.startsWith(h)) ? ' aria-current="page"' : '';
  return `<li${m ? ' class="has-mega"' : ''}><a href="${h}"${cur}>${t}</a>${m ? `<button class="mega-toggle" aria-expanded="false" aria-controls="mega-${m}" aria-label="Open ${t} menu"></button>` : ''}${m === 'dest' ? megaDest() : m === 'svc' ? megaSvc() : ''}</li>`;
}).join('')}</ul></nav>
<div class="header-actions">${curSelect()}<a class="link" href="/partners/login/">Partner Login</a><a class="link" href="/become-a-partner/">Become a Partner</a><a class="btn btn-accent btn-sm" href="/request-quote/">Request a Quote</a></div>
<button class="burger" aria-expanded="false" aria-controls="drawer"><span></span><span class="sr">Menu</span></button>
</div></header>
<div class="drawer" id="drawer" hidden>
<form class="drawer-search" action="/destinations/" role="search"><label class="sr" for="drawer-q">Search destinations</label><input id="drawer-q" name="q" data-autocomplete placeholder="Search a city or country" autocomplete="off"><button class="btn btn-sm">Search</button></form>
<nav aria-label="Mobile">
<a href="/">Home</a>
<details><summary>Destinations</summary><a href="/destinations/">All destinations</a>${COUNTRIES.map((c) => `<a href="/destinations/${c.slug}/">${c.name}</a>`).join('')}</details>
<details><summary>Services</summary><a href="/services/">All services</a>${SERVICE_GROUPS.map((g) => `<a href="${g.url}">${g.name}</a>`).join('')}</details>
${NAV.slice(2).map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}<a href="/contact/">Contact</a>
</nav>
<div class="drawer-actions">${curSelect()}<a class="btn btn-accent" href="/request-quote/">Request a Quote</a><a class="btn" href="/become-a-partner/">Become a Partner</a><a class="btn btn-line" href="/partners/login/">Partner Login</a></div>
</div>`;

const footer = () => `<footer class="site-footer"><div class="wrap footer-grid">
<div class="footer-brand">${logo()}<p>Europe, Beautifully Connected.<br>B2B destination management for travel professionals.</p>
<p>${contactLinks('<br>')}</p></div>
<div><p class="label">Destinations</p>${['united-kingdom', 'france', 'switzerland', 'italy', 'germany', 'norway'].map((s) => `<a href="/destinations/${s}/">${COUNTRIES.find((c) => c.slug === s).name}</a>`).join('')}<a href="/destinations/">View all</a></div>
<div><p class="label">Services</p>${SERVICE_GROUPS.map((g) => `<a href="${g.url}">${g.name}</a>`).join('')}</div>
<div><p class="label">Partners</p><a href="/become-a-partner/">Become a Partner</a><a href="/partners/login/">Partner Login</a><a href="/request-quote/">Request a Quote</a><a href="/europe-dmc-for-indian-travel-agents/">For Indian Agents</a><a href="/faq/">FAQ</a><a href="/glossary/">Glossary</a><a href="/insights/">Insights</a><a href="/resources/">Resources</a><a href="/about/">About Us</a><a href="/contact/">Contact</a></div>
</div>
<div class="wrap footer-base">
<p><a href="/photo-credits/">Photography credits</a> <a href="/privacy/">Privacy &amp; data notice</a></p></div></footer>`;

// Search engines need absolute addresses. The Pages workflow sets SITE_URL; change the default with a custom domain.
export const SITE = (process.env.SITE_URL || 'https://tarunsbh.github.io/atlas-dmc').replace(/\/+$/, '');
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const text = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();

const keywordsFor = (title, path) => {
  if (path === '/') return 'Europe DMC, destination management company Europe, B2B travel supplier, DMC for travel agents, Europe ground handling, group tour DMC';
  const place = path.match(/^\/destinations\/(?:[^/]+\/)?([^/]+)\/$/)?.[1];
  if (place) { const n = title.replace(/ DMC.*$/, ''); return `${n} DMC, ${n} ground handling, ${n} tour operator for agents, ${n} B2B packages, ${n} group travel`; }
  return `${title}, Europe DMC, B2B travel, travel agents`;
};

// Structured data is built only from what the page visibly shows.
function structured(path, body, article) {
  const out = [];
  if (article) out.push({ '@context': 'https://schema.org', '@type': 'Article', headline: article.title, description: article.desc, datePublished: '2026-12-31', dateModified: '2026-12-31', mainEntityOfPage: `${SITE}${path}`, author: { '@type': 'Organization', name: COMPANY.name }, publisher: { '@type': 'Organization', name: COMPANY.name } });
  const service = path.match(/^\/(destinations|services)\/.+|^\/(hotels|transportation|experiences|group-travel|visa|europe-dmc-for-indian-travel-agents)\/$/);
  const h1 = body.match(/<h1[^>]*>(.*?)<\/h1>/s);
  if (service && h1) out.push({ '@context': 'https://schema.org', '@type': 'Service', name: text(h1[1]), url: `${SITE}${path}`, serviceType: 'Destination management for the travel trade', provider: { '@id': `${SITE}/#organisation` }, audience: { '@type': 'BusinessAudience', audienceType: 'Travel agents and tour operators' } });
  {
    out.push({ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#organisation`, name: COMPANY.name, url: `${SITE}/`,
      logo: `${SITE}/assets/img/brand/mark.svg`, ...(COMPANY.email && { email: COMPANY.email }), ...(COMPANY.phone && { telephone: COMPANY.phone }),
      description: 'B2B European destination management company for travel agents and tour operators.', areaServed: COUNTRIES.map((c) => c.name) });
    out.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: COMPANY.name, url: `${SITE}/`, publisher: { '@id': `${SITE}/#organisation` } });
  }
  const trail = body.match(/<nav class="crumbs"[^>]*><ol>(.*?)<\/ol>/s);
  if (trail) out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [...trail[1].matchAll(/<li[^>]*>(?:<a href="([^"]*)">)?(.*?)(?:<\/a>)?<\/li>/g)]
      .map(([, href, name], i) => ({ '@type': 'ListItem', position: i + 1, name: text(name), item: `${SITE}${href || path}` })) });
  return out.map(ld).join('');
}

export function page({ path, title, desc, body, scripts = [], portal = false, bodyClass = '', article, keywords }) {
  const full = path === '/' ? 'Europe DMC for Travel Agents & Tour Operators | Atlas DMC' : (title.length > 53 ? title : `${title} | Atlas DMC`);
  const hidden = portal || path === '/404.html' || path === '/privacy/';
  const image = body.match(/src="(\/assets\/img\/(?:photo|fleet)\/[^"]+)"/)?.[1] || '/assets/img/photo/hero-960.jpg';
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="${esc(keywords || keywordsFor(title, path))}">
<meta name="author" content="Atlas DMC">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Atlas DMC">
<meta property="og:image" content="${SITE}${image}"><meta property="og:image:alt" content="${esc(title)}"><meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(full)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}${image}">
${hidden ? '' : `<link rel="canonical" href="${SITE}${path}"><meta property="og:url" content="${SITE}${path}">${structured(path, body, article)}`}
${path === '/' && SITE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(SITE_VERIFICATION)}">` : ''}
<meta name="theme-color" content="#F5F1E8">
<meta name="robots" content="${hidden ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'}">
<link rel="icon" href="/assets/img/brand/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/base.css"><link rel="stylesheet" href="/assets/css/site.css">${portal ? '<link rel="stylesheet" href="/assets/css/portal.css">' : ''}
</head>
<body class="${bodyClass}">
${portal ? body : `${header(path)}<main id="main">${body}</main>${footer()}`}
<script type="module" src="/assets/js/core.js"></script>
${scripts.map((s) => `<script type="module" src="/assets/js/${s}.js"></script>`).join('\n')}
</body>
</html>`;
}
