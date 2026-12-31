// B2B FAQ. One "question :: answer" per line. General trade education unless it names Atlas DMC.
// Atlas DMC answers describe only what the website does; unconfirmed policies are said to be unconfirmed.
import { DETAIL } from './faq-detail.mjs';

export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Review basis shown under each answer. Legal, tax, visa, insurance, safety and privacy answers need a specialist's sign-off.
export const BASIS = {
  general: 'General trade guidance',
  expert: 'Needs specialist review: confirm the legal, tax, visa, insurance or safety position for your case',
  company: 'About Atlas DMC: describes the website today; company terms await approval',
};
const SENSITIVE = /law|legal|package|visa|insurance|medical|tax|privacy|data|information stored|force majeure|driving-hour|licensed|refund|responsibilit|emergenc|contract|agreement|safety|passenger information|passport|documents should/i;
const basisOf = (id, q) => (id === 'working-with-atlas' || id === 'platform' || /Atlas DMC/.test(q) ? 'company' : id === 'safety' || SENSITIVE.test(q) ? 'expert' : 'general');
const cat = (id, name, intro, related, body) => ({ id, name, intro, related, items: body.trim().split('\n').map((l, i) => { const [q, a] = l.split(' :: '); return { id: slug(q), q, a, more: DETAIL[id][i], basis: basisOf(id, q) }; }) });

