// Practical notes for city pages. General planning guidance: confirm access, opening and availability per departure.
// slug | suggested stay | where to base clients | book ahead | operator note
export const CITY_NOTES = Object.fromEntries(`
london | 3 to 4 nights | South Kensington and Bloomsbury for sightseeing; Victoria or Paddington for rail links; outer hotels save money but cost daily travel time | Theatre blocks, Tower of London slots, stadium tours | Name the pick-up point exactly; many central streets do not allow a coach to wait
edinburgh | 2 to 3 nights | New Town or Haymarket; Old Town for FIT who can manage steps | Castle entry, August accommodation, whisky experiences | A visitor levy applies to stays; August festivals change traffic and rates
cotswolds | 1 to 2 nights | Cheltenham or a larger market town for groups; village inns for FIT | Small-hotel rooms, village restaurant sittings | Use a mid-size vehicle; several villages cannot take a full coach
paris | 3 to 4 nights | Opéra, Saint-Germain or near the Eiffel Tower for FIT; périphérique hotels for value groups | Eiffel Tower, Louvre, Seine dinner cruise | Check weekly closing days before ordering the programme
nice | 3 nights | Promenade and Old Town edge | Monaco event dates, boat trips | Coastal traffic is heavy in summer; rail is often quicker than road
provence | 2 to 4 nights | Avignon or Aix as a touring base | Lavender-season rooms, Palais des Papes groups | Hill villages require walking from car parks
zurich | 1 to 2 nights | Near the main station for rail itineraries | Congress-week hotels | A good arrival or departure city; airport is minutes away by train
lucerne | 2 to 3 nights | Old town or lakefront; suburbs for coach groups | Mountain slots, lake cruise, group lunch | Coach stopping in the centre is controlled and charged
interlaken | 2 to 3 nights | Between the two stations, or nearby villages for quiet | Jungfraujoch seats, May and June rooms | Keep one flexible day for weather
zermatt | 2 nights | Near the station; check electric transfer to the hotel | Gornergrat, ski-season rooms, Glacier Express seats | No private cars or coaches: change at Täsch
geneva | 1 to 2 nights | Lakefront or station area; Montreux as a scenic alternative | Congress and watch-fair dates | Hotels may supply local transport cards; ask when booking
rome | 3 nights | Centro Storico for FIT; Termini area or outer ring for groups | Vatican, Colosseum with traveller names, restaurant groups | Coach access is restricted; plan walking and porterage
florence | 2 nights | Near Santa Maria Novella for rail; hills for luxury | Uffizi and Accademia | Compact centre best on foot; large coaches unload at checkpoints
venice | 2 nights | Historic centre for atmosphere; Mestre for value | Access-fee registration for day visits, water transfers | Budget porterage and allow for bridges
milan | 1 to 2 nights | Centre or near Centrale station | Last Supper, trade-fair dates | Rates move sharply with fairs and fashion weeks
amalfi | 3 to 4 nights | Sorrento for groups and rail; Positano or Amalfi for FIT luxury | Boats, summer rooms, Capri day | Narrow coast road: small vehicles and sea alternatives
munich | 3 nights | Around the old town; avoid the station fringe for seniors | Neuschwanstein tickets, Oktoberfest dates | Fair and festival weeks need minimum-stay quotes
berlin | 3 nights | Mitte or City West | Reichstag registration, museum slots | Large distances between sights: plan a coach or transit day pass
frankfurt | 1 night | Station or fair grounds by purpose | Trade-fair weeks | Efficient gateway for Rhine programmes
vienna | 3 nights | Inside or just outside the Ringstrasse | Concerts, Schönbrunn timed entry | Excellent public transport reduces coach days
salzburg | 2 nights | Old town edge for FIT; station or outskirts for groups | Festival tickets, coach terminal slots | Check coach rules for Festival and Advent periods
amsterdam | 2 to 3 nights | Museum quarter or canal belt for FIT; outer districts for groups | Van Gogh, canal boat, Anne Frank House | Heavy coaches need exemption inside the inner ring
brussels | 1 to 2 nights | Near Grand-Place or the European quarter by purpose | Institutional visits, weekday meeting rooms | Fast trains make car-free onward travel easy
bruges | 1 to 2 nights | Inside the old town if clients can walk; near the station for groups | Small-hotel rooms at weekends | Coaches drop at Bargeplein, about 20 minutes from the Markt
barcelona | 3 nights | Eixample for FIT; business districts for groups | Sagrada Família, Park Güell, football | Show the accommodation tax separately
madrid | 2 to 3 nights | Sol, Salamanca or near the Prado | Royal Palace and Prado groups, stadium tour | Ideal base for Toledo and Segovia
seville | 2 to 3 nights | Santa Cruz edge or Arenal | Alcázar slots, flamenco, April rooms | Heat dictates the timetable from June to September
lisbon | 3 nights | Baixa and Avenida for FIT; newer districts for coach groups | Jerónimos, fado dinners, Sintra | Hills and cobbles: test hotel access
porto | 2 nights | Upper town for flat walking; Ribeira for atmosphere | Wine lodge tours, Douro cruise | Steep streets between river and centre
bergen | 2 nights | Near Bryggen or the station | Fjord boats, summer rooms | Carry rain cover all year
oslo | 2 nights | Central station to Aker Brygge | Museum openings, rail to Flåm | Compact and walkable
stockholm | 3 nights | Norrmalm or Södermalm; Gamla Stan for FIT | Vasa groups, City Hall tour, Nobel week rooms | Boats are part of sightseeing and seasonal
copenhagen | 3 nights | Inner city or Vesterbro; airport area for short stays | Tivoli season, castle entry | Brief groups on cycle lanes
helsinki | 1 to 2 nights | City centre near the station | Suomenlinna guide, Tallinn ferry | Good gateway before flying north
lapland | 3 to 4 nights | Rovaniemi for access; resorts for snow reliability and quiet | December rooms, husky and snowmobile slots | Transfers follow flights; build a weather buffer
reykjavik | 2 to 3 nights | Downtown, checking the nearest coach stop | Lagoon slots, whale watching | Some central streets use numbered coach pick-up points
`.trim().split('\n').map((l) => { const [slug, stay, base, book, note] = l.split(' | '); return [slug, { stay, base, book, note }]; }));
