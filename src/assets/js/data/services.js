// Service catalogue. Descriptions of how a request is handled, without performance guarantees.
const s = (slug, name, summary, detail, benefits, img) => ({ slug, name, summary, detail, benefits, img });

export const SERVICE_GROUPS = [
  {
    slug: 'hotels', name: 'Hotels & Accommodation', nav: 'Hotels', img: 'hotel', url: '/hotels/',
    title: 'Stays chosen around the programme',
    intro: 'Accommodation requests are matched to the route, the travellers and the budget, from a single boutique night to a multi-city group allocation.',
    cities: ['london', 'paris', 'lucerne', 'rome', 'vienna', 'barcelona'],
    items: [
      s('luxury-hotels', 'Luxury hotels', 'Five-star and landmark properties for premium FIT and honeymoon clients.', 'Tell us the client’s style, preferred district and room category. We respond with options and conditions for the dates requested.', ['Room category and view preferences noted', 'Add private arrival transfers to the same request', 'Special occasions flagged to the property'], 'hotel'),
      s('premium-hotels', 'Premium hotels', 'Well-located four-star and upper four-star choices.', 'A dependable tier for leisure FIT and small groups where location and consistency matter most.', ['Central or well-connected locations', 'Breakfast basis stated on each option', 'Triple and family rooms requested where available'], 'hoteli'),
      s('boutique-hotels', 'Boutique hotels', 'Character properties in historic quarters and villages.', 'Smaller houses with a sense of place. Capacity is limited, so earlier requests give more choice.', ['Distinctive sense of place', 'Suited to couples and special-interest travel', 'Access and lift notes shared where known'], 'hoteli'),
      s('business-hotels', 'Business hotels', 'Efficient city hotels near stations, centres and venues.', 'For corporate travellers and trade-fair delegates who value transport links and flexible check-in requests.', ['Near rail hubs and venues', 'Invoice and billing notes captured', 'Meeting space can be requested'], 'meeting'),
      s('group-accommodation', 'Group accommodation', 'Room blocks for GIT, educational and incentive groups.', 'Send the rooming breakdown, meal basis and coach access needs. We quote group terms with release and payment conditions.', ['Coach parking and drop-off considered', 'Rooming-list timelines set out', 'Tour-leader room requests'], 'hotel'),
      s('family-accommodation', 'Family accommodation', 'Connecting rooms, family rooms and apartments.', 'Share children’s ages so occupancy rules can be checked for each option.', ['Child ages used for occupancy', 'Connecting rooms requested', 'Family-friendly locations'], 'hotel'),
      s('multi-city-hotels', 'Multi-city hotel programmes', 'One consistent hotel tier across several cities.', 'Plan the whole route at once so check-in and departure times line up with rail and road transfers.', ['One request for the full route', 'Consistent category across stops', 'Transfers aligned to check-in'], 'hero'),
    ],
  },
  {
    slug: 'transportation', name: 'Transportation', nav: 'Transportation', img: 'coach', url: '/transportation/',
    title: 'Arrivals, departures and everything between',
    intro: 'Private cars, vans, minibuses and coaches planned around passenger numbers, luggage and timings. Atlas DMC operates its own premium vehicles, supplemented by partners where more capacity is needed.',
    cities: ['london', 'paris', 'zurich', 'geneva', 'milan', 'frankfurt'],
    items: [
      s('airport-transfers', 'Airport transfers', 'Meet-and-greet arrivals and departures.', 'Provide flight number, time, passenger count and luggage. Vehicle category is suggested to fit.', ['Flight details used to plan pick-up', 'Meet-and-greet instructions on request', 'Return leg in the same enquiry'], 'airport'),
      s('station-transfers', 'Railway station transfers', 'Platform-to-hotel movements.', 'For rail-based itineraries, including Eurostar arrivals and Swiss rail connections.', ['Train number and time captured', 'Porterage can be requested', 'Coordinated with rail bookings'], 'rail'),
      s('private-transfers', 'Private transfers', 'Point-to-point travel with driver.', 'Hotel to venue, city to resort or any private route within the programme.', ['Door-to-door planning', 'Stops can be requested', 'Child seats on request'], 'fleet:car-fleet'),
      s('executive-sedans', 'Executive sedans', 'Mercedes-Benz E-Class and similar.', 'Best suited to one to three passengers with luggage.', ['Suited to corporate travel', 'Professional chauffeur', 'Similar category may be supplied'], 'fleet:mercedes-benz-e-class'),
      s('luxury-suvs', 'Luxury SUVs', 'Premium SUVs for city and road journeys.', 'Capacity depends on the exact configuration available at the destination.', ['Comfortable road travel', 'Luggage confirmed per vehicle', 'Similar category may be supplied'], 'fleet:volkswagen-tiguan'),
      s('mercedes-v-class', 'Mercedes V-Class', 'Premium van with driver for VIP and FIT clients.', 'Up to seven passengers depending on seating layout and luggage.', ['Popular touring configuration', 'Electric sliding doors', 'Capacity confirmed per request'], 'fleet:mercedes-benz-v-class'),
      s('premium-minivans', 'Premium minivans', 'Mercedes Vito Tourer, Nissan Primastar and similar.', 'Comfortable for six to eight passengers on touring programmes with luggage.', ['Families and small groups', 'Multi-day touring', 'Sliding-door access'], 'fleet:mercedes-benz-vito-tourer'),
      s('minibuses', 'Minibuses', 'Mid-size movements, typically 9 to 24 seats.', 'Useful where luggage or group size exceeds a van but a full coach is unnecessary.', ['Right-sized capacity', 'Suited to narrow access points', 'Partner supplied where required'], 'coach'),
      s('coaches', 'Coaches', 'Touring coaches for groups.', 'Airport movements, city tours, intercity legs and multi-country touring.', ['Driver-hour rules planned into timings', 'Luggage hold capacity considered', 'City permits noted'], 'coach'),
      s('intercity-transport', 'Intercity transportation', 'Road or rail between cities.', 'Compare private vehicle and rail for each leg and choose what suits the clients.', ['Scenic routing on request', 'Cross-border planning', 'Rail combined with transfers'], 'rail'),
    ],
  },
  {
    slug: 'experiences', name: 'Tours & Experiences', nav: 'Experiences', img: 'guide', url: '/experiences/',
    title: 'Places explained by people who know them',
    intro: 'Sightseeing, guiding and admissions arranged as part of one programme, private or shared.',
    cities: ['rome', 'paris', 'london', 'interlaken', 'florence', 'bergen'],
    items: [
      s('private-sightseeing', 'Private sightseeing', 'Guided touring for your clients alone.', 'Pace and focus are set by the travellers, with vehicle and guide as required.', ['Flexible timing', 'Interest-led routes', 'Pairs with private vehicles'], 'guide'),
      s('sic-tours', 'SIC tours', 'Seat-in-coach shared tours.', 'Scheduled shared departures where operators run them; timetables vary by season.', ['Cost-effective for FIT', 'Fixed departure times', 'Subject to operator schedule'], 'coach'),
      s('city-tours', 'City tours', 'Orientation and highlights.', 'Panoramic or walking introductions on arrival days.', ['Good first-day choice', 'Walking or vehicle based', 'Multilingual on request'], 'london'),
      s('cultural-experiences', 'Cultural experiences', 'Workshops, tastings and performances.', 'Craft visits, culinary sessions, concerts and regional traditions.', ['Local character', 'Small-group friendly', 'Seasonal availability'], 'dining'),
      s('museum-arrangements', 'Museum arrangements', 'Timed entry and guided visits.', 'Entry slots are requested for the group size and date; many institutions release limited allocations.', ['Timed-entry planning', 'Licensed guides', 'Group-size rules checked'], 'museum'),
      s('attractions', 'Attractions', 'Admissions and tickets.', 'Landmarks, cruises and city attractions requested alongside transport.', ['Ticketing with programme', 'Child and senior categories', 'Supplier conditions stated'], 'paris'),
      s('scenic-excursions', 'Scenic excursions', 'Lakes, coastlines and countryside days.', 'Full or half-day journeys from a city base.', ['Easy add-on days', 'Rail, road or boat', 'Weather alternatives discussed'], 'france'),
      s('mountain-experiences', 'Mountain experiences', 'Cogwheel trains, cable cars and summits.', 'Jungfraujoch, Titlis, Pilatus, Gornergrat and others, subject to weather and capacity.', ['Group slots requested early', 'Altitude advice shared', 'Rail combined'], 'mountain'),
      s('local-guides', 'Local guides', 'Professional English-speaking and multilingual guides.', 'Specify language, duration and subject.', ['Language requested per date', 'Half and full day', 'Tour leaders on request'], 'guide'),
    ],
  },
  {
    slug: 'programmes', name: 'Travel Programmes', nav: 'Group Travel', img: 'hero', url: '/group-travel/',
    title: 'Complete European programmes',
    intro: 'FIT, group, corporate and special-interest journeys, with hotels, transport and sightseeing coordinated through one point of contact.',
    cities: ['london', 'paris', 'lucerne', 'venice', 'rome', 'munich'],
    items: [
      s('fit', 'FIT programmes', 'Independent travel for couples, families and small parties.', 'Flexible private itineraries with hotels, transfers, rail and sightseeing.', ['Tailored pacing', 'Self-drive not required', 'Upgrade options'], 'switzerland'),
      s('git', 'GIT programmes', 'Group inclusive tours.', 'Series or ad-hoc groups with coach, room blocks, meals, guides and admissions.', ['Group terms quoted', 'Tour-leader planning', 'Indian and Jain meals available on request'], 'coach'),
      s('multi-country', 'Multi-country itineraries', 'Several countries, one plan.', 'Routing, border practicalities, rail or coach legs and hotel sequencing.', ['Single consolidated quote request', 'Logical routing', 'Visa timing notes for agents'], 'hero'),
      s('family-holidays', 'Family holidays', 'Multi-generation travel.', 'Family rooms, gentle pacing and attractions for all ages.', ['Child ages considered', 'Short transfer days', 'Flexible meals'], 'denmark'),
      s('corporate', 'Corporate programmes', 'Executive travel and client hosting.', 'Chauffeur service, business hotels and private dining.', ['Executive vehicles', 'Discreet handling', 'Billing notes captured'], 'meeting'),
      s('mice', 'MICE', 'Meetings, incentives, conferences and events.', 'Venues, room blocks, delegate transport and incentive experiences.', ['Venue requests', 'Delegate movements', 'Incentive activities'], 'meeting'),
      s('educational', 'Educational groups', 'Study tours for schools and universities.', 'Subject-led visits, safe accommodation planning and group transport.', ['Supervision ratios noted', 'Budget-aware hotels', 'Institution visit requests'], 'museum'),
      s('special-interest', 'Special-interest travel', 'Art, food, rail, sport and faith journeys.', 'Programmes built around a theme, with specialist guides where available.', ['Theme-led routing', 'Specialist guides', 'Event dates considered'], 'dining'),
      s('tailor-made', 'Tailor-made travel', 'Anything that does not fit a template.', 'Describe the travellers and intent; we propose a structure to cost.', ['Open brief welcome', 'Iterative quoting', 'One contact'], 'italy'),
    ],
  },
];

export const ALL_SERVICES = SERVICE_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.slug, groupName: g.name, url: `/services/${i.slug}/` })));

export const FLEET = [
  { slug: 'mercedes-benz-e-class', name: 'Mercedes-Benz E-Class', type: 'Executive sedan', seats: 3, note: 'Best for 1–3 passengers. 1–2 passengers: about 3 large suitcases.' },
  { slug: 'volkswagen-tiguan', name: 'Volkswagen Tiguan', type: 'Premium SUV', seats: 3, note: 'Passenger and luggage capacity confirmed per vehicle configuration.' },
  { slug: 'mercedes-benz-v-class', name: 'Mercedes-Benz V-Class', type: 'Premium van', seats: 7, note: 'Driver plus up to 7, depending on seating layout.' },
  { slug: 'mercedes-benz-vito-tourer', name: 'Mercedes-Benz Vito Tourer', type: 'Touring van', seats: 8, note: 'Most comfortable for 6–8 passengers with luggage.' },
  { slug: 'nissan-primastar', name: 'Nissan Primastar', type: 'Minivan', seats: 8, note: 'Driver plus 8; 6–8 comfortable with luggage.' },
];
