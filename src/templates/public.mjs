import { COUNTRIES, CITIES, REGIONS, cityBySlug, countryBySlug } from '../assets/js/data/destinations.js';
import { SERVICE_GROUPS, ALL_SERVICES, FLEET } from '../assets/js/data/services.js';
import { CURRENCIES } from '../assets/js/util.js';
import { COMPANY, CLAIMS_VERIFIED, contactLinks, PHOTO_RIGHTS_CONFIRMED } from '../assets/js/data/company.js';
import { GUIDES, ENTRY } from '../content/guides.mjs';
import { ARTICLES } from '../content/articles.mjs';
import { img, esc } from './layout.mjs';
import { ENQUIRY_URL, ANALYTICS_ID } from '../assets/js/config.js';
import { PACKAGES, VISA, nightsOf, duration } from '../assets/js/data/packages.js';
import { defaultChoice, quote } from '../assets/js/quote.js';
import { productById } from '../assets/js/data/products.js';

export const sends = Boolean(process.env.ENQUIRY_URL ?? ENQUIRY_URL);
const trap = '<input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off">';

const crumbs = (list) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map(([t, h]) => (h ? `<li><a href="${h}">${t}</a></li>` : `<li aria-current="page">${t}</li>`)).join('')}</ol></nav>`;
const head = (label, h, p, link) => `<div class="sec-head"><div><p class="label">${label}</p><h2>${h}</h2></div>${p || link ? `<div>${p ? `<p>${p}</p>` : ''}${link ? `<a class="arrow" href="${link[1]}">${link[0]}</a>` : ''}</div>` : ''}</div>`;
const cta = (h = 'Have a programme in mind?', p = 'Send the route, dates and traveller numbers. Our destination team reviews every request before quoting.') => `<section class="cta-band"><div class="wrap"><div><h2>${h}</h2><p>${p}</p></div><div class="btns"><a class="btn btn-accent" href="/request-quote/">Request a Quote</a><a class="btn btn-ghost" href="/become-a-partner/">Become a Partner</a></div></div></section>`;

export const field = (name, label, { type = 'text', required = false, options, value = '', attrs = '', wide = false, hint = '' } = {}) => {
  const id = `f-${name}`;
  const req = required ? 'required' : '';
  const control = options
    ? `<select id="${id}" name="${name}" ${req} ${attrs}><option value="">Select</option>${options.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`
    : type === 'textarea'
      ? `<textarea id="${id}" name="${name}" rows="4" ${req} ${attrs}>${esc(value)}</textarea>`
      : `<input id="${id}" name="${name}" type="${type}" value="${esc(value)}" ${req} ${attrs}>`;
  return `<div class="field${wide ? ' wide' : ''}"><label for="${id}">${label}${required ? '' : ' <em>optional</em>'}</label>${control}${hint ? `<p class="hint">${hint}</p>` : ''}<p class="error" id="${id}-err" hidden></p></div>`;
};

const moreFields = () => `${field('adults', 'Adults', { type: 'number', attrs: 'min="0" max="500" inputmode="numeric"' })}
${field('children', 'Children', { type: 'number', attrs: 'min="0" max="500" inputmode="numeric"', hint: 'Add ages under requirements.' })}
${field('rooms', 'Room requirements', { attrs: 'placeholder="e.g. 5 twin, 1 single"' })}
${field('stars', 'Hotel category', { options: ['3-star', '4-star', '5-star', 'Mixed or not sure'] })}
${field('travelType', 'Travel type', { options: ['FIT', 'Group', 'Luxury', 'Family', 'MICE', 'Incentive', 'Educational', 'Religious', 'Other'] })}
${field('budget', 'Estimated budget', { attrs: 'placeholder="Amount and currency"' })}
${field('services', 'Required services', { wide: true, attrs: 'placeholder="Hotels, transfers, coach, rail, guides, meals…"' })}`;

export const quickForm = (context = '', { full = false } = {}) => `<form class="form quick-form" data-form="public-enquiry" novalidate>
<input type="hidden" name="context" value="${esc(context)}">${trap}
<div class="fields">
${field('agency', 'Agency name', { required: true, attrs: 'autocomplete="organization"' })}
${field('contact', 'Your name', { required: true, attrs: 'autocomplete="name"' })}
${field('email', 'Business email', { type: 'email', required: true, attrs: 'autocomplete="email"' })}
${field('phone', 'Phone or WhatsApp', { type: 'tel', attrs: 'autocomplete="tel" placeholder="+44 20 0000 0000"' })}
${field('country', 'Country', { attrs: 'autocomplete="country-name"' })}
${field('destinations', 'Destinations or route', { required: true, value: context, attrs: 'data-autocomplete="multi" autocomplete="off"' })}
${field('travellers', 'Passengers', { type: 'number', attrs: 'min="1" max="500" inputmode="numeric"' })}
${field('start', 'Arrival date', { type: 'date', attrs: 'data-future' })}
${field('end', 'Departure date', { type: 'date', attrs: 'data-future data-after="start"' })}
${field('notes', 'Additional requirements', { type: 'textarea', wide: true, hint: 'Do not include passport numbers or health details.' })}
</div>
<details class="more-fields"${full ? ' open' : ''}><summary>Rooms, hotel category, services and budget</summary><div class="fields">${moreFields()}</div></details>
<button class="btn btn-accent">Request a Tailor-Made Proposal</button>
<p class="hint">${sends ? 'Your details are emailed to Atlas DMC, and an acknowledgement is sent to your address. <a href="/privacy/">How we handle them</a>.' : 'Prototype: submission is simulated and stored only in this browser. Nothing is sent.'}</p>
</form>`;

const enquirySection = (context, title = 'Enquire about this') => `<section class="section tint" id="enquire"><div class="wrap split-form"><div><p class="label">B2B enquiry</p><h2>${title}</h2><p>For travel agents and tour operators. A request is not a reservation: nothing is booked until Atlas DMC confirms it in writing.</p></div>${quickForm(context)}</div></section>`;

const cityTile = (slug, cls = '') => { const c = cityBySlug(slug); return `<a class="tile ${cls}" href="${c.url}">${img(c.slug, `${c.name}, ${c.country}`)}<span><b>${c.name}</b><small>${c.country}</small></span></a>`; };

const gbp = (n) => `<span data-gbp="${Math.round(n)}">£${Math.round(n).toLocaleString('en-GB')}</span>`;
const packageCards = (list) => `<div class="pkg-grid">${list.map((p) => { const q = quote(p, defaultChoice(p)); return `<a class="pkg-card" href="/packages/?p=${p.slug}">${img(p.img, p.name, { sizes: '(max-width: 700px) 100vw, 33vw' })}<div><h3>${p.name}</h3><p class="pkg-meta"><b>${duration(q.totalNights)}</b> · <b>${p.stops.map(([c]) => cityBySlug(c).name).join(', ')}</b></p><p><b>From ${gbp(q.perPerson)}</b> per person, indicative</p><span class="arrow">Customise and price</span></div></a>`; }).join('')}</div>`;

export function packagesPage() {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Holidays']])}<h1>Holiday packages</h1><p class="lede">Pick a package, change anything, and the estimate updates as you go.</p></div></section>
<section class="section tight" id="packager"><div class="wrap">
<div class="field pkg-choose"><label for="o-pkg">Choose a package (${PACKAGES.length})</label><select id="o-pkg" data-pkg>${[...new Set(PACKAGES.map(nightsOf))].sort((x, y) => x - y).map((n) => `<optgroup label="${duration(n)}">${PACKAGES.filter((p) => nightsOf(p) === n).map((p) => `<option value="${p.slug}">${p.name}</option>`).join('')}</optgroup>`).join('')}</select></div>
<noscript><p class="notice warn">The live price calculator needs JavaScript.</p></noscript>
<div class="pkg-layout"><div class="form">
<h2>Travellers and hotels</h2><div class="fields">
<div class="field"><label for="o-adults">Adults</label><input id="o-adults" type="number" min="1" max="49" value="2" data-opt="adults" inputmode="numeric"></div>
<div class="field"><label for="o-children">Children (6–11)</label><input id="o-children" type="number" min="0" max="48" value="0" data-opt="children" inputmode="numeric"></div>
<div class="field"><label for="o-stars">Hotel category</label><select id="o-stars" data-opt="stars"><option value="3">3-star</option><option value="4" selected>4-star</option><option value="5">5-star</option></select></div>
<div class="field"><label for="o-rooms">Rooms <em>blank = twin share</em></label><input id="o-rooms" type="number" min="1" max="49" data-opt="rooms" inputmode="numeric"></div>
<div class="field"><label for="o-cur">Currency</label><select id="o-cur" data-currency>${CURRENCIES.map((c) => `<option>${c}</option>`).join('')}</select></div></div>
<h2>Nights</h2><div class="fields" data-nights></div>
<h2>Included services</h2>
<label class="check"><input type="checkbox" data-opt="transfers" checked> <span>Private airport or station transfers</span></label>
<label class="check"><input type="checkbox" data-opt="intercity" checked> <span>Rail between cities</span></label>
<label class="check"><input type="checkbox" data-opt="guide"> <span>Half-day local guide in each city</span></label>
<label class="check"><input type="checkbox" data-opt="visa"> <span>Visa assistance (show government fees)</span></label>
<h2>Activities</h2><div data-activities></div>
<h2>Day-by-day plan</h2><ol class="pkg-days" data-days></ol></div>
<aside class="pkg-quote panel-box" id="quote" data-quote aria-live="polite"></aside></div>
<div class="pkg-send" id="send"><h2>Request this package</h2><form class="form" data-package-form novalidate>${trap}<div class="fields">
${field('agency', 'Agency name', { required: true })}${field('contact', 'Your name', { required: true })}${field('email', 'Business email', { type: 'email', required: true })}${field('phone', 'Phone', { type: 'tel' })}${field('start', 'Arrival date', { type: 'date', required: true, attrs: 'data-future' })}
</div><button class="btn btn-accent">Submit request</button>
<p class="hint">${sends ? 'Your details and selections are emailed to Atlas DMC. <a href="/privacy/">How we handle them</a>.' : 'Prototype: nothing is sent.'}</p></form></div>
<div class="pkg-bar" data-bar></div></div></section>
<section class="section tint"><div class="wrap">${[...new Set(PACKAGES.map(nightsOf))].sort((x, y) => x - y).map((n) => `<h2>${duration(n)} packages</h2>${packageCards(PACKAGES.filter((p) => nightsOf(p) === n))}`).join('')}</div></section>`;
}

