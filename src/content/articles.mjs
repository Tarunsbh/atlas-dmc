import { MORE } from './articles-more.mjs';
import { load, sourceList } from './load.mjs';
import { md } from './md.mjs';
// Trade guides. General industry practice, written for agents and operators. Figures in examples are hypothetical.
// Only add an article here once its facts have been checked; unfinished topics are listed in docs/ATLAS_DMC_CONTENT_INVENTORY.md.
export const UPDATED = '31 December 2026';
const faq = (pairs) => pairs.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('');
const table = (head, rows) => `<div class="table-scroll"><table><thead><tr>${head.map((h) => (h ? `<th scope="col">${h}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const src = (...l) => l;
const EU_DRIVERS = ['Your Europe: rules for road transport workers', 'https://europa.eu/youreurope/citizens/work/work-abroad/rules-working-road-transport/index_en.htm'];
const EES = ['European Commission: Entry/Exit System fully operational', 'https://home-affairs.ec.europa.eu/news/entryexit-system-ees-fully-operational-2026-04-10_en'];
const PTD = ['European Commission tourism pathway: revised Package Travel Directive', 'https://transition-pathways.europa.eu/tourism/legislation/revised-package-travel-directive-now-force'];

const BASE = [
{
  slug: 'dmc-vs-tour-operator-vs-travel-agent', topic: 'DMC insights', cta: ['Discuss your destination requirements', '/request-quote/'],
  title: 'DMC, tour operator or travel agent: who does what',
  desc: 'How the three roles differ, where they overlap and who is responsible to whom when a trip is sold.',
  related: [['Understanding DMCs: FAQ', '/faq/understanding-dmcs/'], ['Services', '/services/'], ['Glossary', '/glossary/']], sources: src(PTD),
  intro: 'The three titles describe roles, not fixed company types. One business can be a travel agent on Monday, a tour operator on Tuesday and a destination supplier on Wednesday. What matters for any booking is which role it is playing, because price, responsibility and service follow from that.',
  sections: [
    ['The short comparison', table(['', 'Travel agent', 'Tour operator', 'DMC'], [['Main customer', 'Traveller', 'Traveller or agent', 'Agent or operator'], ['What is sold', 'Other companies’ travel, plus advice', 'Own packaged products', 'Services inside a destination'], ['Typical strength', 'Client relationship and advice', 'Product design and scale', 'Local knowledge and operations'], ['On-trip role', 'Support through suppliers', 'Responsible for the package', 'Runs the ground programme']])],
    ['A worked example', '<p>A family asks an agency in Leeds for ten days in Switzerland and Italy. If the agency books a published package, the tour operator designed it and a destination supplier probably operates parts of it. If the agency builds the trip itself, it may ask a DMC to quote hotels, rail, transfers and two private days, then add flights and sell the result to the family.</p><p>The second route gives the agency more control over design and margin. It can also give the agency organiser obligations toward the client, depending on how the services are combined and sold and on local law. Check this before selling, not after a problem.</p>'],
    ['When to use a DMC', '<ul><li>Several connected services or cities</li><li>Groups, events or coach movements</li><li>Destinations your team does not know well</li><li>Clients with access, dietary or timing requirements</li><li>Programmes where someone must be able to act locally</li></ul><p>A simple city break with a flexible hotel rate rarely needs one.</p>'],
    ['Common mistakes', '<ul><li>Assuming a DMC carries the legal duties owed to your client</li><li>Treating a supplier’s acknowledgement as a confirmation</li><li>Comparing a land-only price with a package price</li><li>Not saying who the traveller should call at 2 a.m.</li></ul>'],
    ['Good practice', '<p>Write down, for every programme, who contracts with whom, who holds money, who issues documents and who answers the emergency phone. It takes ten minutes and prevents most disputes about responsibility.</p>'],
    ['Questions', faq([['Can one company be both a DMC and a tour operator?', 'Yes. Many are. Ask which entity you are contracting with and on what terms.'], ['Does a DMC sell to the public?', 'Some do. A trade-only DMC does not, which avoids competing with its agent clients. Ask.']])],
  ],
},
{
  slug: 'how-to-choose-a-dmc', topic: 'Travel trade', cta: ['Become a travel partner', '/become-a-partner/'],
  title: 'How to choose a DMC: checks before your first booking',
  desc: 'Verification, commercial terms, operational questions and a scorecard for comparing destination partners.',
  related: [['Supplier evaluation checklist', '/resources/supplier-evaluation-checklist/'], ['Travel trade: FAQ', '/faq/travel-trade/'], ['Quotation questions', '/faq/quotations/']], sources: src(PTD),
  intro: 'A good website proves very little. A DMC is carrying your reputation into a place where you cannot see the work being done, so check the business, then the terms, then the operation, and start small.',
  sections: [
    ['1. Verify the business', '<ul><li>Legal name, registered address and company number, checked against the official register</li><li>Licences or registrations required where it operates</li><li>Current insurance certificates, including what they cover</li><li>Two or three trade references you contact yourself</li><li>Bank account in the same legal name, confirmed by telephone on a known number</li></ul>'],
    ['2. Test the quotation', '<p>Send a real brief. Look for named hotels or a clear category, stated room basis, vehicle type, guiding hours, taxes, exclusions, cancellation terms and validity. Good DMCs ask questions. A price returned instantly for a complex programme deserves a second look.</p>'],
    ['3. Read the terms', '<p>Payment dates, cancellation scale, substitution rights, complaint process, liability and its limits, data protection and governing law. If a term matters to your client contract, your supplier agreement needs to support it.</p>'],
    ['4. Test operations', '<ul><li>Who answers out of hours, and in which languages?</li><li>What happens when a flight is three hours late?</li><li>Which services are operated directly and which are subcontracted?</li><li>How are changes recorded and confirmed?</li></ul>'],
    ['A simple scorecard', table(['Area', 'Weight', 'Evidence to ask for'], [['Legitimacy and insurance', '25', 'Register entry, certificates'], ['Quotation quality', '20', 'Two sample quotations'], ['Operations and emergency cover', '25', 'Written procedure, references'], ['Commercial terms', '20', 'Draft agreement'], ['Communication', '10', 'Response quality during the test']]) + '<p>The weights are a suggestion. Change them to suit group, luxury or MICE work.</p>'],
    ['Start small', '<p>Give a new partner one straightforward programme first. Ask your travellers specific questions afterwards, share the answers, and expand when the evidence supports it.</p>'],
  ],
},
{
  slug: 'how-to-request-a-b2b-travel-quotation', topic: 'Operations', cta: ['Request a B2B quotation', '/request-quote/'],
  title: 'How to request a B2B travel quotation that comes back right',
  desc: 'The information a destination supplier needs, a copy-ready brief and the causes of repeated revisions.',
  related: [['Quotation request checklist', '/resources/quotation-request-checklist/'], ['Quotation questions', '/faq/quotations/'], ['Itinerary builder', '/partners/itinerary-builder/']], sources: src(),
  intro: 'Most slow quotations start with a thin brief. “Paris and Switzerland, about a week, four-star, good price” forces the supplier to guess, and every wrong guess becomes a revision.',
  sections: [
    ['What to send', table(['Item', 'Why it matters'], [['Dates, and whether flexible', 'Rates and availability are date-specific'], ['Arrival and departure points and times', 'Drives transfers and the first and last nights'], ['Adults, children and ages', 'Occupancy, fares and admissions'], ['Rooming split', 'Changes the hotel cost per person'], ['Cities and nights', 'Sets the routing and transport'], ['Category and location preference', '“Four-star” alone is not enough'], ['Meals and diets', 'Affects restaurants and hotel rates'], ['Budget and currency', 'Avoids quoting the wrong level'], ['Decision date', 'Sets sensible validity']])],
    ['A brief you can copy', '<pre>Agency:\nContact and email:\nTravellers: __ adults, __ children (ages: __)\nDates: __ to __ (flexible: yes/no)\nArrival: flight/train, time, station/airport\nDeparture: \nRoute and nights: City (n), City (n)\nHotel: __-star, area preference, rooms: __ twin / __ double / __ single\nMeals:\nTransport: private / rail / coach\nSightseeing and guides (language):\nSpecial needs:\nBudget per person and currency:\nDecision needed by:</pre>'],
    ['Say what is essential', '<p>Mark requirements as essential or preferred. “Step-free room essential; lake view preferred” lets the supplier solve the real problem and offer a sensible alternative where the preference is not available.</p>'],
    ['Why revisions happen', '<ul><li>Numbers or dates were provisional and not labelled so</li><li>Children’s ages arrived late</li><li>The budget appeared after the first price</li><li>A must-see was mentioned only at version three</li></ul>'],
    ['Before you send it on to the client', '<p>Check exclusions, validity, cancellation terms and the currency. Add your margin and payment costs, then state your own terms, which should not be more generous than your supplier’s unless you accept that risk.</p>'],
  ],
},
{
  slug: 'twin-sharing-and-single-supplements', topic: 'Operations', cta: ['Request a B2B quotation', '/request-quote/'],
  title: 'Twin sharing, single supplements and per-person costing',
  desc: 'How per-person prices are built, with a worked, hypothetical example for a group and the effect of changing numbers.',
  related: [['Quotation questions', '/faq/quotations/'], ['Accommodation questions', '/faq/accommodation/'], ['Glossary', '/glossary/']], sources: src(),
  intro: 'A per-person price hides two different kinds of cost: those that follow each traveller, and those shared by everyone. Separate them and the arithmetic becomes easy to check.',
  sections: [
    ['Two kinds of cost', table(['Per traveller', 'Shared by the group'], [['Admissions, rail tickets, meals', 'Coach and driver'], ['Half a twin room', 'Guide fee'], ['City tax where charged per person', 'Tour leader costs']])],
    ['Worked example (hypothetical figures)', '<p>Twenty travellers, four nights, twin rooms at £160 a room a night, personal services £220 each, shared costs £4,000.</p><ol><li>Room per person: £160 ÷ 2 × 4 = £320</li><li>Personal services: £220</li><li>Shared costs: £4,000 ÷ 20 = £200</li><li>Net cost per person: £740</li><li>With a 15% markup: £740 × 1.15 = £851</li></ol>'],
    ['What if five drop out?', '<p>Shared cost becomes £4,000 ÷ 15 = £266.67, so net cost rises to £806.67 and the selling price to about £928. This is why quotations state a minimum number and price bands.</p>'],
    ['The single supplement', '<p>If single use of the room costs £130 a night, a single traveller pays £130 × 4 = £520 for accommodation against £320 sharing. The supplement is £200. Quote it as a separate line so clients can see it before booking.</p>'],
    ['Free places', '<p>“One free in twenty” has to be paid for somewhere. Check whether the free place covers accommodation only or the whole programme, and whether it is calculated on twin or single occupancy.</p>'],
    ['Checks before quoting', '<ul><li>Is the room rate per room or per person?</li><li>Are taxes and breakfast included?</li><li>Which band applies, and what happens below it?</li><li>Markup or margin? A 15% markup is about a 13% margin.</li></ul>'],
  ],
},
{
  slug: 'managing-group-rooming-lists', topic: 'Group travel', cta: ['Discuss your group programme', '/request-quote/'],
  title: 'Managing group rooming lists without last-minute chaos',
  desc: 'Columns to collect, deadlines to set, version control and how to handle late changes.',
  related: [['Rooming list template', '/assets/downloads/rooming-list-template.csv'], ['Accommodation questions', '/faq/accommodation/'], ['Group travel', '/group-travel/']], sources: src(),
  intro: 'A rooming list looks like a spreadsheet and behaves like a contract: hotels allocate rooms from it, and its mistakes surface at the reception desk with a coach-load of tired people behind.',
  sections: [
    ['What to collect', '<ul><li>Room number on your list, and room type</li><li>Each traveller’s name as in the passport</li><li>Arrival and departure dates if they differ from the group</li><li>Bed preference and access needs</li><li>Dietary requirements where meals are included</li><li>Billing notes, such as tour leader or free place</li></ul><p>Collect passport numbers only if a hotel or service truly needs them, and send them by a secure route.</p>'],
    ['Set three deadlines', table(['Stage', 'What is fixed'], [['Numbers check', 'Count of rooms by type'], ['Named list', 'Names and sharing arrangements'], ['Final list', 'Everything; later changes are exceptions']]) + '<p>Set your own dates a few working days ahead of the hotel’s.</p>'],
    ['Control the version', '<p>Keep one master. Name each issue with a date and version number, mark changed rows and state “replaces version 3” when you send it. Never send corrections only as a paragraph in an email.</p>'],
    ['Late changes', '<p>Send the whole revised list, summarise the changes at the top and ask for confirmation. Check whether a change of room type alters the price.</p>'],
    ['Arrival day', '<p>Give the tour leader a printed copy sorted by surname, ask the hotel to prepare keys in the same order and have luggage tagged with room numbers where porterage is used.</p>'],
  ],
},
{
  slug: 'planning-group-arrivals', topic: 'Group travel', cta: ['Discuss your group programme', '/request-quote/'],
  title: 'Planning group arrivals across several flights',
  desc: 'Arrival manifests, waiting strategy, vehicle allocation and what to do when one flight is late.',
  related: [['Group arrival checklist', '/resources/group-arrival-checklist/'], ['Transportation questions', '/faq/transportation/'], ['Airport transfers', '/services/airport-transfers/']], sources: src(EES, EU_DRIVERS),
  intro: 'Arrival day sets the client’s opinion of the whole programme. The difficulty is rarely the transfer itself; it is that people, bags and vehicles arrive at different times.',
  sections: [
    ['Build the arrival manifest', '<p>For each traveller: flight number, scheduled time, terminal, mobile number, checked bags and assistance needs. Group the list by flight.</p>'],
    ['Choose a waiting strategy', table(['Option', 'Suits', 'Trade-off'], [['Wait and move together', 'Flights within about an hour', 'First arrivals wait'], ['Two or more waves', 'Spread arrivals', 'Extra vehicle cost'], ['Hold lounge or meeting point', 'Early arrivals before check-in', 'Needs a host']])],
    ['Allow for border checks', '<p>The EU Entry/Exit System has been fully operational since 10 April 2026. It registers non-EU short-stay travellers, including face images and fingerprints, at Schengen external borders. Allow extra time, especially for first-time registrations, and do not book tight timed admissions straight after landing.</p>'],
    ['Respect driver limits', '<p>A long wait eats into the driver’s day. Under EU rules a coach driver generally drives up to 9 hours a day, with a 45-minute break after 4 hours 30 minutes, and rest requirements apply. Ask the operator to confirm the day is legal if a delay extends it.</p>'],
    ['When a flight is late', '<ol><li>Confirm the new time with the airline or airport</li><li>Tell the driver and host</li><li>Decide whether the on-time travellers leave now</li><li>Warn the hotel and any restaurant</li><li>Record decisions and costs</li></ol>'],
    ['Brief the travellers', '<p>One page: exact meeting point, a photo of the sign if possible, telephone numbers with country codes and what to do if they cannot find the driver.</p>'],
  ],
},
{
  slug: 'coordinating-multi-city-transfers', topic: 'Operations', cta: ['Build your itinerary', '/partners/itinerary-builder/'],
  title: 'Coordinating transfers on multi-city European programmes',
  desc: 'Rail or road for each leg, luggage, driver rules and a master schedule that survives a delay.',
  related: [['Itinerary template', '/assets/downloads/itinerary-template.csv'], ['Intercity transportation', '/services/intercity-transport/'], ['Destinations', '/destinations/']], sources: src(EU_DRIVERS),
  intro: 'On a multi-city route the journeys between cities use more of the programme than clients expect. Plan each leg door to door, not platform to platform.',
  sections: [
    ['Rail or road?', table(['', 'Rail', 'Private road'], [['City centre to city centre', 'Often quick', 'Depends on traffic'], ['Heavy luggage', 'Passengers handle it unless arranged', 'Stays in the vehicle'], ['Stops on the way', 'No', 'Yes'], ['Group cost', 'Per person', 'Shared']])],
    ['Count the whole journey', '<p>Add hotel check-out, transfer to the station, waiting margin, the train, the transfer at the other end and the wait for rooms. A three-hour train can easily consume five or six hours of the day.</p>'],
    ['Check the awkward places', '<ul><li>Car-free resorts such as Zermatt, where road transfers end at Täsch</li><li>Historic centres with restricted vehicle access</li><li>Venice, where the last leg is by water or on foot</li><li>Mountain passes that close seasonally</li></ul>'],
    ['Driver rules', '<p>EU coach drivers are generally limited to 9 hours’ driving a day, extendable to 10 twice a week, with breaks and daily and weekly rest. Cross-border tours have specific provisions. Build itineraries around them and confirm with the operator, particularly outside the EU.</p>'],
    ['One master schedule', '<p>One table: date, pick-up time, exact address, service, supplier, reference, contact and the fallback. Share the same version with agency, tour leader and suppliers.</p>'],
  ],
},
{
  slug: 'understanding-cancellation-policies', topic: 'Operations', cta: ['Ask about a programme', '/contact/'],
  title: 'Understanding cancellation policies across a travel programme',
  desc: 'Why each service has its own rules, how to build one deadline calendar and what to tell clients.',
  related: [['Cancellation questions', '/faq/cancellations-amendments/'], ['Payment questions', '/faq/payments/'], ['Operations checklist', '/resources/operations-checklist/']], sources: src(PTD),
  intro: 'A programme does not have a cancellation policy. It has several, one for each supplier, and your client needs them translated into something they can act on.',
  sections: [
    ['Typical patterns', table(['Service', 'Common pattern', 'Watch for'], [['Hotel, individual', 'Free until a cut-off, then one night or more', 'Non-refundable rates'], ['Hotel, group', 'Staged charges and attrition', 'Long notice periods'], ['Coach and vehicles', 'Staged by days before service', 'Full charge close in'], ['Rail', 'Set by fare type', 'No change on some fares'], ['Admissions', 'Often non-refundable', 'Named or timed tickets']]) + '<p>These are patterns, not terms. Only the written conditions of the booking apply.</p>'],
    ['Make a deadline calendar', '<p>List every deadline with date, time and time zone, and set your own reminder earlier. Your client deadline must leave you time to act before the supplier’s.</p>'],
    ['Align your terms', '<p>If your client can cancel free at 14 days and your supplier charges from 30, you carry the gap. Either match the terms or price the risk knowingly.</p>'],
    ['Insurance and law', '<p>Recommend suitable cancellation cover and tell clients to read its exclusions. Package-travel law may give consumers rights that your supplier terms do not mirror; the revised EU directive entered into force in May 2026 with application expected from 2029. Take advice for your market.</p>'],
    ['Cancelling correctly', '<p>In writing, with reference, names and services, and ask for acknowledgement and a statement of charges.</p>'],
  ],
},
];