export const FAQ = [
cat('understanding-dmcs', 'Understanding DMCs', 'What a destination management company is, and where it sits in the travel supply chain.',
  [['DMC, tour operator or travel agent?', '/insights/dmc-vs-tour-operator-vs-travel-agent/'], ['Glossary', '/glossary/']], `
What is a Destination Management Company? :: A Destination Management Company (DMC) is a business that plans and coordinates travel arrangements inside a particular destination, usually for other travel businesses. It combines local knowledge with supplier relationships: hotels, transport, guides, attractions, restaurants and venues. The selling agent or operator keeps the client relationship; the DMC delivers the ground programme.
What does a DMC actually do? :: A DMC designs itineraries, sources and quotes ground services, books them once the buyer confirms, issues travel documents and supports the programme while travellers are on the ground. The exact scope varies between companies, so ask which services a DMC arranges directly, which it subcontracts and what support runs out of hours.
How is a DMC different from a travel agency? :: A travel agency sells travel to the traveller and advises them on choices. A DMC usually sells to the agency and arranges services in the destination. The agency owns the customer contract and pre-sale advice; the DMC supplies the local arrangements under its agreement with the agency.
How is a DMC different from a tour operator? :: A tour operator creates and sells travel products, often packages combining flights and ground services, and normally carries legal responsibility for the package sold. A DMC supplies the destination part. Some companies do both, so check which role a company is taking on each booking, because responsibilities follow the role.
How is a DMC different from a travel wholesaler? :: A wholesaler buys or contracts inventory, typically hotel rooms or standard services, in volume and distributes it to agents. A DMC focuses on assembling and operating a destination programme, including tailor-made routing and on-the-ground coordination.
What is inbound travel? :: Inbound travel means visits to a country by residents of other countries. A DMC serving overseas agents is part of the inbound supply chain for the destination it covers. The same trip is outbound from the point of view of the traveller’s home market.
What is ground handling? :: Ground handling is the operation of services after travellers arrive: meeting arrivals, transfers, coaches, guides, admissions, meals, hotel coordination and problem solving. In aviation the same phrase means airport services for aircraft, so define it when writing to non-travel contacts.
What is FIT? :: FIT stands for free (or fully) independent traveller. In trade use it means individuals, couples, families or small private parties travelling on their own itinerary rather than joining a group departure.
What is GIT? :: GIT stands for group inclusive tour: a group travelling together on a shared programme with group rates and conditions. The minimum size that counts as a group is set by each supplier; ten or more passengers, or a set number of rooms, are common thresholds but not a rule.
What is MICE? :: MICE means meetings, incentives, conferences and exhibitions. It covers business events travel, which normally needs venues, delegate accommodation, scheduling and precise movement plans.
What is incentive travel? :: Incentive travel is a trip awarded by a company to reward or motivate staff, dealers or customers. It is judged on the experience, so programmes usually include distinctive events and careful hosting alongside standard logistics.
What is tailor-made travel? :: Tailor-made travel is built around a particular client’s dates, pace, budget and interests rather than sold as a fixed departure. It needs a clearer brief and often more quotation rounds than a package.
What is a receptive tour operator? :: Receptive operator is a term, used particularly in North America, for a company that handles inbound visitors for overseas sellers. In practice it overlaps heavily with DMC or ground handler.
What is a local destination operator? :: It is a general description for a company that runs tours or services within a destination. Some are full DMCs; others specialise in one service, such as walking tours or coach hire.
When should an agent work directly with a DMC? :: Working with a DMC is useful when a trip has several connected services, an unfamiliar destination, group logistics, special requirements or a need for local support. A single hotel night with flexible terms may be simpler through a booking platform.
What are the advantages of using a local DMC? :: Local knowledge of routing and timing, one point of coordination for several suppliers, awareness of seasonal closures and events, and someone able to act when plans change. These depend on the particular DMC, so verify them with references and questions rather than assuming.
What responsibilities does a DMC generally handle? :: Sourcing, quoting, booking confirmed services, passing accurate information to suppliers, issuing vouchers and itineraries, and coordinating changes during travel. The written agreement defines the actual duties and liability.
What responsibilities remain with the selling travel agency? :: Usually the client contract, consumer-law and package obligations in its market, collecting payment, passing on accurate traveller details, advising on passports, visas and insurance, and making clients aware of conditions and exclusions. Take legal advice for your jurisdiction.
`),
cat('working-with-atlas', 'Working with Atlas DMC', 'How to approach Atlas DMC. Where a policy is not yet published, the answer says so.',
  [['Become a partner', '/become-a-partner/'], ['Request a proposal', '/request-quote/']], `
How do I become an Atlas DMC partner? :: Complete the form on the Become a Partner page with your agency details, markets and destinations of interest. The form records an expression of interest. It does not create an approved trade account, and there is no automatic approval.
Who can apply for a partnership? :: The website is aimed at travel businesses: agencies, tour operators, wholesalers, luxury and group specialists, corporate travel planners and MICE organisers. It is not intended for individual travellers booking their own holidays.
What information is needed to apply? :: Agency name, country, website, business type, contact person, business email, telephone, destinations of interest and a short message about your business. Further verification details may be requested before trade terms are agreed.
How does onboarding work? :: A formal onboarding procedure has not yet been published. A sensible sequence, which you should confirm with the team, is: application, business verification, agreement on commercial terms, a first quotation and then booking procedures.
How do I request a quotation? :: Use the Request a Proposal form, or build a multi-city route in the itinerary builder and submit it. State dates, route, passenger numbers, rooming, hotel category, services, budget and currency.
What happens after I submit an enquiry? :: The form shows a reference and states whether the message was sent by email. Where email delivery succeeds, an acknowledgement goes to your address. An enquiry is not a booking, and no response time has been published.
How are requirements assessed? :: Expect to be asked to clarify dates, routing, rooming, pace and budget. Availability and terms have to be checked with suppliers before a quotation can be relied upon.
How are customised itineraries prepared? :: An itinerary starts from your route and priorities, then is adjusted for travel times, opening days, seasonal access and the hotel category requested. Treat any sample itinerary on this site as a planning example until it is quoted.
How is a booking confirmed? :: Only by written confirmation from Atlas DMC after you have accepted a quotation and asked to book. A submitted form, an acknowledgement email or an on-screen status is not a confirmation.
Who coordinates the travel arrangements? :: Atlas DMC is the intended single point of coordination for arrangements it confirms. Ask for the named contact and the out-of-hours contact for each confirmed programme.
How can I communicate with the operations team? :: Use the enquiry form on the Contact page and quote your reference; approved email and telephone details are not yet published. Once a booking is confirmed, use the contacts written on your documents.
How are itinerary changes handled? :: Send the change in writing with the reference. Changes depend on supplier availability and conditions and may alter the price. Do not tell the client a change is made until it is confirmed.
How are special requests managed? :: Tell the team at enquiry stage about mobility needs, diets, room arrangements and celebrations. A request noted is not a request guaranteed unless it is confirmed.
How are complaints escalated? :: No published escalation procedure exists yet. Ask for one in your agreement. Meanwhile raise problems during travel immediately by telephone, then record them by email with times, photographs where relevant and the action taken.
How does post-trip feedback work? :: There is no automated feedback system on this website. Send feedback by email with the reference; specific notes on timing, hotels and guides are the most useful.
How can a longer-term commercial relationship develop? :: Usually through clear briefs, reliable payment, honest feedback and periodic reviews of destinations and volumes. Commercial arrangements such as volume terms have to be agreed individually; none are published here.
`),
cat('quotations', 'Quotations and commercial terms', 'Rate types, quotation contents and how to compare offers. Amounts shown are hypothetical.',
  [['How to prepare a quotation request', '/insights/how-to-request-a-b2b-travel-quotation/'], ['Twin sharing and single supplements', '/insights/twin-sharing-and-single-supplements/']], `
What is a B2B travel quotation? :: It is a priced offer from one travel business to another for defined services, dates and passenger numbers, with inclusions, exclusions, conditions and a validity period. It is not a reservation unless it says space is held.
What is a net rate? :: A net rate is the price the supplier or DMC charges the travel business before the seller adds its own margin. Hypothetical example: a net package of £800 sold at £920 gives the agency a £120 gross margin before its own costs and taxes. It differs from a gross rate, which already includes the seller’s margin or commission.
What is a gross rate? :: A gross rate is the published or selling price including the intermediary’s commission or margin. Confirm whether taxes and local charges are included, because “gross” describes the margin, not necessarily tax.
What is a commissionable rate? :: A commissionable rate is a selling price from which the supplier pays or allows the agent an agreed percentage. Hypothetical example: 10% commission on a £500 service is £50, leaving £450 due to the supplier.
What is a markup? :: Markup is the amount added to cost to reach a selling price. A 15% markup on £1,000 gives £1,150. Margin is measured against the selling price instead: that £150 is a margin of about 13%.
What is a selling price? :: The price charged to the client. It should reflect the net cost, your margin, applicable taxes, payment costs and any exchange-rate allowance.
What is a per-person rate? :: A price for one traveller, usually based on a stated occupancy and minimum group size. It can change if the number travelling or the room sharing changes.
What is a twin-sharing rate? :: A per-person price assuming two travellers share a room. It is not the price for one person travelling alone.
What is a single supplement? :: The extra charged when a traveller occupies a room alone, because the room cost is no longer split. Hypothetical example: a £200 room costs £100 each in a twin, so a sole occupant pays roughly £100 more per night if the hotel charges the same for single use.
What is a child policy? :: The supplier’s rules on age bands, extra beds, sharing with parents, meals and discounts. Ages and bands differ between hotels and attractions, so always send each child’s age on the travel date.
What is a rooming list? :: The list allocating named travellers to rooms, with room types and relevant notes. Hotels normally require it by a set date.
What is a quotation validity period? :: The period during which the quoted price and terms are intended to apply. Validity does not mean availability is held. After expiry, ask for the price to be rechecked.
What should a travel quotation include? :: Dates, route, passenger basis, rooming, hotel names or category, meal basis, transport and vehicle type, admissions, guiding, currency, taxes, validity, payment schedule and cancellation conditions.
What is usually excluded from a quotation? :: Often international flights, visa fees, insurance, city or tourist taxes, meals not listed, tips, porterage and personal spending. Never assume: read the exclusions.
How are taxes represented? :: They may be included, added separately, or payable locally, as with many city taxes. Ask which applies to each destination and whether the invoice will show tax separately.
How are optional services quoted? :: As separately priced items with their own conditions, often with a minimum number of participants. Keep them out of the headline price unless the client has chosen them.
How are group rates structured? :: Commonly per person in bands, such as 15–19 or 20–24 paying passengers, sometimes with a free place for a tour leader after a set number. Bands and free-place rules are negotiated case by case.
What happens if travel dates change? :: The quotation must be rechecked. Seasonal rates, events, availability and cancellation conditions can all differ for the new dates.
What happens if passenger numbers change? :: Fixed costs such as a coach or guide are divided between travellers, so a smaller group can raise the per-person price even if supplier rates are unchanged.
How should I compare two DMC quotations? :: Line up hotel names and location, room basis, meals, vehicle type, guiding hours, admissions, taxes, exclusions, cancellation terms, validity and out-of-hours support. The cheaper total is not cheaper if it leaves out items your client expects.
What should I send to get accurate pricing? :: Exact or preferred dates, route, nights per city, adults and children with ages, rooming, hotel category and location preference, meal basis, transport needs, sightseeing, budget, currency and arrival details.
Why are quotations revised? :: Changed dates or numbers, unavailable hotels, new requests, routing changes, expired validity, exchange movement where quoted in another currency, and corrected information.
`),
cat('bookings', 'Bookings and reservations', 'From enquiry to travel documents.',
  [['Group arrivals', '/insights/planning-group-arrivals/'], ['Checklists and templates', '/resources/']], `
What is the difference between an enquiry and a confirmed booking? :: An enquiry asks what is possible and at what price. A confirmed booking is a service the supplier or DMC has accepted in writing under stated terms. Until then, nothing should be presented to a client as arranged.
What is a provisional reservation? :: A temporary hold, sometimes called an option, that lapses unless confirmed by a deadline. Record the deadline and do not rely on an automatic extension.
How is a hotel booking confirmed? :: With a written confirmation giving guest or group name, dates, room types, meal basis, rate or reference and cancellation terms. Check it against the quotation as soon as it arrives.
How is transport confirmed? :: By date, time, pick-up and drop-off points, vehicle category, passenger and luggage numbers and a contact procedure. Driver details are often issued close to travel.
What is supplier confirmation? :: The supplier’s own acceptance of the service. A DMC’s reply that a request is being processed is not the same thing.
What is a booking reference? :: An identifier used to find the booking. A programme may have a DMC reference plus separate hotel, rail or attraction references, so list them together.
Which passenger details are needed? :: Typically names as in passports, contact number, arrival and departure details, ages of children and relevant needs. Some services also require passport data or nationality. Share only what is needed, through an agreed secure channel.
How should special requests be recorded? :: State them per traveller or room, say whether they are essential or preferred, and ask for a clear confirmed or not-confirmed answer.
What is a travel voucher? :: A document identifying the booked service, supplier, dates, inclusions and reference, shown to the supplier when the service is used.
How are booking amendments made? :: In writing, quoting the reference, stating the old and new detail. The amendment takes effect only when confirmed, and charges may apply.
How is a cancellation requested? :: In writing, with the reference and the names or services affected. The time of receipt usually determines the charge, so send it promptly and ask for acknowledgement.
What is a no-show policy? :: The rule for travellers who fail to arrive or use a service. A no-show is often charged in full and, for hotels, later nights may be released. Tell the supplier about delays at once.
Can last-minute bookings be made? :: Sometimes, subject to availability. Expect fewer choices, faster payment deadlines and stricter cancellation terms.
How do group bookings work? :: Usually an initial hold, a deposit, a signed agreement, interim number reviews, a final rooming list and a balance date. Each supplier sets its own release schedule.
How are several services coordinated? :: With one master schedule listing times, locations, references and contacts, and a check that arrival times, check-in, transfers and timed tickets fit together.
What are final travel documents? :: The confirmed itinerary, vouchers or references, meeting instructions, emergency contacts and practical notes. Issue them early enough to correct errors.
`),
cat('payments', 'Payments and financial operations', 'General practice. Actual terms come from the signed agreement and supplier conditions.',
  [['Quotation questions', '/faq/quotations/']], `
What is a deposit? :: A part payment required to secure services. Whether it is refundable depends on the written terms, not on its name.
What is an advance payment? :: Any payment made before the service is delivered, including a full prepayment for non-refundable rates or tickets.
When is the balance due? :: On the date in the agreement or confirmation, commonly a number of days or weeks before arrival. Atlas DMC has not published a standard payment schedule.
What happens if a payment deadline is missed? :: Space may be released, prices may change or the booking may be cancelled with charges, depending on the terms. Ask before the deadline if there is a difficulty.
How should payment be confirmed? :: Send the remittance advice with the invoice number and reference, and ask for confirmation of receipt. A screenshot of an instruction is not proof that funds arrived.
How does currency affect a quotation? :: If your client pays in one currency and the supplier charges another, the rate movement between quotation and payment changes your margin. State the invoice currency and who bears the difference.
What should I check for international transfers? :: Beneficiary name, account and bank codes, currency, charge option, reference and value date. Verify new or changed bank details by telephoning a known number, as invoice fraud often relies on altered details.
Who pays bank charges? :: It depends on the agreed charge option. Internationally, transfers are often described as OUR, SHA or BEN, meaning sender pays, shared, or beneficiary pays. Agree this in writing so the invoice is not short-paid.
How are refunds processed? :: After supplier charges are established, refunds are normally returned by the original route. Timing depends on suppliers, banks and any legal obligations in your market.
How are cancellation charges calculated? :: From the terms attached to each service and the time the written cancellation was received. Ask for an itemised statement.
What is reconciliation? :: Matching bookings, invoices, payments, credits and refunds so that every item is accounted for. Do it per departure rather than at year end.
What should an invoice show? :: Legal names and addresses, invoice number and date, reference, services, amounts, currency, applicable tax details, payment terms and bank details.
Are credit terms available? :: Atlas DMC has not published credit terms. In the trade, credit is granted case by case after checks, if at all.
What is a credit limit? :: The maximum unpaid amount a supplier will allow. New bookings can be stopped until the balance falls below it.
How are payment disputes handled? :: Pay the undisputed part where the agreement allows, state the disputed lines in writing with evidence, and follow the dispute clause.
`),
cat('cancellations-amendments', 'Cancellations and amendments', 'Why terms differ, and what to check. No universal refund right is implied.',
  [['Cancellation policies explained', '/insights/understanding-cancellation-policies/']], `
What is a cancellation window? :: The period before service during which cancellation is free or charged at a stated level. Note the cut-off time and time zone as well as the date.
Why do hotel cancellation policies differ? :: Hotels set terms by rate, season, event and group size. A flexible rate and a non-refundable rate for the same room can carry very different conditions.
How do transport cancellations work? :: Private vehicles and coaches often charge in stages as the date approaches, sometimes in full within a short period. Rail fares follow their own fare conditions.
How do activity and ticket cancellations work? :: Many timed admissions are non-refundable once issued. Guided services usually have their own notice periods.
What happens if a whole group cancels? :: Charges under each agreement apply, which can be substantial because space was held. Deposits may be retained where the terms say so.
Can part of a group cancel? :: Often within an agreed allowance, after which charges apply. A reduction can also move the group into a different price band.
Can a traveller’s name be changed? :: Hotels often allow it with notice. Rail and event tickets may not. Ask per service.
What happens when dates change? :: It is treated as a new availability request and may count as cancellation and rebooking under the original terms.
What is force majeure? :: A contract term covering events outside a party’s control that prevent performance. Its effect depends entirely on the wording and the governing law; it does not automatically mean a full refund.
What if a supplier fails? :: Contact the DMC immediately. Options may include a replacement service or recovery under the supplier’s terms. Responsibility depends on the contracts and applicable law.
How long do refunds take? :: There is no single timeline. It depends on the supplier, the payment route and legal duties. EU and UK package rules can impose deadlines on the organiser selling to the consumer.
How should travel disruption be handled? :: Confirm travellers are safe, get accurate information from the carrier or authority, tell every affected supplier about new timings and record extra costs.
How are emergency amendments requested? :: Telephone first, then confirm by email with the reference. Keep receipts for unplanned costs and ask who has authority to approve them.
`),
cat('transportation', 'Transportation and logistics', 'Transfers, vehicles, rail and group movements.',
  [['Multi-city transfers', '/insights/coordinating-multi-city-transfers/'], ['Transportation services', '/transportation/']], `
What should I send for a transfer quotation? :: Date, flight or train number, scheduled time, pick-up and full drop-off address, passengers, children needing seats, number and size of bags, mobility needs and a mobile contact.
What is the difference between private and shared transfers? :: A private transfer is for your party only and runs to your timings. A shared transfer carries other passengers, follows a set pattern and may involve waiting and extra stops.
Which vehicle suits my group? :: Choose by passengers and luggage together. A seven-seat van rarely carries seven people with large suitcases comfortably. Leave spare capacity and confirm luggage space.
How does coach transport planning work? :: Plan passenger numbers, luggage, driver hours, breaks, parking, drop-off points, tolls and low-emission or city-entry permits before fixing sightseeing times.
What driving-hour rules affect coach programmes? :: Under EU rules, a coach driver normally drives no more than 9 hours a day (10 twice a week) and takes a 45-minute break after 4 hours 30 minutes. Rest rules also apply. Other countries, and post-Brexit UK domestic work, can differ, so confirm with the operator.
What are chauffeur services? :: A vehicle with a professional driver, booked for a transfer or by the hour or day. Ask what the day rate includes: hours, distance, waiting, parking and tolls.
Can Atlas DMC arrange rail? :: Rail sectors can be requested as part of a programme. Ticket release dates, fare conditions and luggage handling need checking for each route.
What is meet and greet? :: A driver or representative meets travellers at an agreed point with a name board. Confirm the exact meeting point, waiting allowance and what to do if they cannot find each other.
Are flights monitored for delays? :: Many operators track flights, but do not assume it. Ask how delays are handled, how long the driver waits and what waiting costs.
What happens with night transfers? :: Some operators charge a night supplement, and availability and driver rest can limit options. State late arrivals at enquiry stage.
How do travellers contact the driver? :: Agree a channel before travel and include a telephone number with country code in the documents. Driver details are often released shortly before the service.
What should I say about accessibility? :: Say whether a traveller can manage steps, whether a wheelchair folds, its weight and dimensions, and whether they must remain seated in it. A suitably adapted vehicle must be confirmed, never assumed.
How are multiple vehicles coordinated? :: Allocate passengers and luggage by vehicle, name a leader for each, give drivers the same schedule and set a common meeting point.
`),
cat('accommodation', 'Accommodation and hotels', 'Categories, room types, meal plans and hotel contracting terms.',
  [['Managing rooming lists', '/insights/managing-group-rooming-lists/'], ['Accommodation services', '/hotels/']], `
What do hotel star ratings mean? :: They reflect a national or commercial classification, and criteria differ between countries. A four-star hotel in one city may not match another, so compare location, room size and facilities.
What is the difference between twin and double rooms? :: A twin has two separate beds; a double has one bed for two. In some places a “twin” is a double with two mattresses, so state clearly if separate beds are essential.
How does triple occupancy work? :: Often a twin or double plus an extra bed, which may be smaller. Many city hotels have few true triples.
What are family and connecting rooms? :: A family room sleeps a family in one room; connecting rooms are two rooms with an internal door. Connecting rooms should be treated as a request unless confirmed.
What are the common meal plans? :: Room only; bed and breakfast; half board, usually breakfast and dinner; full board with three meals; and all-inclusive, whose contents vary by property.
What are normal check-in and check-out times? :: Many European hotels use mid-afternoon check-in and late-morning check-out, but each sets its own. Plan luggage storage around early arrivals.
Can early check-in or late check-out be guaranteed? :: Only if confirmed, often by paying for the night before or a day-use charge. Otherwise it is subject to availability on the day.
What is an allotment? :: A block of rooms a hotel makes available to a buyer under agreed terms, usually returned to the hotel if unsold by a release date.
What is a stop sale? :: A notice from a hotel closing further sales for certain dates, even to partners holding an agreement.
What is a release period? :: The number of days before arrival when unsold allotment rooms return to the hotel.
How does group accommodation work? :: Quoted as a room block with its own deposit, attrition, rooming-list and cancellation terms, which differ from individual bookings.
Can hotels be substituted? :: Terms may allow a substitute of similar standard if the booked hotel cannot deliver. Ask to be told before travel and to approve any change in location or category.
What happens if a hotel is overbooked? :: The hotel may offer alternative accommodation. Contact the DMC at once, check category, location and transport, and record what was offered.
How is accessible accommodation arranged? :: Specify the need in practical terms: step-free entrance, lift dimensions, roll-in shower, door width. Ask for confirmation of the specific room, not only the hotel.
Does Atlas DMC have contracted hotels? :: No hotel contracts are published on this website. Hotel categories shown in the demonstration portal are not real properties or live rates.
`),
cat('travel-styles', 'FIT, group, luxury and MICE travel', 'Planning needs by type of programme.',
  [['Group travel services', '/group-travel/'], ['Planning group arrivals', '/insights/planning-group-arrivals/']], `
How should an FIT programme be planned? :: Start with pace and priorities, limit hotel changes, leave free time, and give each traveller clear instructions since there is no tour leader.
How should a group tour be planned? :: Fix minimum numbers, rooming, coach access, group admission slots, meal timings and a leader role early. Allow extra time for every movement.
What makes a private journey different? :: Services run for your party only, so timings can flex, within the limits of admissions, driver hours and hotel rules.
What does luxury travel planning require? :: Knowing what the client values: location, space, privacy, access or service. Verify specific room categories and benefits, since “luxury” has no single standard.
What matters for family travel? :: Children’s ages, room configuration, child seats, shorter travel days, meal flexibility and attraction height or age limits.
What matters for senior travellers? :: Walking distance, stairs, rest stops, coach steps, pace, medication and insurance. Ask rather than assume ability from age.
How are honeymoon programmes arranged? :: With privacy, one or two bases, special touches requested in advance and honest advice that room preferences or celebrations may not be guaranteed.
What does corporate travel need? :: Flexible terms, central or venue-friendly hotels, clear billing, reliable transfers and duty-of-care information.
How is an incentive programme designed? :: Around the objective and the winners: a memorable event, smooth logistics, inclusive activities and a budget that covers hosting and contingency.
What is needed to plan a conference? :: Dates, delegate numbers, room layout, technical needs, breakout space, catering, room block and arrival pattern.
What is needed for meetings? :: Numbers, duration, layout, equipment, refreshments, location and cancellation flexibility.
How is exhibition travel arranged? :: Book early around major fairs, plan hotel-to-venue transport and check exhibitor timings. Accommodation in host cities can tighten sharply.
What does educational travel require? :: Supervision ratios set by the institution, safeguarding, consent, suitable rooming, risk assessment and insurance.
What should be considered for religious travel? :: Festival dates, dress and conduct at sites, dietary needs, walking distances and crowding.
How is special-interest travel planned? :: Confirm expert guides, access and seasonality for the theme, whether gardens, rail, food, art or sport.
`),
cat('safety', 'Safety and risk management', 'General guidance, not legal or medical advice.',
  [['Official travel advice (UK)', 'https://www.gov.uk/foreign-travel-advice']], `
Which emergency contacts should travellers carry? :: The DMC or operations contact, the selling agency, hotel details, insurer assistance line and the local emergency number. 112 works across the EU and also in the UK.
Is travel insurance required? :: Schengen short-stay visa applicants need travel medical insurance. For others it is strongly advisable. The traveller should check the cover, including cancellation and existing conditions.
How should medical requirements be handled? :: Ask travellers to seek advice from their doctor, carry medication with documentation and declare needs that affect arrangements. Collect only what is necessary.
What is a passenger manifest? :: A list of travellers on a service or tour, used for operations and emergencies. Restrict access, since it contains personal data.
How are weather disruptions managed? :: Check forecasts for weather-dependent days, hold a flexible slot for mountain or boat excursions and agree an alternative in advance.
What is supplier due diligence? :: Checking that a supplier is properly registered, licensed where required, insured and reliable, and reviewing this periodically.
What should I ask about vehicle safety? :: Operator licence, insurance, maintenance, seat belts, driver qualification and hours compliance. Ask for evidence.
Are guides required to be licensed? :: Rules differ by country and site. Some places require accredited guides for guiding inside monuments or historic centres. Ask what applies to your route.
How should an incident be escalated? :: Protect people first, call emergency services where needed, inform operations, record facts and times and avoid speculation about fault.
Which travel documents should be checked? :: Passport validity, visas or travel authorisations, insurance and any consent documents for minors. Requirements depend on nationality and route.
How should traveller data be protected? :: Collect the minimum, send it through an agreed channel, limit access and delete it when no longer needed. UK and EU data-protection law may apply.
What is contingency planning? :: Deciding in advance what happens if a flight, hotel, vehicle or guide is unavailable, who decides and how travellers are told.
`),
cat('travel-trade', 'International travel trade', 'Distribution, contracting and working across borders.',
  [['Choosing a DMC', '/insights/how-to-choose-a-dmc/'], ['Glossary', '/glossary/']], `
How is travel distributed in Europe? :: Through a mix of direct sales, travel agencies, tour operators, wholesalers, bed banks, online platforms and DMCs. One product often passes through more than one of them.
How do UK travel agencies work with overseas DMCs? :: Typically by sending a brief, comparing quotations and agreeing terms. Agencies should also consider their own obligations under UK package-travel rules when they combine services.
What is changing in EU package travel law? :: A revised Package Travel Directive entered into force on 28 May 2026. Member States have a transposition period, with application expected from 2029. Check national guidance and take advice.
What is B2B contracting in travel? :: Agreeing rates, allocation, payment, cancellation, liability and data terms between businesses before or alongside bookings.
What is a ground handling agreement? :: A contract between a seller and a DMC covering services, responsibilities, payment, cancellation, insurance, complaints, data protection and governing law.
What are travel trade fairs for? :: Meeting suppliers and buyers, comparing destinations and arranging contracts. World Travel Market London and ITB Berlin are long-established examples.
What is a familiarisation trip? :: A visit that lets sellers experience a destination or product. Ask in advance who pays, what is included and what is expected afterwards.
How is a new travel product developed? :: From a market need: route design, supplier checks, costing, risk review, test operation and feedback.
How should cross-border communication be managed? :: Give dates with the month in words, state the time zone, name the currency, confirm calls in writing and keep one reference in the subject line.
How is a travel agent onboarded? :: By verifying the business, agreeing terms, explaining quotation and booking steps and sharing contacts.
`),
cat('platform', 'This website and communication', 'What the website does today.',
  [['Privacy and data notice', '/privacy/'], ['Contact', '/contact/']], `
How do I submit an enquiry on this website? :: Open Request a Proposal, complete the required fields and submit. You see a reference and a statement of whether the email was sent.
How do I build a multi-city itinerary here? :: Use the itinerary builder in the partner portal. It saves in your browser only, until you submit the enquiry.
Is the partner portal a live booking system? :: No. It is a demonstration: the login, rates, statuses and properties are not live, and nothing in it is a booking.
How do I contact the team? :: Through a form on this website, such as Contact or Request a Proposal. A public email address and telephone number have not yet been published.
How do I request an amendment? :: Send the change through the contact form, or to the contact named on your booking documents, with your reference, the current detail and the change wanted. The website cannot amend a confirmed booking.
How do I send an urgent request? :: Use the operational contact on your travel documents. No public urgent line is published, so do not rely on a web form for something needed within hours.
How should passenger information be shared? :: Do not put passport numbers or health details in website forms. Ask the team for a suitable secure method once a booking is being arranged.
Where is my information stored? :: Submitted forms are sent by email using Google Apps Script, and a copy is kept in your browser so you can see it. There is no customer database behind this website.
`),
];