const qa = (list) => `<div class="qa">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }).replace(/</g, '\\u003c')}</script>`;
const CASCADE = 'https://www.eeas.europa.eu/delegations/india/european-union-adopts-more-favourable-schengen-visa-rules-indians_en';

export function indiaPage() {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['For Indian travel agents']])}<h1>Europe DMC for Indian travel agents</h1><p class="lede">Send us the route and the group, and ask for hotels, transfers, coaches, guides and meals across the UK and Europe as one written B2B proposal.</p><div class="btns"><a class="btn btn-accent" href="#enquire">Request a proposal</a><a class="btn btn-line" href="/packages/">See sample packages in INR</a></div></div></section>
<section class="section"><div class="wrap intro-grid"><div><h2>What to put in your request</h2><ul class="ticks"><li>Cities in order, travel month and number of nights</li><li>Adults, children with ages, and rooming split</li><li>Meal needs: vegetarian, Jain, halal or Indian dinners, and on which days</li><li>Hotel category and how far from the centre is acceptable</li><li>Visa status of the travellers and the date the group must be named</li><li>Budget per person in INR, and whether it includes flights</li></ul></div>
<div><h2>Planning points for Indian groups</h2><p>School holidays in May and June are a common family travel window and fall in a busy European season, so ask early about rooms, coach availability and timed attraction tickets.</p><p>Vegetarian and Jain meals need to be named precisely and confirmed with each restaurant. Triple rooms and extra beds vary by property and are often smaller than expected.</p><p>A coach day is limited by drivers' hours rules, so long sightseeing days followed by a late dinner need checking before you sell them.</p></div></div></section>
<section class="section tint"><div class="wrap narrow"><h2>Common routes to start from</h2><p>These are outlines, not fixed departures or confirmed availability.</p><ul class="ticks"><li><a href="/destinations/switzerland/">Switzerland</a>: Zurich, Lucerne and Interlaken with mountain excursions</li><li><a href="/destinations/france/">France</a> and Switzerland: Paris, then rail or road to the lakes</li><li><a href="/destinations/italy/">Italy</a>: Venice, Florence and Rome</li><li><a href="/destinations/united-kingdom/">United Kingdom</a> with Paris: London and Paris by train</li></ul></div></section>
<section class="section"><div class="wrap narrow"><h2>Questions from agents in India</h2>${qa([
    ['How early should a Schengen application be made?', 'Applications can be lodged up to 6 months before travel and should be lodged at least 15 days before. In the busy season, appointment availability can be the real limit, so plan several weeks earlier.'],
    ['Can frequent travellers from India get multiple-entry Schengen visas?', `The EU adopted more favourable rules for Indian nationals living in India in April 2024: a two-year multiple-entry visa can follow two visas lawfully used in the previous three years, subject to passport validity. <a href="${CASCADE}" rel="noopener">EU delegation to India</a>.`],
    ['Are your website prices final?', 'No. Package prices on this website are indicative estimates. A price applies only when it is given in a written quotation for your dates.'],
    ['Does an enquiry hold rooms or seats?', 'No. Nothing is booked or held until it is confirmed to you in writing.'],
  ])}</div></section>