// Markdown files in insights/ are either new guides or, when the slug matches a guide above, extra sections for it.
const FILES = load('insights');
const parts = (body) => {
  const [first, ...rest] = `\n${body}`.split(/\n## /);
  return [first.trim(), rest.map((x) => { const nl = x.indexOf('\n'); return [x.slice(0, nl), md(x.slice(nl))]; })];
};
const beforeQuestions = (sections, extra) => {
  const at = sections.findIndex(([h]) => h === 'Questions');
  const out = [...sections];
  out.splice(at < 0 ? out.length : at, 0, ...extra);
  return out;
};
const list = (s = '') => s.split(' ; ').filter(Boolean).map((x) => x.split(' > '));
const slugs = new Set(BASE.map((a) => a.slug));
const written = Object.values(FILES).filter((f) => !slugs.has(f.slug) && !f.slug.endsWith('.more')).map((f) => {
  const [intro, sections] = parts(f.body);
  return { slug: f.slug, title: f.title, desc: f.desc, topic: f.topic, tags: f.tags.split(', '), audience: f.audience, intent: f.intent, cta: f.cta.split(' | '), related: list(f.related), sources: sourceList(f.sources).filter(([, u]) => u), intro: md(intro).replace(/^<p>|<\/p>$/g, ''), sections };
});

export const ARTICLES = [...written, ...BASE.map((a) => ({ tags: [], ...a, sections: beforeQuestions(a.sections, MORE[a.slug] || []) }))].map((a) => {
  const more = FILES[`${a.slug}.more`];
  return more ? { ...a, sections: beforeQuestions(a.sections, parts(more.body)[1]) } : a;
});
