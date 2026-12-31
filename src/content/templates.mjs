// Illustrative sample itineraries. Not offers: no availability, price or supplier is implied. Times are approximate.
export const COLUMNS = ['Day', 'Start', 'Destination', 'Experiences', 'Approx. travel time', 'Transport', 'Overnight', 'Meals', 'Optional', 'Operational notes', 'How to customise'];
const s = (slug, name, desc, text) => ({ slug, name, desc, kind: 'sample', rows: text.trim().split('\n').map((l, i) => [String(i + 1), ...l.split(' | ')]) });

export const SAMPLES = [
  s('sample-3-day-paris', '3-day city break: Paris', 'Short first visit for FIT travellers.', `
Airport arrival | Paris | Arrival, Seine cruise | 45 to 90 min | Private transfer | Paris | None | Dinner cruise | Rooms may not be ready before mid-afternoon | Swap cruise to day 3 for late arrivals
09:00 hotel | Paris | City tour, Eiffel Tower, Montmartre | Local | Coach or car and guide | Paris | Breakfast | Cabaret | Timed tower tickets | Replace Montmartre with an art museum
09:30 hotel | Paris | Morning free, departure | 45 to 90 min | Private transfer | None | Breakfast | Versailles if late flight | Check luggage storage | Add a night for Versailles`),
  s('sample-5-day-switzerland', '5-day Switzerland by rail', 'Lakes and mountains for FIT.', `
Zurich airport | Lucerne | Old town walk | 1 h | Rail | Lucerne | None | Lake cruise | Luggage on board | Start in Zurich for late arrivals
08:30 hotel | Lucerne | Titlis or Pilatus | 45 to 60 min each way | Rail, cableway | Lucerne | Breakfast | Fondue dinner | Decide by weather | Choose Rigi for a gentler day
09:00 station | Interlaken | Scenic line, lake | About 2 h | Rail | Interlaken | Breakfast | Paragliding | Seat reservation for groups | Stop in Brienz
08:00 station | Jungfraujoch | High-altitude excursion | Full day | Mountain rail | Interlaken | Breakfast | Lauterbrunnen | Altitude advice | Harder Kulm as lower option
10:00 station | Zurich | Departure | About 2 h | Rail | None | Breakfast | None | Allow connection margin | Fly from Geneva instead`),
  s('sample-7-day-italy', '7-day classic Italy', 'Venice, Florence and Rome by high-speed rail.', `
Venice airport | Venice | Arrival, evening walk | 30 to 75 min | Water transfer | Venice | None | Gondola | Luggage porterage | Start in Milan
09:30 hotel | Venice | St Mark's, Doge's Palace | On foot | Walking guide | Venice | Breakfast | Murano and Burano | Check access-fee date | Longer island day
09:00 station | Florence | Historic centre walk | About 2 h | High-speed rail | Florence | Breakfast | Cooking class | Small vehicle to hotel | Add Pisa
08:30 hotel | Florence | Uffizi or Accademia, Chianti | 1 h | Coach | Florence | Breakfast, lunch | Dinner in countryside | Galleries closed Monday | Swap Chianti for Siena
09:00 station | Rome | Piazzas and Trevi | About 1.5 h | High-speed rail | Rome | Breakfast | Food walk | Station transfers | Via Orvieto by road
08:00 hotel | Rome | Vatican and St Peter's | Local | Guide | Rome | Breakfast | Colosseum evening | Dress code, headsets | Borghese gallery
Hotel | Rome | Colosseum, departure | 45 to 75 min | Transfer | None | Breakfast | None | Names needed for tickets | Add a night for Pompeii`),
  s('sample-10-day-three-countries', '10-day multi-country: France, Switzerland, Italy', 'A forward-moving group route.', `
Paris airport | Paris | Arrival, orientation | 45 to 90 min | Coach | Paris | Dinner | Cruise | Border checks lengthen arrival | Start in London by rail
09:00 hotel | Paris | City tour and tower | Local | Coach, guide | Paris | Breakfast, dinner | Cabaret | Timed tickets | Museum day
09:00 hotel | Paris | Versailles | 1 h each way | Coach | Paris | Breakfast | Disneyland | Closed Monday | Free day
07:30 hotel | Lucerne | Transfer to Switzerland | 7 to 8 h with breaks | Coach or rail | Lucerne | Breakfast, dinner | None | Driver hours; passports | Fly Paris to Zurich
08:30 hotel | Titlis | Mountain excursion | 45 min | Coach, cableway | Lucerne | Breakfast, lunch | Rhine Falls | Weather fallback | Jungfraujoch from Interlaken
08:00 hotel | Venice area | Transfer via Gotthard route | 5 to 6 h | Coach | Mestre | Breakfast, dinner | Como stop | Franc to euro | Stop in Milan
09:00 hotel | Venice to Florence | St Mark's, then drive | 3.5 h | Boat, coach | Florence | Breakfast, dinner | Gondola | Access-fee date | Second Venice night
09:00 hotel | Rome | Florence walk, drive | 3.5 h | Coach | Rome | Breakfast, dinner | Pisa | ZTL drop points | Rail to Rome
08:30 hotel | Rome | Vatican, Colosseum | Local | Coach, guide | Rome | Breakfast, dinner | Night tour | Named tickets | Spread over two days
Hotel | Rome | Departure | 45 to 75 min | Coach | None | Breakfast | None | Night split decides visa country | Extend to Sorrento`),
  s('sample-14-day-grand-tour', '14-day grand tour', 'London to Rome at a moderate pace.', `
Airport | London | Arrival | 60 to 90 min | Transfer | London | Dinner | None | Separate UK entry rules | Start in Paris
09:00 | London | City sights | Local | Coach | London | Breakfast | Theatre | Abbey opening | Windsor
09:00 | London | Day at leisure | None | None | London | Breakfast | Studio tour | Book early | Stonehenge
08:00 | Paris | Eurostar | About 4 to 5 h door to door | Rail | Paris | Breakfast | Cruise | Passport control before boarding | Fly
09:00 | Paris | City tour | Local | Coach | Paris | Breakfast | Cabaret | Timed tickets | Versailles
09:00 | Paris | Free day | None | None | Paris | Breakfast | Disneyland | Closing days | Loire
07:30 | Lucerne | Drive or rail | 6 to 8 h | Coach or rail | Lucerne | Breakfast, dinner | None | Driver limits | Stop in Dijon
08:30 | Lucerne | Mountain day | 1 h | Cableway | Lucerne | Breakfast | Lake cruise | Weather | Interlaken
08:00 | Innsbruck | Via Liechtenstein | 4 to 5 h | Coach | Innsbruck | Breakfast, dinner | Crystal Worlds | Extra customs checks | Munich
08:00 | Venice area | Over Brenner | 4.5 h | Coach | Mestre | Breakfast, dinner | Verona stop | Winter equipment | Cortina in summer
09:00 | Florence | Venice morning, drive | 3.5 h | Boat, coach | Florence | Breakfast | Gondola | Access fee | Two Venice nights
09:00 | Rome | Florence, drive | 3.5 h | Coach | Rome | Breakfast, dinner | Pisa | ZTL | Siena
08:30 | Rome | Vatican and Colosseum | Local | Guide | Rome | Breakfast, dinner | Night tour | Names | Split days
Hotel | Rome | Departure | 45 to 75 min | Transfer | None | Breakfast | None | Multiple-entry visa if UK and Schengen | Add Amalfi`),
  s('sample-luxury-italy', 'Luxury programme: Italian lakes and Tuscany', 'Private touring, slower pace.', `
Milan airport | Lake Como | Arrival, lakeside dinner | 1 to 1.5 h | Private car | Como | Dinner | Seaplane | Confirm room category and view | Stay on Lake Maggiore
10:00 | Lake Como | Private boat and villas | On water | Private boat | Como | Breakfast | Cooking with a chef | Weather plan | Golf
09:30 | Lake Como | Leisure | None | None | Como | Breakfast | Milan design visit | Keep unplanned | Last Supper if tickets held
09:30 | Florence | Rail south | About 2.5 h | First-class rail, car | Tuscan estate | Breakfast | Atelier visit | Luggage by road | Private car throughout
10:00 | Chianti | Estate tasting and lunch | 1 h | Private car | Tuscan estate | Breakfast, lunch | Truffle hunt | Seasonal | Siena
09:00 | Florence | Art historian day | 1 h | Car, guide | Tuscan estate | Breakfast | After-hours visit on request | Never promise private access | Shopping guide
10:00 | Rome or Florence | Departure | 30 min to 3 h | Private car | None | Breakfast | Extend to Rome | Confirm pick-up time | Amalfi extension`),
  s('sample-cultural-central-europe', 'Cultural programme: Vienna, Salzburg, Munich', 'Music, palaces and history.', `
Vienna airport | Vienna | Arrival, Ringstrasse | 30 to 45 min | Coach | Vienna | Dinner | Coffee house | Early check-in | Add Budapest first
09:00 | Vienna | Schönbrunn and concert | Local | Coach, guide | Vienna | Breakfast | Opera | Tickets on allocation | Spanish Riding School
09:30 | Vienna | Belvedere, St Stephen's | Local | Walking | Vienna | Breakfast | Heuriger evening | Museum days | Wachau day
08:00 | Salzburg | Via Melk | 4 to 5 h | Coach | Salzburg | Breakfast, dinner | Hallstatt | One detour only | Rail direct
09:00 | Salzburg | Old town, fortress | On foot | Funicular | Salzburg | Breakfast | Mozart concert | Coach terminal rules | Lake district
08:30 | Munich | Drive, city walk | About 2 h | Coach | Munich | Breakfast | Dachau memorial | Carry passports | Neuschwanstein
Hotel | Munich | Departure | 45 to 60 min | Transfer | None | Breakfast | None | Check event dates | Extend to Berlin`),
  s('sample-family-netherlands-france', 'Family programme: Netherlands and Paris', 'Short journeys and child-friendly pacing.', `
Schiphol | Amsterdam | Arrival, canal cruise | 30 min | Minivan | Amsterdam | None | Science museum | Child seats on request | Stay near a park
09:30 | Zaanse Schans | Windmills | 30 min | Coach | Amsterdam | Breakfast | Cheese tasting | Watch cycle lanes | Keukenhof in spring
09:00 | Amsterdam | Museum morning, free afternoon | Local | Tram | Amsterdam | Breakfast | Zoo | Stairs in canal houses | Efteling instead
08:30 | Paris | High-speed rail | About 3.5 h | Rail | Paris | Breakfast | Evening cruise | Seats together | Via Brussels
09:00 | Disneyland Paris | Theme park day | 45 min | Transfer or rail | Paris | Breakfast | Park hotel night | Height limits on rides | Second park day
10:00 | Paris | Tower and gardens | Local | Coach | Paris | Breakfast | Puppet show | Timed tickets | Aquarium
Hotel | Paris | Departure | 45 to 90 min | Transfer | None | Breakfast | None | Children need own documents | Add London by Eurostar`),
  s('sample-group-pilgrimage-pace', 'Group programme: Portugal at a gentle pace', 'For senior or faith-based groups of 20 to 35.', `
Lisbon airport | Lisbon | Arrival, early dinner | 30 min | Coach | Lisbon | Dinner | None | Border queues | Arrive in Porto
09:30 | Lisbon | Belém and viewpoints | Local | Coach, guide | Lisbon | Breakfast, dinner | Fado | Flat routes | Sintra with small vehicles
09:00 | Fátima | Sanctuary | 1.5 h | Coach | Fátima | Breakfast, dinner | Candle procession | Confirm Mass times | Day trip only
09:00 | Coimbra | University, continue north | 2 h total | Coach | Porto | Breakfast, dinner | Aveiro | Steps at university | Obidos instead
10:00 | Porto | Ribeira and wine lodge | Local | Coach | Porto | Breakfast, dinner | River cruise | Steep streets | Braga
09:00 | Douro | Vineyard and boat | 1.5 h each way | Coach, boat | Porto | Breakfast, lunch | None | Seasonal sailing | Guimarães
Hotel | Porto | Departure | 30 min | Coach | None | Breakfast | None | Confirm wheelchair needs | Add Santiago de Compostela`),
  s('sample-mice-barcelona', 'MICE programme: Barcelona incentive and meeting', 'Three days for about 80 delegates.', `
Airport waves | Barcelona | Arrivals, welcome reception | 30 to 45 min | Coaches | Barcelona | Reception | Tapas walk | Arrival waves and hospitality desk | Arrive by rail from Madrid
09:00 | Barcelona | Plenary and breakouts, gala dinner | Walk or short coach | Coach | Barcelona | Breakfast, lunch, gala | None | Run sheet; indoor backup | Half-day meeting
09:30 | Barcelona | Sagrada Família or sailing activity | Local | Coach | Barcelona | Breakfast, lunch | Football stadium | Timed, named entry | Winery in Penedès
Hotel | Barcelona | Departures | 30 to 45 min | Coaches | None | Breakfast | Extension night | Late check-out block | Add Montserrat`),
  s('sample-7-day-nordic', '7-day Nordic capitals and fjords', 'Summer programme with rail and boat.', `
Copenhagen airport | Copenhagen | Arrival, Nyhavn | 15 to 20 min | Metro or transfer | Copenhagen | None | Tivoli | Seasonal opening | Start in Stockholm
09:30 | Copenhagen | Castles of North Zealand | 1 h each way | Coach | Copenhagen | Breakfast | Malmö | Passport for Sweden | Roskilde
Morning flight or overnight ferry | Oslo | Vigeland, harbour | Flight about 1 h 10 | Air or ferry | Oslo | Breakfast | Museum | Ferry cabins | Skip Oslo
08:00 | Flåm area | Bergen Line and Flåm Railway | 5 to 6 h | Rail | Fjord village | Breakfast, dinner | None | Send bags ahead | Coach route
09:00 | Bergen | Fjord cruise, transfer | 4 to 5 h | Boat, coach | Bergen | Breakfast | Waterfalls | Timetable season | Stay a second fjord night
09:30 | Bergen | Bryggen, Fløibanen | Local | Walking | Bergen | Breakfast | Food tour | Rain gear | Fly to Tromsø
Hotel | Bergen | Departure | 30 to 45 min | Transfer | None | Breakfast | None | Separate currencies | Add Stockholm`),
];
