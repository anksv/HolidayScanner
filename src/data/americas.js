// More of the Americas and the Caribbean, in the compact form that `place()` expands into the
// same shape as the entries in destinations.js. Same conventions as world.js:
// EUR, comfort-level prices, interests 0–3.
//
//   i:  [museums, nightlife, monuments, famous, hiddenGems, food, shopping, relaxing, adventure]
//   c:  [hotel per room-night, food per adult-day, local transport per adult-day]
//   ex: [name, price per adult, kind, hours, months-available?]

import { place, JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC, ALL } from './place.js';

export const AMERICAS = [
  // ---------------- USA ----------------
  place({
    id: 'yellowstone', city: 'Yellowstone & Grand Teton', country: 'United States', ap: 'JAC', at: [44.43, -110.59], r: 'northAmerica',
    l: ['mountains', 'lake'], i: [1, 0, 1, 3, 2, 1, 0, 1, 3], best: [JUN, JUL, AUG, SEP], ok: [MAY, OCT], c: [260, 55, 45],
    ex: [['Old Faithful & Grand Prismatic guided day', 150, 'sightseeing', 10, [MAY, JUN, JUL, AUG, SEP, OCT]], ['Lamar Valley wildlife safari', 140, 'adventure', 8], ['Snake River float in Grand Teton', 90, 'relaxing', 3, [JUN, JUL, AUG]], ['Jenny Lake boat & Inspiration Point hike', 25, 'adventure', 4, [JUN, JUL, AUG, SEP]]],
    tip: 'Buy the America the Beautiful pass (about 75 EUR): it covers both parks and any others on the trip.', s: 'Geysers, bison herds and the jagged Teton skyline.',
  }),
  place({
    id: 'zionbryce', city: 'Zion & Bryce Canyon', country: 'United States', ap: 'SGU', at: [37.3, -113.03], r: 'northAmerica',
    l: ['mountains', 'desert'], i: [0, 0, 0, 3, 2, 1, 0, 1, 3], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV], c: [200, 50, 40],
    ex: [['Angels Landing hike (permit lottery)', 10, 'adventure', 5], ['The Narrows river hike with gear rental', 60, 'adventure', 7, [JUN, JUL, AUG, SEP, OCT]], ['Bryce sunrise & hoodoo rim walk', 0, 'sightseeing', 4], ['Canyon horseback ride', 90, 'adventure', 3]],
    tip: 'The America the Beautiful pass pays for itself after Zion, Bryce and one more park.', s: 'Red-rock canyons in Zion and the orange hoodoo amphitheatres of Bryce.',
  }),
  place({
    id: 'moab', city: 'Moab (Arches & Canyonlands)', country: 'United States', ap: 'CNY', at: [38.57, -109.55], r: 'northAmerica',
    l: ['desert', 'mountains'], i: [0, 1, 0, 2, 3, 1, 0, 1, 3], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV], c: [190, 45, 40],
    ex: [['Delicate Arch hike', 0, 'adventure', 3], ['Canyonlands Island in the Sky drive', 0, 'sightseeing', 6], ['Colorado River rafting', 90, 'adventure', 5, [APR, MAY, JUN, JUL, AUG, SEP]], ['Off-road jeep tour', 120, 'adventure', 4]],
    tip: 'Arches needs a timed-entry reservation from April to October; book the day the window opens.', s: 'Thousands of stone arches and vast canyon overlooks.',
  }),
  place({
    id: 'glacier', city: 'Glacier National Park', country: 'United States', ap: 'FCA', at: [48.7, -113.72], r: 'northAmerica',
    l: ['mountains', 'lake'], i: [0, 0, 0, 2, 3, 1, 0, 2, 3], best: [JUL, AUG, SEP], ok: [JUN], c: [230, 50, 45],
    ex: [['Going-to-the-Sun Road red bus tour', 90, 'sightseeing', 8, [JUL, AUG, SEP]], ['Highline Trail hike', 0, 'adventure', 7, [JUL, AUG, SEP]], ['Lake McDonald kayak', 40, 'relaxing', 3], ['Many Glacier boat & Grinnell Glacier hike', 40, 'adventure', 7, [JUL, AUG, SEP]]],
    tip: 'Going-to-the-Sun Road usually opens fully only in early July; check vehicle reservations.', s: 'Alpine lakes, glaciers and one of America’s great mountain roads.',
  }),
  place({
    id: 'alaska', city: 'Alaska (Kenai Fjords & Denali)', country: 'United States', ap: 'ANC', at: [60.1, -149.44], r: 'northAmerica',
    l: ['mountains', 'lake'], i: [1, 0, 0, 2, 3, 2, 0, 1, 3], best: [JUN, JUL, AUG], ok: [MAY, SEP], c: [250, 60, 60],
    ex: [['Kenai Fjords glacier & wildlife cruise', 200, 'sightseeing', 8, [MAY, JUN, JUL, AUG, SEP]], ['Denali park bus tour', 150, 'sightseeing', 9, [JUN, JUL, AUG, SEP]], ['Glacier flightseeing with landing', 400, 'adventure', 2], ['Matanuska Glacier walk', 120, 'adventure', 5]],
    tip: 'The Alaska Railroad from Anchorage to Seward or Denali saves a long drive and a rental car day.', s: 'Tidewater glaciers, whales and grizzlies under North America’s highest peak.',
  }),
  place({
    id: 'neworleans', city: 'New Orleans', country: 'United States', ap: 'MSY', at: [29.95, -90.07], r: 'northAmerica',
    l: ['city'], i: [2, 3, 2, 3, 2, 3, 2, 1, 1], best: [FEB, MAR, APR, NOV], ok: [JAN, MAY, OCT, DEC], c: [170, 45, 10],
    fest: [['Mardi Gras', [FEB, MAR], 'Parades for two weeks before Ash Wednesday; hotels triple.'], ['French Quarter Festival', [APR], 'Free music on stages across the Quarter.'], ['Jazz Fest', [APR, MAY], 'New Orleans Jazz & Heritage Festival over two weekends.']],
    ex: [['Bayou swamp boat tour', 50, 'adventure', 4], ['Live jazz on Frenchmen Street', 20, 'culture', 3], ['Creole cooking class', 70, 'culture', 3], ['Whitney Plantation tour', 30, 'culture', 4]],
    tip: 'Ride the St. Charles streetcar on a day pass (about 3 EUR) instead of taxis.', s: 'Jazz, Creole cooking and the wrought-iron balconies of the French Quarter.',
  }),
  place({
    id: 'miami', city: 'Miami & the Florida Keys', country: 'United States', ap: 'MIA', at: [25.76, -80.19], r: 'northAmerica',
    l: ['beach', 'city'], i: [2, 3, 1, 3, 1, 2, 3, 3, 2], best: [DEC, JAN, FEB, MAR, APR], ok: [MAY, NOV], c: [230, 50, 20],
    fest: [['Art Basel Miami Beach', [DEC], 'Major art fair with satellite shows and parties all over town.']],
    ex: [['Overseas Highway drive to Key West', 60, 'sightseeing', 12], ['Everglades airboat ride', 45, 'adventure', 3], ['Wynwood Walls street-art tour', 35, 'culture', 2], ['Snorkelling at John Pennekamp reef', 50, 'adventure', 4]],
    tip: 'Stay a night in the Middle Keys (Marathon) rather than Key West, where rooms cost double.', s: 'Art Deco beaches, Cuban food and a highway hopping across tropical keys.',
  }),
  place({
    id: 'newengland', city: 'Boston & New England', country: 'United States', ap: 'BOS', at: [42.36, -71.06], r: 'northAmerica',
    l: ['city', 'countryside', 'beach'], i: [3, 2, 3, 2, 2, 3, 2, 2, 1], best: [JUN, SEP, OCT], ok: [MAY, JUL, AUG], c: [240, 55, 20],
    ex: [['Freedom Trail walk', 0, 'culture', 3], ['White Mountains foliage drive', 80, 'sightseeing', 10, [SEP, OCT]], ['Cape Cod & Provincetown day', 90, 'relaxing', 10, [MAY, JUN, JUL, AUG, SEP, OCT]], ['Whale watching from Boston', 70, 'sightseeing', 4, [APR, MAY, JUN, JUL, AUG, SEP, OCT]]],
    tip: 'Peak-foliage weekends in early October sell out: book inns in Vermont and New Hampshire by summer.', s: 'Revolutionary history, lobster shacks and blazing autumn forests.',
  }),
  place({
    id: 'kauai', city: 'Kauai (Hawaii)', country: 'United States', ap: 'LIH', at: [22.07, -159.5], r: 'oceania', island: true,
    l: ['beach', 'island', 'mountains'], i: [0, 0, 0, 2, 3, 1, 0, 3, 3], best: [MAY, JUN, SEP, OCT], ok: ALL.filter((m) => ![MAY, JUN, SEP, OCT].includes(m)), c: [300, 60, 40],
    ex: [['Nā Pali Coast catamaran cruise', 170, 'sightseeing', 5], ['Waimea Canyon drive & hike', 0, 'adventure', 6], ['Helicopter tour', 300, 'adventure', 1], ['Kalalau Trail to Hanakāpīʻai beach', 30, 'adventure', 5]],
    tip: 'Hāʻena State Park (Kalalau trailhead) needs an advance entry and parking reservation.', s: 'The Garden Isle: Nā Pali cliffs, Waimea Canyon and quiet beaches.',
  }),

  // ---------------- Canada ----------------
  place({
    id: 'quebec', city: 'Québec City & Montréal', country: 'Canada', ap: 'YQB', at: [46.81, -71.21], r: 'northAmerica',
    l: ['city', 'countryside'], i: [2, 3, 3, 2, 2, 3, 2, 2, 1], best: [JUN, JUL, AUG, SEP, OCT], ok: [FEB, MAY, DEC], c: [170, 45, 10],
    fest: [['Québec Winter Carnival', [FEB], 'Ice palace, night parades and canoe racing on the frozen river.'], ['Montreal International Jazz Festival', [JUN, JUL], 'Huge free outdoor concerts downtown.'], ['Festival d’été de Québec', [JUL], 'Eleven days of open-air concerts on the Plains of Abraham.']],
    ex: [['Montmorency Falls & Île d’Orléans', 70, 'sightseeing', 5], ['Old Montréal & Notre-Dame Basilica', 30, 'culture', 3], ['Hôtel de Glace visit', 30, 'sightseeing', 2, [JAN, FEB, MAR]], ['Whale watching in Tadoussac', 110, 'sightseeing', 12, [JUN, JUL, AUG, SEP, OCT]]],
    tip: 'The train between Montréal and Québec City takes about 3.5 hours and beats flying.', s: 'French-speaking old towns, bistros and festivals in every season.',
  }),
  place({
    id: 'jasper', city: 'Jasper National Park', country: 'Canada', ap: 'YEG', at: [52.87, -118.08], r: 'northAmerica',
    l: ['mountains', 'lake'], i: [0, 0, 0, 2, 3, 1, 0, 2, 3], best: [JUN, JUL, AUG, SEP], ok: [OCT, JAN, FEB, MAR], c: [200, 50, 40],
    fest: [['Jasper Dark Sky Festival', [OCT], 'Stargazing events in one of the world’s largest dark-sky preserves.']],
    ex: [['Maligne Lake & Spirit Island cruise', 75, 'sightseeing', 3, [JUN, JUL, AUG, SEP]], ['Columbia Icefield Ice Explorer', 90, 'adventure', 4, [MAY, JUN, JUL, AUG, SEP, OCT]], ['Jasper SkyTram', 60, 'sightseeing', 2, [APR, MAY, JUN, JUL, AUG, SEP, OCT]], ['Marmot Basin ski day', 100, 'adventure', 7, [DEC, JAN, FEB, MAR]]],
    tip: 'A Parks Canada Discovery Pass covers Jasper and Banff if you drive the Icefields Parkway.', s: 'Wilder, quieter Rockies with glacier lakes, elk and dark skies.',
  }),
  place({
    id: 'capebreton', city: 'Nova Scotia & Cape Breton', country: 'Canada', ap: 'YHZ', at: [46.75, -60.65], r: 'northAmerica',
    l: ['beach', 'countryside', 'mountains'], i: [1, 1, 1, 1, 3, 2, 0, 2, 2], best: [JUL, AUG, SEP], ok: [JUN, OCT], c: [170, 45, 40],
    fest: [['Celtic Colours International Festival', [OCT], 'Celtic music across Cape Breton during the autumn colours.']],
    ex: [['Cabot Trail drive', 0, 'sightseeing', 9], ['Skyline Trail hike', 0, 'adventure', 3], ['Whale watching from Pleasant Bay', 60, 'sightseeing', 3, [JUN, JUL, AUG, SEP, OCT]], ['Peggy’s Cove & Lunenburg day', 80, 'sightseeing', 9]],
    tip: 'Drive the Cabot Trail clockwise to keep the ocean on the outside lane for the views.', s: 'Coastal highlands, lobster villages and fiddle music on Atlantic Canada’s edge.',
  }),

  // ---------------- Mexico & Central America ----------------
  place({
    id: 'oaxaca', city: 'Oaxaca', country: 'Mexico', ap: 'OAX', at: [17.06, -96.73], r: 'northAmerica',
    l: ['city', 'mountains'], i: [2, 2, 3, 2, 3, 3, 3, 1, 2], best: [OCT, NOV, DEC, JAN, FEB, MAR], ok: [APR, JUL], c: [80, 20, 8],
    fest: [['Guelaguetza', [JUL], 'Regional dance festival on the last two Mondays of July.'], ['Día de los Muertos', [OCT, NOV], 'Candlelit cemeteries and comparsas (around 31 Oct–2 Nov).'], ['Noche de Rábanos', [DEC], 'Radish-carving contest in the zócalo on 23 December.']],
    ex: [['Monte Albán ruins', 30, 'sightseeing', 4], ['Hierve el Agua & Mitla', 40, 'sightseeing', 9], ['Mezcal distillery tour', 50, 'culture', 6], ['Oaxacan cooking class', 70, 'culture', 5]],
    s: 'Mezcal, mole and Zapotec ruins in Mexico’s most vibrant food city.',
  }),
  place({
    id: 'loscabos', city: 'Los Cabos (Baja California Sur)', country: 'Mexico', ap: 'SJD', at: [22.89, -109.92], r: 'northAmerica',
    l: ['beach', 'desert'], i: [0, 3, 0, 2, 1, 2, 2, 3, 2], best: [DEC, JAN, FEB, MAR, APR], ok: [MAY, NOV], c: [220, 45, 20],
    ex: [['El Arco & Lover’s Beach boat', 25, 'sightseeing', 2], ['Humpback whale watching', 80, 'sightseeing', 3, [JAN, FEB, MAR]], ['Todos Santos day trip', 70, 'culture', 8], ['Cabo Pulmo snorkelling', 120, 'adventure', 10]],
    tip: 'Stay in San José del Cabo rather than Cabo San Lucas for calmer, cheaper hotels.', s: 'Desert cliffs meet the Sea of Cortez, with whales in winter.',
  }),
  place({
    id: 'belize', city: 'Belize (Barrier Reef & Cayes)', country: 'Belize', ap: 'BZE', at: [17.74, -88.02], r: 'northAmerica', island: true,
    l: ['beach', 'island'], i: [0, 1, 2, 2, 3, 1, 0, 3, 3], best: [FEB, MAR, APR], ok: [JAN, MAY, DEC], c: [140, 35, 15],
    ex: [['Hol Chan & Shark Ray Alley snorkel', 60, 'adventure', 4], ['Great Blue Hole flight or dive', 250, 'adventure', 10], ['ATM cave & Xunantunich ruins', 110, 'adventure', 10], ['Caye Caulker sailing day', 80, 'relaxing', 7]],
    tip: 'Caye Caulker is much cheaper than Ambergris Caye and has the same reef on its doorstep.', s: 'The world’s second-largest barrier reef, laid-back cayes and Mayan caves.',
  }),
  place({
    id: 'guatemala', city: 'Antigua & Lake Atitlán', country: 'Guatemala', ap: 'GUA', at: [14.56, -90.73], r: 'northAmerica',
    l: ['mountains', 'lake', 'city'], i: [1, 2, 2, 2, 3, 2, 2, 2, 3], best: [NOV, DEC, JAN, FEB, MAR, APR], ok: [MAY, OCT], c: [70, 18, 10],
    fest: [['Semana Santa in Antigua', [MAR, APR], 'Holy Week processions over carpets of flowers and sawdust.']],
    ex: [['Acatenango volcano overnight hike', 90, 'adventure', 24], ['Lake Atitlán village boat tour', 35, 'sightseeing', 7], ['Tikal by flight from Guatemala City', 300, 'sightseeing', 14], ['Coffee farm tour', 25, 'culture', 3]],
    tip: 'Shuttles between Antigua and Atitlán cost about 15 EUR; book rooms early for Holy Week.', s: 'Colonial Antigua, volcano hikes and the villages around Lake Atitlán.',
  }),
  place({
    id: 'panama', city: 'Panama City & San Blas', country: 'Panama', ap: 'PTY', at: [8.98, -79.52], r: 'northAmerica',
    l: ['beach', 'island', 'city'], i: [1, 2, 2, 2, 3, 2, 2, 3, 2], best: [JAN, FEB, MAR, APR], ok: [DEC, MAY], c: [100, 25, 10],
    ex: [['San Blas islands 2-day trip', 200, 'relaxing', 48], ['Panama Canal at Miraflores Locks', 20, 'sightseeing', 3], ['Casco Viejo walk', 0, 'culture', 3], ['Bocas del Toro by air, 2 days', 300, 'adventure', 48]],
    tip: 'San Blas is run by the Guna people: bring cash for their island fees and lodging.', s: 'Canal-side skyline, Casco Viejo and the palm islets of Guna Yala.',
  }),

  // ---------------- Caribbean ----------------
  place({
    id: 'puertorico', city: 'San Juan & Puerto Rico', country: 'Puerto Rico (US)', ap: 'SJU', at: [18.47, -66.11], r: 'northAmerica', island: true,
    l: ['beach', 'island', 'city'], i: [2, 3, 2, 2, 2, 2, 2, 3, 2], best: [DEC, JAN, FEB, MAR, APR], ok: [MAY, JUN, JUL, NOV], c: [180, 40, 20],
    fest: [['Fiestas de la Calle San Sebastián', [JAN], 'Four days of music and parades in Old San Juan.']],
    ex: [['El Yunque rainforest', 60, 'adventure', 6], ['Bioluminescent bay kayak', 60, 'adventure', 2], ['Culebra & Flamenco Beach day', 70, 'relaxing', 10], ['Old San Juan forts', 10, 'culture', 3]],
    tip: 'Use the cheap public ferry from Ceiba to Culebra instead of a catamaran tour.', s: 'Pastel colonial streets, rainforest and glowing bioluminescent bays.',
  }),
  place({
    id: 'stlucia', city: 'St Lucia', country: 'Saint Lucia', ap: 'UVF', at: [13.86, -61.06], r: 'northAmerica', island: true,
    l: ['beach', 'island', 'mountains'], i: [0, 1, 1, 2, 2, 2, 0, 3, 2], best: [JAN, FEB, MAR, APR], ok: [DEC, MAY, JUN], c: [280, 55, 25],
    ex: [['Gros Piton hike', 60, 'adventure', 5], ['Sulphur Springs mud bath', 15, 'relaxing', 2], ['Catamaran to Soufrière', 120, 'sightseeing', 8], ['Rainforest zip-line', 80, 'adventure', 3]],
    tip: 'Fly into Hewanorra (UVF) for the south: it is close to Soufrière and the Pitons.', s: 'Twin volcanic Pitons rising over rainforest and quiet coves.',
  }),
  place({
    id: 'exuma', city: 'Exuma Cays', country: 'Bahamas', ap: 'GGT', at: [23.52, -75.83], r: 'northAmerica', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 2, 3, 1, 0, 3, 2], best: [DEC, JAN, FEB, MAR, APR], ok: [MAY, JUN, NOV], c: [320, 60, 30],
    ex: [['Swimming pigs & Thunderball Grotto boat', 220, 'sightseeing', 8], ['Sandbar picnic & snorkel', 150, 'relaxing', 5], ['Exuma Cays Land & Sea Park snorkel', 180, 'adventure', 7]],
    tip: 'Share a full-day private boat with other guests: it costs less per head than the big tours.', s: 'Hundreds of cays in impossibly turquoise shallows.',
  }),
  place({
    id: 'curacao', city: 'Curaçao', country: 'Curaçao', ap: 'CUR', at: [12.11, -68.93], r: 'northAmerica', island: true,
    l: ['beach', 'island', 'city'], i: [1, 2, 2, 1, 3, 2, 1, 3, 2], best: [FEB, MAR, APR, MAY, JUN], ok: [JAN, JUL, AUG, SEP], c: [160, 40, 20],
    fest: [['Curaçao Carnival', [FEB, MAR], 'Grand parades in the weeks before Lent.']],
    ex: [['Klein Curaçao boat day', 90, 'relaxing', 8], ['Christoffel park & Shete Boka', 40, 'adventure', 6], ['Willemstad Punda walk', 0, 'culture', 2], ['Turtle snorkelling at Playa Grandi', 30, 'adventure', 3]],
    tip: 'Curaçao lies below the hurricane belt, so late summer is a safe, cheaper Caribbean option.', s: 'Pastel Dutch harbour town, coral coves and calm reef diving.',
  }),

  // ---------------- South America ----------------
  place({
    id: 'uyuni', city: 'Salar de Uyuni', country: 'Bolivia', ap: 'UYU', at: [-20.46, -66.83], r: 'southAmerica',
    l: ['desert', 'mountains', 'lake'], i: [0, 0, 1, 2, 3, 0, 0, 1, 3], best: [APR, MAY, SEP, OCT], ok: [JAN, FEB, MAR, JUN, JUL, AUG, NOV], c: [60, 15, 15],
    ex: [['3-day salt flat & lagoons jeep tour', 200, 'adventure', 72], ['Sunset & stargazing on the salt flat', 35, 'sightseeing', 5], ['Train cemetery & Isla Incahuasi day', 50, 'sightseeing', 9]],
    tip: 'For the mirror effect go January to March after rain; June to August nights fall to -20 °C.', s: 'The world’s largest salt flat, flamingo lagoons and surreal mirror skies.',
  }),
  place({
    id: 'atacama', city: 'San Pedro de Atacama', country: 'Chile', ap: 'CJC', at: [-22.91, -68.2], r: 'southAmerica',
    l: ['desert', 'mountains'], i: [0, 1, 0, 2, 3, 1, 0, 2, 3], best: [MAR, APR, MAY, SEP, OCT, NOV], ok: [JUN, JUL, AUG, DEC, JAN], c: [130, 35, 25],
    ex: [['El Tatio geysers at sunrise', 50, 'sightseeing', 7], ['Valle de la Luna sunset', 25, 'sightseeing', 4], ['Laguna Cejar floating & salt lagoons', 40, 'relaxing', 5], ['Astronomy tour', 45, 'sightseeing', 3]],
    tip: 'Plan stargazing around the new moon; February can bring the Altiplanic summer rains.', s: 'Geysers, salt lagoons and the clearest night skies on Earth.',
  }),
  place({
    id: 'valparaiso', city: 'Santiago & Valparaíso', country: 'Chile', ap: 'SCL', at: [-33.45, -70.67], r: 'southAmerica',
    l: ['city', 'beach', 'mountains'], i: [2, 2, 2, 2, 2, 3, 2, 1, 2], best: [MAR, APR, OCT, NOV], ok: [JAN, FEB, MAY, SEP, DEC], c: [100, 30, 8],
    fest: [['Año Nuevo en el Mar', [DEC], 'New Year fireworks over Valparaíso bay, one of South America’s largest.']],
    ex: [['Valparaíso & Viña del Mar day', 60, 'culture', 10], ['Casablanca valley winery tour', 80, 'culture', 8], ['Cajón del Maipo hike', 50, 'adventure', 9], ['Valle Nevado ski day', 120, 'adventure', 8, [JUN, JUL, AUG, SEP]]],
    s: 'Andean capital and the colourful hillside port of Valparaíso.',
  }),
  place({
    id: 'mendoza', city: 'Mendoza', country: 'Argentina', ap: 'MDZ', at: [-32.89, -68.84], r: 'southAmerica',
    l: ['countryside', 'mountains'], i: [1, 1, 1, 2, 2, 3, 1, 3, 2], best: [MAR, APR, OCT, NOV], ok: [FEB, MAY, SEP, DEC], c: [80, 25, 10],
    fest: [['Fiesta Nacional de la Vendimia', [MAR], 'The grape-harvest festival in early March.']],
    ex: [['Uco Valley winery tour with lunch', 120, 'culture', 9], ['Bike & wine in Maipú', 40, 'relaxing', 6], ['Aconcagua viewpoint day', 70, 'sightseeing', 11], ['Potrerillos river rafting', 45, 'adventure', 3, [NOV, DEC, JAN, FEB, MAR]]],
    tip: 'Many wineries need advance booking; a long winery lunch is the best-value meal.', s: 'Malbec vineyards beneath the snowy Andes.',
  }),
  place({
    id: 'bariloche', city: 'Bariloche', country: 'Argentina', ap: 'BRC', at: [-41.13, -71.31], r: 'southAmerica',
    l: ['mountains', 'lake'], i: [0, 1, 0, 2, 2, 2, 1, 2, 3], best: [DEC, JAN, FEB, MAR, JUL, AUG], ok: [NOV, APR, SEP], c: [100, 30, 15],
    ex: [['Circuito Chico & Cerro Campanario', 30, 'sightseeing', 5], ['Cerro Catedral ski day', 90, 'adventure', 7, [JUL, AUG, SEP]], ['Isla Victoria & Arrayanes forest boat', 60, 'relaxing', 6], ['Seven Lakes Road drive', 80, 'sightseeing', 10]],
    tip: 'July is Argentine winter school holiday: ski prices peak, so aim for late August.', s: 'Patagonian lake district with alpine chalets, chocolate and skiing.',
  }),
  place({
    id: 'amazon', city: 'Manaus & the Amazon', country: 'Brazil', ap: 'MAO', at: [-3.12, -60.02], r: 'southAmerica',
    l: ['countryside', 'lake'], i: [1, 1, 1, 2, 3, 1, 0, 1, 3], best: [JUN, JUL, AUG, SEP], ok: [MAY, OCT, NOV], c: [80, 25, 20],
    fest: [['Parintins Folklore Festival', [JUN], 'Boi-bumbá spectacle on an Amazon island, a short flight from Manaus.']],
    ex: [['Meeting of the Waters boat', 50, 'sightseeing', 5], ['Jungle lodge, 3 nights', 450, 'adventure', 72], ['Teatro Amazonas tour', 10, 'culture', 1], ['Night caiman spotting by canoe', 40, 'adventure', 3]],
    tip: 'High water (May–July) lets canoes enter flooded forest; low water (Sep–Nov) exposes beaches and trails.', s: 'Rainforest lodges, pink river dolphins and an opera house in the jungle.',
  }),
  place({
    id: 'salvador', city: 'Salvador da Bahia', country: 'Brazil', ap: 'SSA', at: [-12.97, -38.5], r: 'southAmerica',
    l: ['city', 'beach'], i: [2, 3, 3, 2, 2, 3, 1, 2, 1], best: [SEP, OCT, NOV, DEC, JAN, FEB], ok: [MAR, AUG], c: [80, 22, 8],
    fest: [['Salvador Carnival', [FEB, MAR], 'Street carnival behind trios elétricos, rivalling Rio’s.'], ['Festa de Iemanjá', [FEB], 'Offerings to the sea goddess in Rio Vermelho on 2 February.']],
    ex: [['Pelourinho historic centre walk', 20, 'culture', 3], ['Capoeira class', 20, 'culture', 2], ['Morro de São Paulo boat day', 70, 'relaxing', 12], ['Praia do Forte day', 50, 'relaxing', 8]],
    s: 'Afro-Brazilian heart of Brazil: baroque churches, drums and moqueca.',
  }),
  place({
    id: 'noronha', city: 'Fernando de Noronha', country: 'Brazil', ap: 'FEN', at: [-3.85, -32.42], r: 'southAmerica', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 2, 3, 1, 0, 3, 3], best: [SEP, OCT, NOV, DEC], ok: [AUG, JAN, FEB], c: [300, 50, 30],
    ex: [['Baía do Sancho & Atalaia pool trail', 20, 'adventure', 5], ['Boat trip with spinner dolphins', 60, 'sightseeing', 3], ['Scuba dive', 150, 'adventure', 4], ['Island buggy tour', 60, 'sightseeing', 6]],
    tip: 'Budget for the daily environmental fee and the national-park ticket; visitor numbers are capped.', s: 'Protected Atlantic archipelago with Brazil’s most beautiful beaches.',
  }),
  place({
    id: 'medellin', city: 'Medellín', country: 'Colombia', ap: 'MDE', at: [6.25, -75.56], r: 'southAmerica',
    l: ['city', 'mountains'], i: [2, 3, 1, 2, 2, 2, 2, 2, 2], best: [DEC, JAN, FEB, JUL, AUG], ok: [MAR, JUN, SEP, NOV], c: [70, 20, 6],
    fest: [['Feria de las Flores', [AUG], 'Flower festival with the silleteros parade.'], ['Alumbrados navideños', [DEC], 'Christmas light displays along the river.']],
    ex: [['Guatapé & El Peñol rock', 45, 'sightseeing', 10], ['Comuna 13 graffiti tour', 20, 'culture', 3], ['Metrocable to Parque Arví', 10, 'sightseeing', 5], ['Paragliding over San Félix', 50, 'adventure', 2]],
    tip: 'The metro and Metrocable cost under 1 EUR a ride and reach most sights.', s: 'The city of eternal spring, cable cars and a reinvented street life.',
  }),
  place({
    id: 'coffeeregion', city: 'Salento & the Coffee Region', country: 'Colombia', ap: 'AXM', at: [4.64, -75.57], r: 'southAmerica',
    l: ['mountains', 'countryside'], i: [0, 1, 0, 1, 3, 2, 1, 3, 2], best: [DEC, JAN, FEB, JUL, AUG], ok: [MAR, JUN, SEP], c: [60, 18, 10],
    ex: [['Cocora Valley wax-palm hike', 10, 'adventure', 6], ['Coffee farm tour & tasting', 20, 'culture', 3], ['Santa Rosa de Cabal hot springs', 25, 'relaxing', 5]],
    tip: 'Willys jeeps from Salento’s plaza to the Cocora valley cost a few euros; go early to beat crowds.', s: 'Green coffee hills and the world’s tallest palm trees.',
  }),
  place({
    id: 'quito', city: 'Quito & Cotopaxi', country: 'Ecuador', ap: 'UIO', at: [-0.18, -78.47], r: 'southAmerica',
    l: ['city', 'mountains'], i: [2, 1, 3, 1, 3, 2, 2, 1, 3], best: [JUN, JUL, AUG, SEP], ok: [MAY, OCT, NOV, DEC], c: [70, 20, 8],
    ex: [['Cotopaxi National Park day', 70, 'adventure', 10], ['Quilotoa crater lake', 60, 'adventure', 12], ['Otavalo market', 50, 'culture', 9], ['Old Town churches walk', 10, 'culture', 3]],
    tip: 'Spend two days in Quito (2,850 m) before high hikes, and combine with a Galápagos trip.', s: 'A UNESCO colonial capital in the Andes, ringed by volcanoes.',
  }),
];