${enquirySection('', 'Request a proposal for your group')}`;
}

const answers = (title, list) => `<section class="section"><div class="wrap narrow"><h2>${title}</h2>${qa(list)}</div></section>`;
const listed = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);

export function visaPage() {
  const row = (v, apply, time) => `<article class="panel-box"><h2>${v.name}</h2><dl><dt>Adult fee</dt><dd>${v.currency} ${v.adult}</dd><dt>Child fee</dt><dd>${v.currency} ${v.child}${v.currency === 'EUR' ? ' (about ages 6–11; check the source)' : ''}</dd><dt>When to apply</dt><dd>${apply}</dd><dt>Usual decision</dt><dd>${time}</dd></dl><p><a href="${v.source}" rel="noopener">Official source</a></p></article>`;
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Visa']])}<h1>Visa assistance</h1><p class="lede">Document checklists, itinerary and accommodation letters and application timing for your clients. Our assistance fee is quoted on request. The visa decision rests with the authorities and cannot be guaranteed.</p></div></section>
<section class="section tight"><div class="wrap duo">${row(VISA.schengen, '15 days to 6 months before travel', '15 days, up to 45')}${row(VISA.uk, 'Up to 3 months before travel', 'About 3 weeks')}</div></section>
<section class="section tight"><div class="wrap duo"><div><h2>Schengen entry systems</h2><p>${ENTRY.schengen}</p></div><div><h2>UK entry</h2><p>${ENTRY.uk}</p></div></div></section>
<section class="section tint"><div class="wrap intro-grid"><div><h2>Usual documents</h2><ul class="ticks"><li>Passport valid beyond the trip, with blank pages</li><li>Application form and photographs</li><li>Itinerary, hotel and travel reservations</li><li>Proof of funds and employment or business</li><li>Travel medical insurance (required for Schengen)</li></ul></div><div><h2>Check before you apply</h2><p>Requirements depend on nationality, residence and purpose. Some nationalities need no visa, or an electronic authorisation instead. Fees checked ${VISA.checked} and can change.</p></div></div></section>
<section class="section"><div class="wrap narrow"><h2>Agent questions</h2>${qa([
    ['When should a Schengen visa application be made?', 'No earlier than 6 months and no later than 15 days before travel. Allow extra time for appointments in the busy season.'],
    ['Can you guarantee a visa?', 'No. The decision rests with the consulate or immigration authority.'],
    ['What can you help with?', 'Document checklists, itinerary and accommodation letters and application timing. The assistance fee is quoted on request.'],
    ['Do all travellers need the same documents?', 'Not necessarily. Requirements depend on nationality, residence and purpose, so check each traveller.'],
  ])}</div></section>
${enquirySection('', 'Ask for visa assistance')}`;
}

const activitiesByCity = () => `<section class="section" id="activities"><div class="wrap">${head('Activities', 'Popular activities by city', 'Indicative per-person rates. Final price and availability are confirmed per date.')}<div class="act-grid">${['london', 'paris', 'lucerne', 'interlaken', 'venice', 'rome', 'vienna', 'amsterdam'].map((s) => `<div class="panel-box"><h3>${cityBySlug(s).name}</h3><ul class="lines">${[0, 1, 2].map((k) => productById(`a-${s}-${k}`)).filter(Boolean).map((a) => `<li><span>${a.name}</span><b>${gbp(a.rate)}</b></li>`).join('')}</ul></div>`).join('')}</div></div></section>`;

export function home() {
  const svc = [['Hotels & accommodation', 'From boutique houses to group room blocks.', '/hotels/'], ['Private transportation', 'Sedans, V-Class, vans and coaches.', '/transportation/'], ['Tours & experiences', 'Guides, admissions and scenic days.', '/experiences/'], ['FIT & tailor-made', 'Private journeys built around your client.', '/services/fit/'], ['Groups & MICE', 'Coach programmes, delegates and incentives.', '/group-travel/'], ['Rail', 'Intercity sectors and scenic routes.', '/services/intercity-transport/'], ['Holiday packages', 'Customisable, with a live estimate.', '/packages/'], ['Visa assistance', 'Schengen and UK application support.', '/visa/']];
  return `
<section class="hero"><div class="hero-media">${img('hero', 'Varenna on Lake Como, with pastel houses above the water', { eager: true, sizes: '(max-width: 900px) 100vw, 62vw' })}</div>
<div class="hero-copy"><p class="label">B2B destination management · UK, Europe &amp; Scandinavia</p><h1>Europe, Beautifully <i>Connected.</i></h1>
<p class="lede">Discover exceptional European destinations, carefully arranged ground services and complete travel programmes through your trusted DMC partner.</p>
<div class="btns"><a class="btn" href="/destinations/">Explore Our Destinations</a><a class="btn btn-accent" href="/become-a-partner/">Become a Travel Partner</a></div></div></section>

<section class="quick" aria-labelledby="quick-h"><div class="wrap"><form class="quick-bar" action="/packages/" data-quick>
<h2 id="quick-h">Price a package now</h2>
<div class="field quick-pkg"><label for="qk-p">Package</label><select id="qk-p" name="p">${PACKAGES.map((p) => `<option value="${p.slug}">${p.name} · ${duration(nightsOf(p))}</option>`).join('')}</select></div>
<div class="field"><label for="qk-a">Adults</label><input id="qk-a" name="adults" type="number" min="1" max="49" value="2" inputmode="numeric"></div>
<div class="field"><label for="qk-c">Children (6–11)</label><input id="qk-c" name="children" type="number" min="0" max="48" value="0" inputmode="numeric"></div>
<div class="field"><label for="qk-s">Hotels</label><select id="qk-s" name="stars"><option value="3">3-star</option><option value="4" selected>4-star</option><option value="5">5-star</option></select></div>
<div class="quick-price" aria-live="polite">${(() => { const q = quote(PACKAGES[0], defaultChoice(PACKAGES[0])); return `<p><b data-quick-total>${gbp(q.total)}</b> estimate</p><p data-quick-each>${gbp(q.perPerson)} per person</p>`; })()}</div>
<button class="btn btn-accent">Customise &amp; request</button>
<p class="hint quick-note">Indicative, not live availability. Includes hotels with breakfast, rail between cities and transfers. Flights, city taxes and insurance are extra.</p>
</form></div></section>

<section class="section" id="packages"><div class="wrap">${head('Holidays', 'Most requested packages', 'Change nights, hotels and activities and see the estimate update instantly.', ['All packages', '/packages/'])}
${packageCards(PACKAGES.slice(0, 6))}</div></section>

<section class="discover"><div class="wrap"><form class="discover-bar" action="/destinations/" role="search">
<div class="field"><label for="home-q">Where are your clients going?</label><input id="home-q" name="q" data-autocomplete autocomplete="off" placeholder="City or country"></div>
<div class="field"><label for="home-r">Region</label><select id="home-r" name="region"><option value="">Anywhere in Europe</option>${REGIONS.map((r) => `<option>${r}</option>`).join('')}</select></div>
<button class="btn">Discover</button></form></div></section>

<section class="section"><div class="wrap">${head('Popular destinations', 'The places agents ask for first', 'Fifteen countries and their principal cities, each with arrival gateways, sightseeing and programme ideas.', ['All destinations', '/destinations/'])}
<div class="mosaic">${cityTile('paris', 'tall focus-left')}${cityTile('rome', 'wide')}${cityTile('london')}${cityTile('interlaken')}${cityTile('venice')}${cityTile('edinburgh')}</div></div></section>

<section class="section tint"><div class="wrap services-index"><div><p class="label">Our services</p><h2>One partner for everything on the ground</h2><p>Ask for a single transfer or a complete fourteen-night programme.</p><a class="btn btn-line" href="/services/">Explore all services</a></div>
<ol class="index-list">${svc.map(([t, p, h]) => `<li><a href="${h}"><b>${t}</b><span>${p}</span></a></li>`).join('')}</ol></div></section>

<section class="section"><div class="wrap feature">
<div class="feature-media">${img('hotel', 'A grand lakeside hotel in the Alps')}${img('hoteli', 'An elegant hotel lounge', { cls: 'inset', sizes: '300px' })}</div>
<div><p class="label">Hotels &amp; accommodation</p><h2>The right address for each traveller</h2><p>Luxury, premium, boutique, business and group hotels, requested against your dates, rooming list and budget. Conditions are stated with every quotation.</p>
<ul class="ticks"><li>Consistent category across multi-city routes</li><li>Family, triple and connecting rooms requested</li><li>Group release dates set out clearly</li></ul><a class="arrow" href="/hotels/">Accommodation services</a></div></div></section>

<section class="fleet-band"><figure>${img('fleet:car-fleet', PHOTO_RIGHTS_CONFIRMED ? 'Mercedes-Benz and Volkswagen touring vehicles' : 'A touring coach on a European road', { sizes: '100vw', cls: 'fleet-photo' })}</figure>
<div class="wrap"><div class="fleet-card"><p class="label">Private transportation</p><h2>${CLAIMS_VERIFIED ? 'Our own vehicles, on the road for your clients' : 'Vehicles matched to your passengers and luggage'}</h2><p>Airport and station transfers, chauffeur days and multi-country touring, with coaches for larger groups.</p>
<ul class="fleet-list">${FLEET.map((f) => `<li><b>${f.name}</b><span>${f.type} · up to ${f.seats}</span></li>`).join('')}</ul>
<a class="btn" href="/transportation/">View transportation</a></div></div></section>

<section class="section"><div class="wrap">${head('Experiences &amp; sightseeing', 'Days your clients will talk about', '', ['All experiences', '/experiences/'])}
<div class="editorial-row">
<a href="/services/mountain-experiences/">${img('mountain', 'Glacier and peaks seen from the Jungfraujoch')}<h3>Mountain experiences</h3><p>Cogwheel railways and summit panoramas, planned around weather and group capacity.</p></a>
<a href="/services/museum-arrangements/">${img('museum', 'A grand museum gallery')}<h3>Museums and collections</h3><p>Timed entry and licensed guiding for Europe’s great institutions.</p></a>
<a href="/services/cultural-experiences/">${img('dining', 'A table set on an Italian terrace')}<h3>At the table</h3><p>Tastings, private dinners and group meals, including Indian and Jain options.</p></a></div></div></section>

<section class="section sage"><div class="wrap duo">
<article><p class="label">FIT &amp; tailor-made</p><h2>Private journeys, paced properly</h2><p>Couples, families and premium travellers: hotels, rail, private transfers and sightseeing arranged as one flowing itinerary.</p>${img('switzerland', 'The Matterhorn reflected in a mountain lake')}<a class="arrow" href="/services/fit/">Plan FIT travel</a></article>
<article class="offset"><p class="label">Groups &amp; coach touring</p><h2>Thirty-five passengers, one plan</h2><p>Coaches, room blocks, guides, meals and admissions, with timings that respect driving hours and city access rules.</p>${img('coach', 'A touring coach on a European road')}<a class="arrow" href="/group-travel/">Plan group travel</a></article></div></section>

<section class="section"><div class="wrap">${head('Multi-country programmes', 'London to Rome, without the gaps', 'Build the route city by city. Nights, hotels, sectors and sightseeing stay together in one request.')}
<ol class="route">${[['london', 2], ['paris', 3], ['zurich', 1], ['lucerne', 2], ['milan', 1], ['venice', 2], ['rome', 3]].map(([s, n]) => `<li><a href="${cityBySlug(s).url}"><b>${cityBySlug(s).name}</b><span>${n} night${n > 1 ? 's' : ''}</span></a></li>`).join('')}</ol>
<a class="btn btn-accent" href="/partners/itinerary-builder/?sample=grand">Open this route in the builder</a></div></section>

<section class="section tint"><div class="wrap why"><div><p class="label">Why partner with us</p><h2>A trade-only partner who knows the ground</h2><p>A ground partner for travel professionals planning European programmes.</p></div>
<dl>${[['Trade focus', 'Built for agencies and operators, so the client relationship stays yours.'], ['One brief, all services', 'Hotels, transport, guides and admissions requested together.'], ['Written terms', 'Inclusions, conditions and validity set out with each quotation.'], ['Clear confirmation', 'Nothing is booked until it is confirmed to you in writing.'], ...(CLAIMS_VERIFIED ? [['Offices in key markets', 'London, Frankfurt, New Delhi and Singapore.'], ['Operations support', 'Assistance for confirmed travel, around the clock.']] : [])].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
${CLAIMS_VERIFIED ? `<ul class="figures">${COMPANY.figures.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>` : ''}</div></section>

<section class="section"><div class="wrap">${head('How the partnership works', 'From first enquiry to confirmed travel')}
<ol class="steps">${[['Register your agency', 'Share your business details. Accounts are verified before trade terms are released.'], ['Send the programme', 'Use the portal or the enquiry form: route, dates, travellers and services.'], ['Review the quotation', 'We cost the request. Ask for revisions until it fits.'], ['Request the booking', 'Accept the quotation and request booking. It is confirmed only when we confirm it.']].map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>

<section class="expertise">${img('austria', 'Hallstatt village beside its lake', { sizes: '100vw' })}<div class="wrap"><div class="panel"><p class="label">Destination expertise</p><h2>Details that decide how a trip feels</h2>
<ul>${[cityBySlug('venice'), cityBySlug('zermatt'), cityBySlug('florence')].map((c) => `<li><b>${c.name}</b> ${c.local}</li>`).join('')}</ul><a class="arrow" href="/destinations/">Read destination notes</a></div></div></section>

<section class="section"><div class="wrap">${head('Knowledge for the trade', 'Plan with better information', 'Answers, definitions and working templates for agents and operators.', ['Knowledge centre', '/knowledge/'])}
<div class="editorial-row">${ARTICLES.slice(0, 3).map((a) => `<a href="/insights/${a.slug}/"><p class="label">${a.topic}</p><h3>${a.title}</h3><p>${a.desc}</p></a>`).join('')}</div></div></section>

${cta('Your European destination partner starts here.', 'Register your agency to request net quotations and build programmes online.')}
${enquirySection('', 'Speak to our destination team')}
${answers('Europe DMC for travel agents: quick answers', [
    ['What is a DMC?', 'A destination management company arranges services on the ground, such as hotels, transfers, coaches, guides and sightseeing, for travel agents and tour operators who sell the trip to their own clients.'],
    ['Which countries does Atlas DMC take requests for?', `${listed(COUNTRIES.map((c) => c.name))}.`],
    ['How does an agent get a quotation?', 'Send the route, dates, passenger numbers and hotel category through the <a href="/request-quote/">quote form</a>. A price applies only when it is given in writing.'],
    ['Are the prices on this website final?', 'No. They are indicative estimates, not a quotation or live availability.'],
  ])}`;
}

export function destinationsIndex() {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Destinations']])}<h1>European destinations</h1><p class="lede">Fifteen countries and ${CITIES.length} cities and regions. Search, filter by region, or browse.</p></div></section>
<section class="section tight"><div class="wrap">
<div class="filters" data-dest-filter><div class="field"><label for="dest-q">Search</label><input id="dest-q" type="search" placeholder="City, country or sight" autocomplete="off"></div>
<div class="chips" role="group" aria-label="Region"><button class="chip" aria-pressed="true" data-region="">All</button>${REGIONS.map((r) => `<button class="chip" aria-pressed="false" data-region="${r}">${r}</button>`).join('')}</div></div>
<p class="result-count" aria-live="polite"></p>
<div class="country-list">${COUNTRIES.map((c) => `<article class="country-row" data-region="${c.region}" data-text="${esc(`${c.name} ${c.tagline} ${c.cities.map((x) => `${x.name} ${x.attractions.join(' ')}`).join(' ')}`.toLowerCase())}">
<a class="country-media" href="/destinations/${c.slug}/">${img(c.slug, `${c.name}`, { sizes: '(max-width:800px) 100vw, 420px' })}</a>
<div><p class="label">${c.region}</p><h2><a href="/destinations/${c.slug}/">${c.name}</a></h2><p>${c.tagline}.</p><ul class="pill-links">${c.cities.map((x) => `<li><a href="/destinations/${c.slug}/${x.slug}/">${x.name}</a></li>`).join('')}</ul></div></article>`).join('')}</div>
<div class="empty" hidden data-empty><h3>No matching destination</h3><p>We may still be able to help. <a href="/request-quote/">Send an enquiry</a> naming the place.</p></div>
<p class="note">Also planning somewhere else in Europe? Mention it in your enquiry and our team will advise on coverage.</p></div></section>${cta()}`;
}

const serviceStrip = (slugs) => `<ul class="service-strip">${slugs.map((s) => { const x = ALL_SERVICES.find((i) => i.slug === s); return `<li><a href="${x.url}"><b>${x.name}</b><span>${x.summary}</span></a></li>`; }).join('')}</ul>`;
const itinCards = (list) => list.map((it) => `<article class="itin"><p class="label">${it.nights} nights · suggested</p><h3>${it.name}</h3><p class="itin-route">${it.route.map((r) => `<a href="${cityBySlug(r).url}">${cityBySlug(r).name}</a>`).join('<i aria-hidden="true"></i>')}</p><a class="arrow" href="/partners/itinerary-builder/?route=${it.route.join(',')}&nights=${it.nights}">Customise in builder</a></article>`).join('');

const planning = (c) => { const g = GUIDES[c.slug]; return `<section class="section tint" id="planning"><div class="wrap">${head('Planning notes', `Selling ${c.name}`, 'General guidance for trade planning. Confirm dates, access and availability for each programme.')}
<dl class="arrange"><div><dt>Best time to visit</dt><dd>${g.best}</dd></div><div><dt>Suggested length</dt><dd>${g.stay}</dd></div><div><dt>Suits</dt><dd>${g.suits}</dd></div><div><dt>Ask your client</dt><dd>${g.ask}</dd></div><div><dt>Watch for</dt><dd>${g.watch}</dd></div><div><dt>Entry</dt><dd>${c.slug === 'united-kingdom' ? ENTRY.uk : ENTRY.schengen}</dd></div></dl>
<p><a class="arrow" href="/faq/transportation/">Transport questions</a> &nbsp; <a class="arrow" href="/resources/quotation-request-checklist/">Quotation checklist</a></p></div></section>`; };

export function countryPage(c) {
  return `<section class="dest-hero">${img(c.slug, `${c.name} landscape`, { eager: true, sizes: '100vw' })}<div class="wrap"><div class="dest-title"><p class="label">${c.name} DMC · ${c.region}</p><h1>${c.name}</h1><p>${c.tagline}</p></div></div></section>
<div class="wrap">${crumbs([['Home', '/'], ['Destinations', '/destinations/'], [c.name]])}</div>
<nav class="subnav" aria-label="On this page"><div class="wrap">${[['Overview', 'overview'], ['Planning', 'planning'], ['Cities', 'cities'], ['Arrangements', 'arrangements'], ['Itineraries', 'itineraries'], ['Enquire', 'enquire']].map(([t, h]) => `<a href="#${h}">${t}</a>`).join('')}</div></nav>
<section class="section" id="overview"><div class="wrap intro-grid"><p class="intro">${c.intro}</p><div><p class="label">Highlights</p><ul class="ticks">${c.highlights.map((h) => `<li>${h}</li>`).join('')}</ul></div></div></section>
${planning(c)}
<section class="section tight" id="cities"><div class="wrap">${head('Cities &amp; regions', `Where to go in ${c.name}`)}<div class="city-grid n${Math.min(c.cities.length, 5)}">${c.cities.map((x) => cityTile(x.slug)).join('')}</div>
<h3 class="sub">Popular attractions</h3><ul class="attractions">${c.cities.flatMap((x) => x.attractions.slice(0, c.cities.length > 2 ? 4 : 6).map((a) => `<li><b>${a}</b><span>${x.name}</span></li>`)).join('')}</ul></div></section>
<section class="section tint" id="arrangements"><div class="wrap">${head('Arrangements', 'How we handle the ground')}
<dl class="arrange"><div><dt><a href="/hotels/">Hotels</a></dt><dd>${c.hotel}</dd></div><div><dt><a href="/transportation/">Transportation</a></dt><dd>${c.transport}</dd></div><div><dt><a href="/services/private-sightseeing/">Private sightseeing</a></dt><dd>${c.sightseeing}</dd></div><div><dt><a href="/group-travel/">Group arrangements</a></dt><dd>${c.group}</dd></div></dl>
${serviceStrip(['airport-transfers', 'local-guides', 'attractions', 'fit', 'git'])}</div></section>
<section class="section" id="itineraries"><div class="wrap">${head('Suggested itineraries', 'A starting point, not a fixed tour')}<div class="itins">${itinCards(c.itineraries)}</div>
<div class="connect"><div><p class="label">Multi-country connections</p><p>${c.connections}</p></div><div><p class="label">Combine with</p><ul class="pill-links">${c.nearby.map((n) => `<li><a href="/destinations/${n}/">${countryBySlug(n).name}</a></li>`).join('')}</ul></div></div></div></section>
${c.slug === 'switzerland' ? `<section class="section"><div class="wrap narrow"><h2>Sample 6-day Switzerland programme for agents</h2><p>An illustrative outline to adapt. Timings, trains and mountain access are confirmed per date, and no price or availability is implied.</p><ol><li><b>Day 1:</b> arrive Zurich, transfer to Lucerne, lakeside walk.</li><li><b>Day 2:</b> Lucerne old town and a lake cruise.</li><li><b>Day 3:</b> mountain excursion from Lucerne, weather permitting.</li><li><b>Day 4:</b> scenic rail or road to Interlaken.</li><li><b>Day 5:</b> Jungfrau region day, with a lower-altitude alternative if cloud closes the view.</li><li><b>Day 6:</b> transfer to Zurich for departure.</li></ol></div></section>` : ''}
${answers(`${c.name} DMC: quick answers`, [
    [`What does a ${c.name} DMC arrange?`, `Ground services in ${c.name} for travel agents and tour operators: hotels, transfers, coaches, guides, sightseeing and group programmes, requested through one enquiry. Nothing is booked until confirmed in writing.`],
    [`Which places in ${c.name} can be included?`, `${listed(c.cities.map((x) => x.name))}. Other places can be named in your request.`],
    [`How does ${c.name} connect with a wider Europe trip?`, c.connections],
    [`What should a ${c.name} group request cover?`, 'Dates, number of nights in each place, passenger numbers, rooming split, hotel category, meals and budget.'],
  ])}
${enquirySection(c.name, `Plan ${c.name} for your clients`)}`;
}

export function cityPage(x) {
  const c = countryBySlug(x.countrySlug);
  const nearby = c.cities.filter((y) => y.slug !== x.slug).map((y) => y.slug);
  const extra = c.nearby.map((n) => countryBySlug(n).cities[0].slug);
  const near = [...nearby, ...extra].slice(0, 3);
  const its = c.itineraries.filter((i) => i.route.includes(x.slug));
  return `<section class="city-hero wrap"><div>${crumbs([['Destinations', '/destinations/'], [c.name, `/destinations/${c.slug}/`], [x.name]])}<p class="label">${c.name}</p><h1>${x.name}</h1><p class="lede">${x.intro}</p>
<dl class="facts"><div><dt>Arrival gateways</dt><dd>${x.gateway}</dd></div><div><dt>Planning note</dt><dd>${x.local}</dd></div></dl>
<div class="btns"><a class="btn btn-accent" href="#enquire">Enquire</a><a class="btn btn-line" href="/partners/itinerary-builder/?add=${x.slug}">Add to itinerary</a></div></div>
<figure>${img(x.slug, `${x.name}, ${c.name}`, { eager: true })}</figure></section>
<section class="section"><div class="wrap">${head('Highlights', `What to see in ${x.name}`)}<ol class="numbered">${x.attractions.map((a) => `<li>${a}</li>`).join('')}</ol></div></section>
<section class="section tint"><div class="wrap">${head('Available services', 'Arranged as one programme')}
<dl class="arrange"><div><dt><a href="/hotels/">Hotel arrangements</a></dt><dd>${c.hotel}</dd></div><div><dt><a href="/transportation/">Transportation</a></dt><dd>Arrivals through ${x.gateway}. ${x.local}</dd></div><div><dt><a href="/services/private-sightseeing/">Private sightseeing</a></dt><dd>Guided visits to ${x.attractions.slice(0, 3).join(', ')} and more, in the language your clients need.</dd></div><div><dt><a href="/group-travel/">Group arrangements</a></dt><dd>${c.group}</dd></div></dl>
${serviceStrip(['airport-transfers', 'mercedes-v-class', 'local-guides', 'attractions', 'multi-city-hotels'])}</div></section>
<section class="section"><div class="wrap">${its.length ? `${head('Suggested itineraries', `Programmes through ${x.name}`)}<div class="itins">${itinCards(its)}</div>` : `${head('Suggested itinerary', `Add ${x.name} to a route`)}<p>A day or overnight here combines well with ${near.map((n) => cityBySlug(n).name).join(' and ')}. <a href="/partners/itinerary-builder/?add=${x.slug}">Start in the builder</a>.</p>`}
<div class="connect"><div><p class="label">Multi-country connections</p><p>${c.connections}</p></div></div>
<h3 class="sub">Nearby and onward</h3><div class="city-grid n3">${near.map((n) => cityTile(n)).join('')}</div></div></section>
${enquirySection(`${x.name}, ${c.name}`, `Enquire about ${x.name}`)}`;
}

export function servicesIndex() {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Services']])}<h1>Services for travel professionals</h1><p class="lede">Take one service or the whole programme. Every request reaches the same team.</p></div></section>
${SERVICE_GROUPS.map((g, i) => `<section class="section${i % 2 ? ' tint' : ''}"><div class="wrap catalogue${i % 2 ? ' flip' : ''}"><figure>${img(g.img, g.name)}</figure><div><h2><a href="${g.url}">${g.name}</a></h2><p>${g.intro}</p><ul class="cat-links">${g.items.map((s) => `<li><a href="/services/${s.slug}/">${s.name}</a></li>`).join('')}</ul></div></div></section>`).join('')}${cta()}`;
}

export function groupPage(g) {
  const isT = g.slug === 'transportation';
  return `<section class="split-hero"><div>${crumbs([['Home', '/'], ['Services', '/services/'], [g.nav]])}<p class="label">${g.name}</p><h1>${g.title}</h1><p class="lede">${g.intro}</p><div class="btns"><a class="btn btn-accent" href="#enquire">Enquire</a><a class="btn btn-line" href="/partners/${g.slug === 'hotels' ? 'hotels' : isT ? 'transfers' : g.slug === 'experiences' ? 'experiences' : 'itinerary-builder'}/">${g.slug === 'programmes' ? 'Build a programme' : 'Search in partner portal'}</a></div></div>
<figure>${img(isT ? 'fleet:car-fleet' : g.slug === 'programmes' ? 'france' : g.img, isT ? 'Touring vehicles' : g.name, { eager: true })}</figure></section>
<section class="section"><div class="wrap service-rows">${g.items.map((s) => `<a class="service-row" href="/services/${s.slug}/">${img(s.img, s.name, { sizes: '220px' })}<div><h3>${s.name}</h3><p>${s.summary}</p></div><ul>${s.benefits.map((b) => `<li>${b}</li>`).join('')}</ul></a>`).join('')}</div></section>
${isT ? `<section class="section tint"><div class="wrap">${head('Fleet', CLAIMS_VERIFIED ? 'Vehicles we operate' : 'Vehicle types you can request', 'Vehicle models and configurations are subject to availability. A similar category may be provided according to destination and operational requirements.')}<div class="fleet-grid">${FLEET.map((f) => `<article>${PHOTO_RIGHTS_CONFIRMED ? img(`fleet:${f.slug}`, f.name) : ''}<h3>${f.name}</h3><p class="label">${f.type} · up to ${f.seats} passengers</p><p>${f.note}</p><a class="arrow" href="/partners/transfers/?vehicle=${f.slug}">Select this vehicle</a></article>`).join('')}</div></div></section>` : ''}
${g.slug === 'experiences' ? activitiesByCity() : ''}
${g.slug === 'programmes' ? `<section class="section sage"><div class="wrap">${head('Group planning', 'What to send us for a group quotation')}<ol class="steps">${[['Numbers and rooming', 'Passengers, twin, single and triple split, tour-leader rooms.'], ['Route and dates', 'Cities in order, nights, flight or rail arrival details.'], ['On the road', 'Coach days, guide languages, meals and dietary needs.'], ['Budget', 'Hotel category, target price per person and currency.']].map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol><a class="btn" href="/partners/itinerary-builder/?sample=group">Start a 35-passenger example</a></div></section>` : ''}
${g.slug === 'programmes' ? `<section class="section"><div class="wrap narrow"><h2>Example group quotation request</h2><p>A made-up brief showing the level of detail that gets a usable coach and hotel quotation.</p><ul class="ticks"><li>36 adults and 4 children (ages 8 to 11), 2 tour leaders</li><li>Paris 3 nights, Lucerne 2 nights, Venice 2 nights, second half of May</li><li>18 twin, 3 triple, 1 double, 2 singles for leaders</li><li>4-star, outside the historic centre acceptable if coach access is easy</li><li>Breakfast daily, Indian vegetarian dinner on 5 nights</li><li>One coach for the route; luggage about 45 large cases</li></ul></div></section>` : ''}
<section class="section tight"><div class="wrap"><p class="label">Destinations for this service</p><ul class="pill-links">${g.cities.map((s) => `<li><a href="${cityBySlug(s).url}">${cityBySlug(s).name}</a></li>`).join('')}</ul></div></section>
${enquirySection('', `${g.nav} enquiry`)}`;
}

export function servicePage(s) {
  const g = SERVICE_GROUPS.find((x) => x.slug === s.group);
  return `<section class="split-hero"><div>${crumbs([['Services', '/services/'], [g.nav, g.url], [s.name]])}<p class="label">${g.name}</p><h1>${s.name}</h1><p class="lede">${s.summary}</p><a class="btn btn-accent" href="#enquire">Enquire about ${s.name.toLowerCase()}</a></div><figure>${img(s.img, s.name, { eager: true })}</figure></section>
<section class="section"><div class="wrap intro-grid"><div><h2>How it works</h2><p class="intro">${s.detail}</p><p>Send the request with dates and passenger numbers. Our team checks availability and terms with the relevant suppliers and replies with a quotation. Booking follows only after your written acceptance and our confirmation.</p></div>
<div><p class="label">For your agency</p><ul class="ticks">${s.benefits.map((b) => `<li>${b}</li>`).join('')}</ul></div></div></section>
<section class="section tint"><div class="wrap">${head('Destination relevance', 'Frequently requested in')}<div class="city-grid n3">${g.cities.slice(0, 3).map((c) => cityTile(c)).join('')}</div></div></section>
<section class="section tight"><div class="wrap"><h2>Related services</h2>${serviceStrip(g.items.filter((i) => i.slug !== s.slug).slice(0, 4).map((i) => i.slug))}</div></section>
${enquirySection('', `${s.name} enquiry`)}`;
}

export function partnerPage() {
  const faq = [['Who can register?', 'Travel agencies, tour operators, wholesalers, luxury and group specialists, corporate travel and MICE organisers. This site is not intended for individual travellers.'], ['How do I submit an enquiry?', 'Through the partner portal, or the enquiry form on this site. Include route, dates, passenger numbers and the services needed.'], ['How do quotations work?', 'Our team costs your request with the relevant suppliers. You receive a quotation with inclusions and conditions, and may ask for revisions.'], ['When is a booking confirmed?', 'Only when Atlas DMC confirms it in writing, after you accept a quotation and request booking. A submitted request is never a reservation.'], ['What support is offered?', 'Planning support before travel. Ask for the out-of-hours contact for each confirmed programme.'], ['Are rates guaranteed?', 'Rates and availability can change until a booking is confirmed. Validity is stated on each quotation.']];
  return `<section class="split-hero"><div>${crumbs([['Home', '/'], ['Become a Partner']])}<p class="label">For the travel trade only</p><h1>Your European Destination Partner Starts Here.</h1><p class="lede">Ground handling across the UK, Europe and Scandinavia for agencies that want one dependable point of contact.</p><div class="btns"><a class="btn btn-accent" href="/partners/register/">Apply for a partner account</a><a class="btn btn-line" href="#faq">Read the FAQ</a></div></div><figure>${img('zurich', 'Zurich old town beside the Limmat', { eager: true })}</figure></section>
<section class="section"><div class="wrap intro-grid"><div><h2>Who can become a partner</h2><ul class="ticks cols">${['International travel agencies', 'Tour operators', 'Wholesale travel companies', 'Luxury travel agencies', 'Group travel organisers', 'FIT specialists', 'Corporate travel organisers', 'MICE companies'].map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div><h2>What we provide</h2><p>Hotels, airport and station transfers, private vehicles and coaches, rail, guides, attraction tickets, meals and complete FIT, group and multi-country programmes.</p><p><a href="/destinations/">Destination coverage</a> · <a href="/services/">Services</a></p></div></div></section>
<section class="section tint"><div class="wrap">${head('The process', 'Enquiry, quotation, booking request')}<ol class="steps">${[['Enquire', 'Build a programme in the portal or describe it in the form.'], ['Quotation', 'We cost it and state inclusions, conditions and validity.'], ['Revise', 'Adjust hotels, routing or services until it fits.'], ['Booking request', 'Accept and request booking. We confirm, or explain what has changed.']].map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
<section class="section"><div class="wrap duo"><div><h2>Partner benefits</h2><ul class="ticks"><li>B2B net quotations for travel partners</li><li>Trade-only model that protects your client relationship</li><li>Transport matched to group size and luggage</li><li>Itinerary building and request tracking in one place</li><li>One reference for each request</li></ul></div>
<div><h2>Registration requirements</h2><ul class="ticks"><li>Registered travel business</li><li>Business email address and telephone</li><li>Company registration, VAT, GST or trade-licence details</li><li>Short description of your market and programmes</li></ul><p>Applications are reviewed before trade access is granted.</p><a class="btn" href="/partners/register/">Open the application form</a></div></div></section>
<section class="section tint" id="faq"><div class="wrap narrow"><h2>Questions agents ask</h2>${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
${enquirySection('', 'Prefer to talk first?')}`;
}

export function aboutPage() {
  return `<section class="split-hero"><div>${crumbs([['Home', '/'], ['About Us']])}<p class="label">About Atlas DMC</p><h1>A trade-only partner for European journeys</h1><p class="lede">Atlas DMC is a B2B destination management company providing ground handling and travel solutions across Europe, the United Kingdom and Scandinavia.</p></div><figure>${CLAIMS_VERIFIED && PHOTO_RIGHTS_CONFIRMED ? img('fleet:amit-malhotra-with-cars', 'An Atlas DMC team member with the company vehicles', { eager: true }) : img('lucerne', 'Chapel Bridge, Lucerne', { eager: true })}</figure></section>
<section class="section"><div class="wrap intro-grid"><div><h2>What we do</h2><p class="intro">We work with travel agents, tour operators and wholesalers: tailor-made FIT packages, group tours, multi-country itineraries, hotels, transfers, private vehicles and coaches, rail, guides, attraction tickets and meals.</p><p>Our aim is to simplify European travel for partners through destination knowledge, considered pricing, dependable operations and support on the ground.</p></div>
${CLAIMS_VERIFIED ? `<ul class="figures stack">${COMPANY.figures.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>` : `<div><p class="label">Plan with us</p><ul class="ticks"><li><a href="/destinations/">Destinations covered</a></li><li><a href="/services/">Services you can request</a></li><li><a href="/faq/working-with-atlas/">How working together works</a></li></ul></div>`}</div></section>
${cta()}`;
}

export function contactPage() {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Contact']])}<h1>Contact our destination team</h1><p class="lede">${COMPANY.email || COMPANY.phone ? contactLinks() : 'Send the form below and give the email address where we should reply.'}</p></div></section>
${enquirySection('', 'Send a message')}`;
}

export function quotePage() {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Request a Quote']])}<h1>Request a B2B proposal</h1><p class="lede">For travel professionals. For a detailed multi-city programme, use the <a href="/partners/itinerary-builder/">itinerary builder</a>.</p></div></section>
<section class="section tight"><div class="wrap narrow">${quickForm('', { full: true })}</div></section>`;
}

export function privacyPage() {
  return `<section class="page-head"><div class="wrap narrow">${crumbs([['Home', '/'], ['Privacy notice']])}<h1>Privacy &amp; data notice</h1>
<p>${sends ? 'When you submit an enquiry or partner application, the details you typed are sent to Atlas DMC by email using Google Apps Script and Gmail, and an acknowledgement is sent to the address you give. The details are also kept in a private Google Sheet so that the enquiry can be followed up. Logins, itineraries and status changes are not sent.' : 'No enquiry, registration or login is transmitted to Atlas DMC or anyone else.'} A copy is kept in this browser’s local storage so the journeys can be shown, and passwords are never stored or sent. The partner portal is a demonstration: logins, itineraries and status changes there are not sent.</p>
${ANALYTICS_ID ? '<p>If you accept analytics, Google Analytics records pages visited and whether an enquiry was sent, using cookies. Form contents are not sent to it. You can decline and the site works the same.</p>\n' : ''}<p>The currency shown is guessed from your device’s time zone, and you can change it. Exchange rates are requested from frankfurter.dev, which receives your IP address as any website does. Converted prices are approximate.</p>
<p>Products, rates, properties and statuses in the partner portal are demonstration data, not offers or live availability.</p>
<p><button class="btn btn-line" data-reset>Clear demonstration data from this browser</button></p></div></section>`;
}

export function creditsPage(credits) {
  return `<section class="page-head"><div class="wrap">${crumbs([['Home', '/'], ['Photography credits']])}<h1>Photography credits</h1><p class="lede">Destination photography from Wikimedia Commons, resized and cropped for display. ${PHOTO_RIGHTS_CONFIRMED ? 'Vehicle photographs are used with permission.' : ''}</p></div></section>
<section class="section tight"><div class="wrap"><ul class="credits">${credits.map((c) => `<li>${img(c.key, c.title, { sizes: '96px' })}<span><a href="${c.page}" rel="noopener">${esc(c.title)}</a><br>${esc(c.author || 'Unknown author')} · ${esc(c.lic)}</span></li>`).join('')}</ul></div></section>`;
}

export const notFound = () => `<section class="page-head"><div class="wrap narrow"><h1>This route is not on the map</h1><p class="lede">The page may have moved.</p><div class="btns"><a class="btn" href="/">Home</a><a class="btn btn-line" href="/destinations/">Destinations</a></div></div></section>`;
