// The rest of the world's best-known holiday destinations, in a compact form that `place()`
// expands into the same shape as the entries in destinations.js. Same conventions:
// EUR, comfort-level prices, interests 0–3.
//
//   i:  [museums, nightlife, monuments, famous, hiddenGems, food, shopping, relaxing, adventure]
//   c:  [hotel per room-night, food per adult-day, local transport per adult-day]
//   ex: [name, price per adult, kind, hours, months-available?]
//   fest: [name, months, note]

const INTEREST_KEYS = ['museums', 'nightlife', 'monuments', 'famous', 'hiddenGems', 'food', 'shopping', 'relaxing', 'adventure'];

function place(p) {
  return {
    id: p.id,
    city: p.city,
    country: p.country,
    airport: p.ap,
    lat: p.at[0],
    lon: p.at[1],
    region: p.r,
    island: Boolean(p.island),
    landscapes: p.l,
    interests: Object.fromEntries(INTEREST_KEYS.map((k, n) => [k, p.i[n]])),
    best: p.best,
    ok: p.ok,
    festivals: (p.fest ?? []).map(([name, months, note]) => ({ name, months, note })),
    costs: { hotel: p.c[0], food: p.c[1], transport: p.c[2] },
    excursions: p.ex.map(([name, price, kind, hours, months]) => ({ name, price, kind, hours, ...(months ? { months } : {}) })),
    dealHints: p.tip ? [p.tip] : [],
    summary: p.s,
  };
}

const [JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const ALL = [JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC];

export const WORLD = [
  // ---------------- Europe ----------------
  place({
    id: 'london', city: 'London', country: 'United Kingdom', ap: 'LHR', at: [51.51, -0.13], r: 'europe',
    l: ['city'], i: [3, 3, 3, 3, 1, 2, 3, 1, 0], best: [MAY, JUN, JUL, SEP], ok: [APR, AUG, OCT, DEC], c: [190, 50, 12],
    fest: [['Notting Hill Carnival', [AUG], 'Europe’s biggest street carnival, on the August bank holiday weekend.'], ['Winter Wonderland & Christmas lights', [DEC], 'Hyde Park fairground and festive markets.']],
    ex: [['West End musical', 80, 'culture', 3], ['Tower of London', 40, 'sightseeing', 3], ['Harry Potter studio tour', 70, 'sightseeing', 5], ['Thames cruise to Greenwich', 25, 'relaxing', 3]],
    tip: 'The British Museum, National Gallery and Tate Modern are free.', s: 'Royal palaces, free world-class museums, theatre and markets.',
  }),
  place({
    id: 'vienna', city: 'Vienna', country: 'Austria', ap: 'VIE', at: [48.21, 16.37], r: 'europe',
    l: ['city'], i: [3, 2, 3, 3, 1, 3, 2, 2, 0], best: [APR, MAY, SEP, OCT, DEC], ok: [MAR, JUN, JUL, AUG, NOV], c: [140, 40, 7],
    fest: [['Christmas markets', [DEC], 'Rathausplatz and Schönbrunn markets.'], ['Donauinselfest', [JUN], 'Free open-air music festival on the Danube Island.']],
    ex: [['Schönbrunn Palace tour', 35, 'sightseeing', 3], ['Classical concert (Mozart & Strauss)', 60, 'culture', 2], ['Wachau valley wine day', 90, 'relaxing', 8], ['Coffee-house & cake walk', 40, 'culture', 3]],
    tip: 'Standing-room opera tickets at the Staatsoper cost under 20 EUR.', s: 'Imperial palaces, coffee houses and classical music.',
  }),
  place({
    id: 'seville', city: 'Seville', country: 'Spain', ap: 'SVQ', at: [37.39, -5.99], r: 'europe',
    l: ['city'], i: [2, 3, 3, 2, 2, 3, 1, 1, 0], best: [MAR, APR, MAY, OCT, NOV], ok: [FEB, JUN, SEP, DEC], c: [120, 35, 6],
    fest: [['Semana Santa', [MAR, APR], 'Holy Week processions through the old town.'], ['Feria de Abril', [APR, MAY], 'A week of flamenco, horses and casetas.']],
    ex: [['Real Alcázar & Cathedral tour', 55, 'sightseeing', 3], ['Flamenco show', 35, 'culture', 2], ['Tapas evening walk', 65, 'culture', 3], ['Córdoba day trip', 75, 'sightseeing', 9]],
    tip: 'July and August are over 40 °C: hotel prices drop, but plan siestas.', s: 'Orange trees, Moorish palaces and the home of flamenco.',
  }),
  place({
    id: 'florence', city: 'Florence & Tuscany', country: 'Italy', ap: 'FLR', at: [43.77, 11.26], r: 'europe',
    l: ['city', 'countryside'], i: [3, 1, 3, 3, 1, 3, 2, 2, 0], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV], c: [160, 45, 10],
    fest: [['Scoppio del Carro', [APR], 'Easter Sunday fireworks cart in front of the Duomo.']],
    ex: [['Uffizi Gallery timed entry', 30, 'culture', 3], ['Chianti wine-tasting day', 110, 'relaxing', 8], ['Pisa & Lucca day trip', 60, 'sightseeing', 9], ['Pasta-making class', 75, 'culture', 3]],
    tip: 'Book the Uffizi and Accademia online; queues without a slot take hours.', s: 'Renaissance art city surrounded by vineyards and hill towns.',
  }),
  place({
    id: 'venice', city: 'Venice', country: 'Italy', ap: 'VCE', at: [45.44, 12.33], r: 'europe',
    l: ['city', 'lake'], i: [3, 1, 3, 3, 1, 2, 2, 2, 0], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV, FEB], c: [200, 50, 15],
    fest: [['Carnevale di Venezia', [FEB], 'Masks, costumes and masked balls.'], ['Biennale', [MAY, JUN, JUL, AUG, SEP, OCT, NOV], 'International art (odd years) or architecture (even years) exhibition.']],
    ex: [['Gondola ride', 90, 'relaxing', 1], ['Doge’s Palace & secret itineraries', 35, 'culture', 2], ['Murano & Burano islands', 30, 'sightseeing', 5]],
    tip: 'Stay in Mestre or on the mainland: rooms cost half and the train takes 10 minutes. Day-trippers pay an access fee on peak days.', s: 'A city of canals, palaces and gondolas.',
  }),
  place({
    id: 'cinqueterre', city: 'Cinque Terre', country: 'Italy', ap: 'PSA', at: [44.13, 9.71], r: 'europe',
    l: ['beach', 'mountains'], i: [0, 1, 1, 3, 2, 3, 0, 2, 2], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [150, 40, 12],
    ex: [['Coastal trail hike', 15, 'adventure', 5], ['Boat between the five villages', 40, 'relaxing', 4], ['Pesto & wine tasting', 55, 'culture', 2]],
    tip: 'The Cinque Terre Card combines trains between villages and the paid trails.', s: 'Five pastel fishing villages on terraced cliffs.',
  }),
  place({
    id: 'porto', city: 'Porto', country: 'Portugal', ap: 'OPO', at: [41.15, -8.61], r: 'europe',
    l: ['city', 'beach'], i: [2, 2, 2, 2, 2, 3, 1, 1, 0], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [100, 30, 6],
    fest: [['São João', [JUN], 'All-night street party on 23 June with plastic hammers and fireworks.']],
    ex: [['Port wine cellar tasting', 25, 'culture', 2], ['Douro valley wine cruise', 95, 'relaxing', 9], ['Six-bridges river cruise', 18, 'relaxing', 1]],
    tip: 'One of Western Europe’s best-value city breaks.', s: 'Riverside port-wine city of tiled churches and steep lanes.',
  }),
  place({
    id: 'mallorca', city: 'Mallorca', country: 'Spain', ap: 'PMI', at: [39.57, 2.65], r: 'europe', island: true,
    l: ['beach', 'island', 'mountains'], i: [1, 2, 1, 2, 2, 2, 1, 3, 2], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [140, 35, 12],
    ex: [['Serra de Tramuntana drive & Sóller train', 60, 'sightseeing', 8], ['Boat to hidden calas', 55, 'relaxing', 5], ['Caves of Drach', 25, 'sightseeing', 2]],
    tip: 'All-inclusive packages here are often cheaper than booking flights and hotel separately.', s: 'Turquoise coves, mountain villages and beach resorts.',
  }),
  place({
    id: 'tenerife', city: 'Tenerife (Canary Islands)', country: 'Spain', ap: 'TFS', at: [28.29, -16.63], r: 'europe', island: true,
    l: ['beach', 'island', 'mountains'], i: [0, 2, 0, 2, 1, 1, 1, 3, 2], best: [JAN, FEB, MAR, APR, OCT, NOV, DEC], ok: [MAY, JUN, JUL, AUG, SEP], c: [110, 30, 12],
    fest: [['Carnival of Santa Cruz', [FEB], 'One of the world’s biggest carnivals.']],
    ex: [['Teide volcano cable car', 45, 'adventure', 6], ['Whale & dolphin cruise', 40, 'relaxing', 3], ['Masca gorge hike', 30, 'adventure', 5]],
    tip: 'The warmest European beach option in winter.', s: 'Year-round sun, black beaches and Spain’s highest volcano.',
  }),
  place({
    id: 'malta', city: 'Valletta', country: 'Malta', ap: 'MLA', at: [35.9, 14.51], r: 'europe', island: true,
    l: ['beach', 'island', 'city'], i: [2, 2, 3, 1, 2, 2, 1, 2, 1], best: [MAY, JUN, SEP, OCT], ok: [APR, JUL, AUG, NOV], c: [110, 30, 6],
    ex: [['Gozo & Comino Blue Lagoon', 45, 'relaxing', 8], ['Mdina & Rabat tour', 40, 'sightseeing', 4], ['Scuba diving try-dive', 70, 'adventure', 3]],
    tip: 'English-speaking, compact and good value off-season.', s: 'Golden fortress capital and clear-water diving.',
  }),
  place({
    id: 'copenhagen', city: 'Copenhagen', country: 'Denmark', ap: 'CPH', at: [55.68, 12.57], r: 'europe',
    l: ['city'], i: [2, 2, 2, 2, 1, 3, 2, 2, 0], best: [MAY, JUN, JUL, AUG], ok: [SEP, DEC], c: [180, 55, 10],
    fest: [['Copenhagen Jazz Festival', [JUL], 'Hundreds of concerts across the city.']],
    ex: [['Tivoli Gardens', 25, 'relaxing', 3], ['Canal tour', 15, 'relaxing', 1], ['Louisiana modern art museum', 30, 'culture', 4]],
    tip: 'The Copenhagen Card covers transport and most museums.', s: 'Design, bikes, canals and the New Nordic kitchen.',
  }),
  place({
    id: 'krakow', city: 'Kraków', country: 'Poland', ap: 'KRK', at: [50.06, 19.94], r: 'europe',
    l: ['city'], i: [2, 3, 3, 2, 2, 2, 1, 1, 0], best: [MAY, JUN, SEP, DEC], ok: [APR, JUL, AUG, OCT], c: [70, 20, 4],
    fest: [['Christmas market on the Main Square', [DEC], 'One of Europe’s prettiest market squares.']],
    ex: [['Auschwitz-Birkenau memorial tour', 50, 'culture', 7], ['Wieliczka salt mine', 40, 'sightseeing', 4], ['Pierogi & vodka tasting', 35, 'culture', 2]],
    tip: 'Prices are about half those of Western Europe.', s: 'Medieval square, Wawel castle and lively student bars.',
  }),
  place({
    id: 'tallinn', city: 'Tallinn', country: 'Estonia', ap: 'TLL', at: [59.44, 24.75], r: 'europe',
    l: ['city'], i: [1, 2, 2, 1, 3, 2, 1, 1, 0], best: [JUN, JUL, AUG, DEC], ok: [MAY, SEP], c: [90, 30, 5],
    ex: [['Old Town walking tour', 15, 'sightseeing', 2], ['Lahemaa national park', 70, 'adventure', 8], ['Helsinki day trip by ferry', 60, 'sightseeing', 10]],
    s: 'Fairy-tale walled old town on the Baltic, far from the crowds.',
  }),
  place({
    id: 'lapland', city: 'Rovaniemi (Lapland)', country: 'Finland', ap: 'RVN', at: [66.5, 25.73], r: 'europe',
    l: ['mountains', 'countryside'], i: [0, 0, 0, 2, 2, 1, 0, 2, 3], best: [DEC, JAN, FEB, MAR], ok: [NOV, JUN, JUL], c: [170, 55, 20],
    ex: [['Husky safari', 150, 'adventure', 3], ['Northern lights hunt', 90, 'adventure', 4, [SEP, OCT, NOV, DEC, JAN, FEB, MAR]], ['Santa Claus Village', 0, 'sightseeing', 3], ['Reindeer farm visit', 80, 'relaxing', 3]],
    tip: 'Glass-igloo nights sell out a year ahead for December.', s: 'Snow, huskies, northern lights and Santa’s official home.',
  }),
  place({
    id: 'berlin', city: 'Berlin', country: 'Germany', ap: 'BER', at: [52.52, 13.4], r: 'europe',
    l: ['city'], i: [3, 3, 3, 2, 2, 2, 2, 1, 0], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT, DEC], c: [120, 35, 9],
    fest: [['Festival of Lights', [OCT], 'Landmarks lit up with projections.'], ['Christmas markets', [DEC], 'Dozens of markets across the city.']],
    ex: [['Museum Island pass', 24, 'culture', 4], ['Cold War & Wall history tour', 25, 'sightseeing', 3], ['Potsdam palaces', 50, 'sightseeing', 6]],
    s: 'History, museums and some of Europe’s best nightlife.',
  }),

  // ---------------- Asia ----------------
  place({
    id: 'singapore', city: 'Singapore', country: 'Singapore', ap: 'SIN', at: [1.35, 103.82], r: 'asia',
    l: ['city'], i: [2, 2, 1, 3, 1, 3, 3, 1, 1], best: [FEB, MAR, APR, JUL, AUG], ok: [JAN, MAY, JUN, SEP, OCT, NOV, DEC], c: [170, 30, 8],
    fest: [['Chinese New Year', [JAN, FEB], 'Chinatown light-ups and the River Hongbao.']],
    ex: [['Gardens by the Bay & Cloud Forest', 35, 'sightseeing', 3], ['Night Safari', 45, 'adventure', 3], ['Sentosa & Universal Studios', 70, 'adventure', 8], ['Hawker food tour', 50, 'culture', 3]],
    tip: 'Hawker centres serve great meals for under 6 EUR.', s: 'Futuristic garden city with the world’s best street food.',
  }),
  place({
    id: 'bangkok', city: 'Bangkok', country: 'Thailand', ap: 'BKK', at: [13.76, 100.5], r: 'asia',
    l: ['city'], i: [2, 3, 3, 3, 2, 3, 3, 2, 0], best: [NOV, DEC, JAN, FEB], ok: [MAR, OCT], c: [70, 15, 5],
    fest: [['Songkran', [APR], 'Thai New Year water festival.'], ['Loy Krathong', [NOV], 'Floating candle offerings on the Chao Phraya.']],
    ex: [['Grand Palace & Wat Pho', 30, 'sightseeing', 4], ['Floating market & Ayutthaya day', 55, 'sightseeing', 10], ['Thai cooking class', 40, 'culture', 4], ['Rooftop bar evening', 30, 'culture', 2]],
    s: 'Temples, street food, rooftop bars and huge markets.',
  }),
  place({
    id: 'chiangmai', city: 'Chiang Mai', country: 'Thailand', ap: 'CNX', at: [18.79, 98.98], r: 'asia',
    l: ['mountains', 'city'], i: [1, 2, 2, 1, 3, 3, 2, 3, 2], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [50, 12, 5],
    fest: [['Yi Peng lantern festival', [NOV], 'Thousands of sky lanterns, together with Loy Krathong.']],
    ex: [['Ethical elephant sanctuary', 70, 'relaxing', 7], ['Doi Inthanon national park', 45, 'adventure', 9], ['Night bazaar & cooking class', 35, 'culture', 4]],
    s: 'Temples, mountains and night markets in northern Thailand.',
  }),
  place({
    id: 'vietnam', city: 'Hanoi & Ha Long Bay', country: 'Vietnam', ap: 'HAN', at: [21.03, 105.85], r: 'asia',
    l: ['city', 'beach'], i: [2, 2, 2, 3, 2, 3, 2, 2, 2], best: [MAR, APR, OCT, NOV], ok: [FEB, MAY, SEP, DEC], c: [50, 12, 5],
    fest: [['Tết (Lunar New Year)', [JAN, FEB], 'Vietnam’s biggest holiday; some businesses close for days.']],
    ex: [['Ha Long Bay overnight cruise', 160, 'relaxing', 24], ['Old Quarter street-food tour', 25, 'culture', 3], ['Ninh Binh boat & bike day', 50, 'adventure', 10]],
    tip: 'Street food and local buses make Vietnam one of the cheapest trips on this list.', s: 'Buzzing old quarter and limestone islands rising from the sea.',
  }),
  place({
    id: 'hoian', city: 'Hoi An', country: 'Vietnam', ap: 'DAD', at: [15.88, 108.33], r: 'asia',
    l: ['beach', 'city'], i: [1, 1, 2, 2, 2, 3, 3, 3, 1], best: [FEB, MAR, APR, MAY], ok: [JUN, JUL, AUG], c: [45, 12, 5],
    fest: [['Full-moon lantern festival', ALL, 'Monthly: the old town switches to lantern light.']],
    ex: [['Tailor-made clothes', 80, 'culture', 2], ['My Son sanctuary', 30, 'sightseeing', 5], ['Basket-boat & cooking class', 35, 'culture', 5]],
    tip: 'Custom tailoring in a day or two at a fraction of European prices.', s: 'Lantern-lit trading town with tailors and a long beach.',
  }),
  place({
    id: 'seoul', city: 'Seoul', country: 'South Korea', ap: 'ICN', at: [37.57, 126.98], r: 'asia',
    l: ['city', 'mountains'], i: [2, 3, 2, 2, 2, 3, 3, 1, 1], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV], c: [110, 30, 6],
    fest: [['Cherry blossom season', [APR], 'Yeouido and Seokchon Lake in bloom.'], ['Lotus Lantern Festival', [MAY], 'Lantern parade for Buddha’s birthday.']],
    ex: [['DMZ tour', 70, 'sightseeing', 8], ['Palace tour in hanbok', 30, 'culture', 3], ['Korean BBQ & market food tour', 60, 'culture', 3], ['Bukhansan hike', 0, 'adventure', 5]],
    s: 'K-culture, palaces, mountains in the city and late-night food.',
  }),
  place({
    id: 'hongkong', city: 'Hong Kong', country: 'Hong Kong', ap: 'HKG', at: [22.32, 114.17], r: 'asia',
    l: ['city', 'island'], i: [2, 3, 1, 3, 2, 3, 3, 1, 1], best: [OCT, NOV, DEC], ok: [JAN, FEB, MAR, APR], c: [160, 35, 6],
    ex: [['Victoria Peak tram', 15, 'sightseeing', 2], ['Lantau Big Buddha cable car', 40, 'sightseeing', 6], ['Dim sum tour', 55, 'culture', 3], ['Dragon’s Back hike', 0, 'adventure', 4]],
    s: 'Skyline harbour city with dim sum, markets and green hiking trails.',
  }),
  place({
    id: 'maldives', city: 'Maldives', country: 'Maldives', ap: 'MLE', at: [4.18, 73.51], r: 'asia', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 3, 1, 1, 0, 3, 2], best: [JAN, FEB, MAR, APR, DEC], ok: [NOV], c: [350, 80, 40],
    ex: [['Snorkelling with manta rays', 90, 'adventure', 3], ['Sunset dolphin cruise', 70, 'relaxing', 2], ['Overwater spa treatment', 150, 'relaxing', 2]],
    tip: 'Guesthouses on local islands cost a fraction of the resorts; seaplane transfers can add 500+ EUR per person.', s: 'Overwater villas, white sand and the best reefs in the Indian Ocean.',
  }),
  place({
    id: 'srilanka', city: 'Sri Lanka (Kandy & south coast)', country: 'Sri Lanka', ap: 'CMB', at: [7.29, 80.63], r: 'asia', island: true,
    l: ['beach', 'mountains', 'island'], i: [1, 1, 3, 2, 3, 2, 1, 3, 2], best: [JAN, FEB, MAR, DEC], ok: [APR, NOV, JUL, AUG], c: [70, 15, 10],
    fest: [['Esala Perahera, Kandy', [JUL, AUG], 'Ten nights of processions with decorated elephants.']],
    ex: [['Sigiriya rock fortress', 35, 'sightseeing', 5], ['Kandy to Ella scenic train', 15, 'relaxing', 7], ['Yala safari', 80, 'adventure', 6], ['Whale watching at Mirissa', 50, 'relaxing', 4]],
    s: 'Ancient cities, tea country, leopards and palm beaches on one island.',
  }),
  place({
    id: 'rajasthan', city: 'Jaipur, Udaipur & Agra', country: 'India', ap: 'JAI', at: [26.91, 75.79], r: 'asia',
    l: ['city', 'desert'], i: [2, 1, 3, 3, 2, 3, 3, 1, 1], best: [OCT, NOV, DEC, JAN, FEB], ok: [MAR], c: [70, 15, 8],
    fest: [['Diwali', [OCT, NOV], 'Festival of lights; cities glow for days.'], ['Holi', [MAR], 'Festival of colours.'], ['Pushkar Camel Fair', [NOV], 'Huge camel and livestock fair with music.']],
    ex: [['Taj Mahal sunrise visit', 30, 'sightseeing', 4], ['Amber Fort & palaces', 25, 'sightseeing', 4], ['Lake Pichola boat at sunset', 10, 'relaxing', 1], ['Desert camp in Jaisalmer', 80, 'adventure', 18]],
    tip: 'Heritage palace hotels cost far less than equivalent luxury in Europe.', s: 'Forts, palaces, the Taj Mahal and colourful bazaars.',
  }),
  place({
    id: 'ladakh', city: 'Leh (Ladakh)', country: 'India', ap: 'IXL', at: [34.15, 77.58], r: 'asia',
    l: ['mountains', 'desert', 'lake'], i: [0, 0, 2, 1, 3, 1, 0, 2, 3], best: [JUN, JUL, AUG, SEP], ok: [MAY, OCT], c: [50, 15, 15],
    fest: [['Hemis Festival', [JUN, JUL], 'Masked dances at the Hemis monastery.']],
    ex: [['Pangong Lake overnight', 90, 'adventure', 30], ['Nubra Valley & Khardung La', 80, 'adventure', 24], ['Monastery circuit', 30, 'culture', 6]],
    tip: 'Take two days to acclimatise: Leh is at 3,500 m.', s: 'High-altitude desert of monasteries and turquoise lakes.',
  }),
  place({
    id: 'nepal', city: 'Kathmandu & Pokhara', country: 'Nepal', ap: 'KTM', at: [27.72, 85.32], r: 'asia',
    l: ['mountains', 'lake'], i: [1, 1, 3, 2, 3, 1, 1, 2, 3], best: [OCT, NOV, MAR, APR], ok: [FEB, MAY, DEC], c: [45, 12, 8],
    fest: [['Dashain & Tihar', [OCT, NOV], 'Nepal’s biggest festivals, with kites and lights.']],
    ex: [['Poon Hill short trek', 200, 'adventure', 72], ['Everest scenic flight', 220, 'sightseeing', 1], ['Paragliding over Phewa Lake', 85, 'adventure', 2], ['Kathmandu durbar squares tour', 25, 'culture', 5]],
    s: 'Himalayan views, temples and trekking from teahouse to teahouse.',
  }),
  place({
    id: 'angkor', city: 'Siem Reap (Angkor)', country: 'Cambodia', ap: 'SAI', at: [13.36, 103.86], r: 'asia',
    l: ['countryside'], i: [1, 2, 3, 3, 2, 2, 1, 2, 1], best: [NOV, DEC, JAN, FEB], ok: [MAR, OCT], c: [45, 12, 8],
    ex: [['Angkor Wat sunrise & temples (3-day pass)', 60, 'sightseeing', 8], ['Tonlé Sap floating village', 30, 'sightseeing', 4], ['Phare circus', 25, 'culture', 2]],
    s: 'The temples of Angkor, the largest religious monument on Earth.',
  }),
  place({
    id: 'phuket', city: 'Phuket', country: 'Thailand', ap: 'HKT', at: [7.88, 98.39], r: 'asia', island: true,
    l: ['beach', 'island'], i: [0, 3, 1, 3, 1, 2, 2, 3, 2], best: [NOV, DEC, JAN, FEB, MAR], ok: [APR, OCT], c: [80, 18, 10],
    ex: [['Phang Nga Bay & James Bond island', 60, 'sightseeing', 8], ['Similan islands snorkelling', 110, 'adventure', 10, [NOV, DEC, JAN, FEB, MAR, APR]], ['Thai spa', 30, 'relaxing', 2]],
    s: 'Thailand’s biggest island: resorts, nightlife and island trips.',
  }),

  // ---------------- Middle East ----------------
  place({
    id: 'jordan', city: 'Petra & Wadi Rum', country: 'Jordan', ap: 'AMM', at: [30.33, 35.44], r: 'middleEast',
    l: ['desert'], i: [1, 0, 3, 3, 2, 2, 1, 2, 3], best: [MAR, APR, MAY, OCT, NOV], ok: [FEB, SEP, DEC], c: [90, 25, 15],
    ex: [['Petra by Night', 20, 'culture', 2], ['Wadi Rum jeep & desert camp', 90, 'adventure', 20], ['Dead Sea float & spa', 50, 'relaxing', 5]],
    tip: 'The Jordan Pass covers the visa fee and Petra entry: buy it before you fly.', s: 'The rose-red city of Petra and Mars-like Wadi Rum.',
  }),
  place({
    id: 'oman', city: 'Muscat', country: 'Oman', ap: 'MCT', at: [23.59, 58.41], r: 'middleEast',
    l: ['desert', 'beach', 'mountains'], i: [1, 0, 2, 1, 3, 2, 2, 2, 3], best: [NOV, DEC, JAN, FEB, MAR], ok: [APR, OCT], c: [120, 30, 20],
    ex: [['Wahiba Sands desert camp', 120, 'adventure', 20], ['Wadi Shab swim & hike', 50, 'adventure', 6], ['Dolphin & snorkel cruise', 45, 'relaxing', 3]],
    s: 'Forts, wadis, desert dunes and quiet coastline.',
  }),

  // ---------------- Africa ----------------
  place({
    id: 'capetown', city: 'Cape Town', country: 'South Africa', ap: 'CPT', at: [-33.92, 18.42], r: 'africa',
    l: ['beach', 'mountains', 'city'], i: [2, 2, 2, 3, 2, 3, 2, 2, 3], best: [NOV, DEC, JAN, FEB, MAR], ok: [APR, OCT], c: [100, 30, 12],
    ex: [['Table Mountain cable car', 25, 'sightseeing', 3], ['Cape Peninsula & penguins', 75, 'sightseeing', 9], ['Winelands day (Stellenbosch)', 70, 'relaxing', 8], ['Shark cage diving', 160, 'adventure', 10]],
    tip: 'The rand makes top restaurants and wines very good value.', s: 'Table Mountain, wine country, penguins and wild coastline.',
  }),
  place({
    id: 'kenya', city: 'Masai Mara & Nairobi', country: 'Kenya', ap: 'NBO', at: [-1.29, 36.82], r: 'africa',
    l: ['countryside'], i: [0, 1, 0, 3, 2, 1, 0, 2, 3], best: [JUL, AUG, SEP, OCT], ok: [JAN, FEB, JUN, DEC], c: [200, 40, 30],
    fest: [['Great Migration river crossings', [JUL, AUG, SEP], 'Wildebeest crossing the Mara river.']],
    ex: [['3-day Masai Mara safari', 650, 'adventure', 72], ['Hot-air balloon over the Mara', 450, 'adventure', 4], ['Giraffe Centre & elephant orphanage', 30, 'relaxing', 4]],
    tip: 'Safari lodges are usually full-board, so food is mostly included in the stay.', s: 'Big-five safari and the Great Migration.',
  }),
  place({
    id: 'zanzibar', city: 'Zanzibar', country: 'Tanzania', ap: 'ZNZ', at: [-6.16, 39.19], r: 'africa', island: true,
    l: ['beach', 'island'], i: [1, 1, 2, 2, 2, 2, 1, 3, 2], best: [JUN, JUL, AUG, SEP, DEC, JAN, FEB], ok: [OCT, NOV, MAR], c: [90, 25, 12],
    ex: [['Stone Town & spice tour', 30, 'culture', 5], ['Mnemba snorkelling', 50, 'adventure', 5], ['Safari Blue dhow trip', 70, 'relaxing', 8]],
    s: 'Spice island of white beaches and the old trading port of Stone Town.',
  }),
  place({
    id: 'egypt', city: 'Cairo & Luxor', country: 'Egypt', ap: 'CAI', at: [30.04, 31.24], r: 'africa',
    l: ['desert', 'city'], i: [3, 1, 3, 3, 1, 2, 2, 1, 1], best: [OCT, NOV, DEC, JAN, FEB, MAR], ok: [APR], c: [70, 15, 8],
    ex: [['Pyramids of Giza & Sphinx', 50, 'sightseeing', 5], ['Grand Egyptian Museum', 30, 'culture', 4], ['Nile cruise Luxor to Aswan', 400, 'relaxing', 96], ['Valley of the Kings', 40, 'sightseeing', 5]],
    tip: 'A Nile cruise is usually full-board and doubles as your hotel.', s: 'The pyramids, the Nile and the tombs of the pharaohs.',
  }),
  place({
    id: 'mauritius', city: 'Mauritius', country: 'Mauritius', ap: 'MRU', at: [-20.35, 57.55], r: 'africa', island: true,
    l: ['beach', 'island'], i: [0, 1, 0, 2, 2, 2, 1, 3, 2], best: [APR, MAY, SEP, OCT, NOV], ok: [JUN, JUL, AUG, DEC], c: [160, 40, 15],
    ex: [['Île aux Cerfs catamaran', 70, 'relaxing', 8], ['Swim with dolphins', 60, 'adventure', 4], ['Chamarel seven-coloured earth', 35, 'sightseeing', 6]],
    s: 'Lagoons, resorts and green volcanic peaks in the Indian Ocean.',
  }),
  place({
    id: 'seychelles', city: 'Seychelles', country: 'Seychelles', ap: 'SEZ', at: [-4.68, 55.49], r: 'africa', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 3, 2, 1, 0, 3, 2], best: [APR, MAY, OCT, NOV], ok: [JAN, FEB, MAR, JUN, JUL, AUG, SEP, DEC], c: [280, 60, 20],
    ex: [['Praslin & La Digue island hop', 150, 'relaxing', 10], ['Vallée de Mai palm forest', 40, 'sightseeing', 3], ['Snorkelling trip', 70, 'adventure', 4]],
    s: 'Granite boulders, giant tortoises and some of the world’s finest beaches.',
  }),
  place({
    id: 'victoriafalls', city: 'Victoria Falls', country: 'Zambia / Zimbabwe', ap: 'VFA', at: [-17.93, 25.83], r: 'africa',
    l: ['countryside'], i: [0, 0, 1, 3, 2, 1, 0, 2, 3], best: [MAR, APR, MAY, JUN, JUL], ok: [AUG, SEP], c: [150, 35, 20],
    ex: [['Falls guided tour', 50, 'sightseeing', 3], ['Zambezi sunset cruise', 70, 'relaxing', 3], ['White-water rafting', 160, 'adventure', 7, [JUL, AUG, SEP, OCT, NOV, DEC]], ['Chobe day safari', 190, 'adventure', 11]],
    s: 'The thundering waterfall, safari and Zambezi adventures.',
  }),

  // ---------------- North & Central America ----------------
  place({
    id: 'newyork', city: 'New York', country: 'United States', ap: 'JFK', at: [40.71, -74.01], r: 'northAmerica',
    l: ['city'], i: [3, 3, 2, 3, 2, 3, 3, 1, 0], best: [APR, MAY, JUN, SEP, OCT, DEC], ok: [MAR, JUL, AUG, NOV], c: [260, 60, 10],
    fest: [['Thanksgiving parade', [NOV], 'Macy’s parade down Central Park West.'], ['Christmas & New Year in Times Square', [DEC], 'Rockefeller tree, window displays, ball drop.']],
    ex: [['Broadway show', 120, 'culture', 3], ['Statue of Liberty & Ellis Island', 30, 'sightseeing', 5], ['Top of the Rock / Empire State', 45, 'sightseeing', 2], ['Metropolitan Museum', 30, 'culture', 4]],
    tip: 'A CityPASS bundles the big sights; the Staten Island Ferry passes the Statue of Liberty for free.', s: 'Skyline, Broadway, Central Park and world-class museums.',
  }),
  place({
    id: 'california', city: 'San Francisco & California coast', country: 'United States', ap: 'SFO', at: [37.77, -122.42], r: 'northAmerica',
    l: ['city', 'beach', 'mountains'], i: [2, 2, 2, 3, 2, 3, 2, 2, 2], best: [SEP, OCT, MAY], ok: [APR, JUN, JUL, AUG, NOV], c: [220, 55, 25],
    ex: [['Alcatraz tour', 45, 'sightseeing', 3], ['Yosemite day trip', 160, 'adventure', 14], ['Napa wine tasting', 120, 'relaxing', 9], ['Big Sur drive', 0, 'sightseeing', 8]],
    tip: 'A rental car for the Highway 1 road trip usually beats tours on price.', s: 'Golden Gate, wine country and the Pacific Coast Highway.',
  }),
  place({
    id: 'grandcanyon', city: 'Las Vegas & Grand Canyon', country: 'United States', ap: 'LAS', at: [36.17, -115.14], r: 'northAmerica',
    l: ['desert', 'mountains', 'city'], i: [0, 3, 1, 3, 1, 2, 3, 2, 3], best: [MAR, APR, MAY, OCT, NOV], ok: [FEB, SEP], c: [130, 45, 25],
    ex: [['Grand Canyon South Rim day', 140, 'sightseeing', 14], ['Helicopter over the canyon', 350, 'adventure', 4], ['Vegas show', 100, 'culture', 2], ['Antelope Canyon & Horseshoe Bend', 160, 'sightseeing', 14]],
    tip: 'Vegas hotel rooms are cheap mid-week; weekends can triple.', s: 'Neon Las Vegas and the great canyons of the South-West.',
  }),
  place({
    id: 'hawaii', city: 'Maui (Hawaii)', country: 'United States', ap: 'OGG', at: [20.8, -156.33], r: 'oceania', island: true,
    l: ['beach', 'island', 'mountains'], i: [0, 1, 0, 3, 2, 2, 1, 3, 3], best: [APR, MAY, SEP, OCT], ok: ALL.filter((m) => ![APR, MAY, SEP, OCT].includes(m)), c: [300, 60, 25],
    ex: [['Road to Hana', 0, 'sightseeing', 10], ['Haleakalā sunrise', 30, 'adventure', 6], ['Molokini snorkel cruise', 120, 'relaxing', 5], ['Whale watching', 50, 'relaxing', 2, [DEC, JAN, FEB, MAR, APR]]],
    s: 'Volcanic peaks, rainforest roads and humpback whales.',
  }),
  place({
    id: 'banff', city: 'Banff (Canadian Rockies)', country: 'Canada', ap: 'YYC', at: [51.18, -115.57], r: 'northAmerica',
    l: ['mountains', 'lake'], i: [0, 1, 0, 3, 2, 1, 1, 2, 3], best: [JUN, JUL, AUG, SEP, JAN, FEB], ok: [MAR, DEC], c: [220, 50, 25],
    ex: [['Lake Louise & Moraine Lake', 80, 'sightseeing', 8, [JUN, JUL, AUG, SEP]], ['Icefields Parkway drive', 120, 'sightseeing', 10], ['Banff gondola', 60, 'sightseeing', 2], ['Skiing day pass', 140, 'adventure', 7, [DEC, JAN, FEB, MAR]]],
    tip: 'Stay in Canmore: 20 minutes from Banff and noticeably cheaper.', s: 'Turquoise lakes and peaks in the heart of the Rockies.',
  }),
  place({
    id: 'vancouver', city: 'Vancouver', country: 'Canada', ap: 'YVR', at: [49.28, -123.12], r: 'northAmerica',
    l: ['city', 'mountains', 'beach'], i: [2, 2, 1, 2, 2, 3, 2, 2, 3], best: [JUN, JUL, AUG, SEP], ok: [MAY, OCT, JAN, FEB], c: [190, 45, 10],
    ex: [['Capilano suspension bridge', 50, 'adventure', 3], ['Whistler day trip', 110, 'adventure', 10], ['Whale watching', 120, 'relaxing', 4, [APR, MAY, JUN, JUL, AUG, SEP, OCT]]],
    s: 'Ocean, forest and ski slopes next to one city.',
  }),
  place({
    id: 'mexicocity', city: 'Mexico City', country: 'Mexico', ap: 'MEX', at: [19.43, -99.13], r: 'northAmerica',
    l: ['city'], i: [3, 3, 3, 2, 2, 3, 2, 1, 1], best: [MAR, APR, OCT, NOV], ok: [JAN, FEB, MAY, DEC], c: [90, 20, 5],
    fest: [['Día de los Muertos', [OCT, NOV], 'Day of the Dead altars and parade (around 1–2 November).']],
    ex: [['Teotihuacan pyramids', 50, 'sightseeing', 7], ['Xochimilco boats', 30, 'relaxing', 4], ['Taco & mezcal tour', 55, 'culture', 4], ['Frida Kahlo museum', 15, 'culture', 2]],
    s: 'Aztec ruins, murals and one of the world’s great food cities.',
  }),
  place({
    id: 'cancun', city: 'Cancún & Tulum', country: 'Mexico', ap: 'CUN', at: [21.16, -86.85], r: 'northAmerica',
    l: ['beach'], i: [1, 3, 2, 3, 2, 2, 2, 3, 2], best: [DEC, JAN, FEB, MAR, APR], ok: [MAY, NOV], c: [150, 35, 15],
    ex: [['Chichén Itzá day trip', 90, 'sightseeing', 12], ['Cenote swimming', 50, 'adventure', 5], ['Isla Mujeres catamaran', 80, 'relaxing', 7], ['Tulum ruins', 30, 'sightseeing', 4]],
    tip: 'All-inclusive resorts are the norm here and often the best value for families.', s: 'Caribbean beaches, Mayan ruins and swimmable cenotes.',
  }),
  place({
    id: 'costarica', city: 'Costa Rica (Arenal & Manuel Antonio)', country: 'Costa Rica', ap: 'SJO', at: [10.46, -84.7], r: 'northAmerica',
    l: ['beach', 'mountains'], i: [0, 1, 0, 2, 2, 1, 0, 2, 3], best: [DEC, JAN, FEB, MAR, APR], ok: [JUL, AUG, NOV], c: [120, 30, 20],
    ex: [['Zip-lining over the rainforest', 80, 'adventure', 3], ['Arenal hot springs', 60, 'relaxing', 4], ['Wildlife night walk', 35, 'adventure', 2], ['Manuel Antonio park guided', 50, 'sightseeing', 4]],
    s: 'Volcanoes, cloud forests, sloths and two coasts.',
  }),
  place({
    id: 'cuba', city: 'Havana', country: 'Cuba', ap: 'HAV', at: [23.11, -82.37], r: 'northAmerica',
    l: ['city', 'beach'], i: [2, 3, 2, 2, 2, 1, 1, 2, 1], best: [DEC, JAN, FEB, MAR, APR], ok: [NOV, MAY], c: [80, 25, 10],
    ex: [['Classic car city tour', 50, 'sightseeing', 2], ['Viñales valley day', 70, 'sightseeing', 11], ['Salsa lesson & live music', 30, 'culture', 3]],
    tip: 'Bring cash in EUR; foreign cards often do not work.', s: 'Colonial streets, classic cars, salsa and rum.',
  }),

  // ---------------- South America ----------------
  place({
    id: 'rio', city: 'Rio de Janeiro', country: 'Brazil', ap: 'GIG', at: [-22.91, -43.17], r: 'southAmerica',
    l: ['beach', 'city', 'mountains'], i: [1, 3, 2, 3, 1, 2, 2, 2, 2], best: [MAR, APR, MAY, SEP, OCT, NOV], ok: [JAN, FEB, JUN, JUL, AUG, DEC], c: [110, 25, 8],
    fest: [['Rio Carnival', [FEB, MAR], 'The world’s most famous carnival; prices triple.'], ['New Year on Copacabana', [DEC], 'Millions in white on the beach for the fireworks.']],
    ex: [['Christ the Redeemer & Sugarloaf', 70, 'sightseeing', 7], ['Favela community tour', 35, 'culture', 3], ['Ilha Grande day', 70, 'relaxing', 12], ['Hang gliding', 150, 'adventure', 2]],
    s: 'Beaches under granite peaks, samba and Christ the Redeemer.',
  }),
  place({
    id: 'peru', city: 'Cusco & Machu Picchu', country: 'Peru', ap: 'CUZ', at: [-13.53, -71.97], r: 'southAmerica',
    l: ['mountains'], i: [2, 1, 3, 3, 2, 3, 2, 1, 3], best: [MAY, JUN, JUL, AUG, SEP], ok: [APR, OCT], c: [90, 20, 10],
    fest: [['Inti Raymi', [JUN], 'The Inca festival of the sun at Sacsayhuamán (24 June).']],
    ex: [['Machu Picchu by train with guide', 250, 'sightseeing', 14], ['Sacred Valley tour', 50, 'sightseeing', 10], ['Rainbow Mountain hike', 60, 'adventure', 12]],
    tip: 'Machu Picchu entry is capped: book tickets and the train months ahead.', s: 'Inca capital and the lost city in the clouds.',
  }),
  place({
    id: 'buenosaires', city: 'Buenos Aires', country: 'Argentina', ap: 'EZE', at: [-34.6, -58.38], r: 'southAmerica',
    l: ['city'], i: [2, 3, 2, 2, 2, 3, 2, 1, 0], best: [MAR, APR, MAY, OCT, NOV], ok: [SEP, DEC], c: [90, 25, 4],
    ex: [['Tango show & dinner', 80, 'culture', 4], ['Recoleta & La Boca tour', 30, 'sightseeing', 4], ['Estancia gaucho day', 90, 'relaxing', 9], ['Iguazú falls (by air, 2 days)', 400, 'adventure', 48]],
    s: 'Tango, steak, wine and grand European-style boulevards.',
  }),
  place({
    id: 'patagonia', city: 'Patagonia (Torres del Paine & El Calafate)', country: 'Chile / Argentina', ap: 'PUQ', at: [-50.94, -73.41], r: 'southAmerica',
    l: ['mountains', 'lake'], i: [0, 0, 0, 3, 3, 1, 0, 1, 3], best: [DEC, JAN, FEB, MAR], ok: [NOV, APR], c: [180, 45, 30],
    ex: [['Perito Moreno glacier walk', 200, 'adventure', 10], ['Torres del Paine day trek', 120, 'adventure', 12], ['Glacier boat trip', 110, 'relaxing', 6]],
    tip: 'Refugios inside the park book out early for January.', s: 'Granite towers, glaciers and wild windswept lakes.',
  }),
  place({
    id: 'cartagena', city: 'Cartagena', country: 'Colombia', ap: 'CTG', at: [10.39, -75.51], r: 'southAmerica',
    l: ['beach', 'city'], i: [1, 3, 2, 2, 2, 2, 1, 2, 1], best: [DEC, JAN, FEB, MAR, APR], ok: [JUL, AUG], c: [100, 25, 6],
    ex: [['Rosario Islands boat day', 70, 'relaxing', 8], ['Walled-city history walk', 20, 'sightseeing', 3], ['Salsa night in Getsemaní', 25, 'culture', 3]],
    s: 'Colourful walled Caribbean city with island beaches.',
  }),
  place({
    id: 'galapagos', city: 'Galápagos Islands', country: 'Ecuador', ap: 'GPS', at: [-0.74, -90.31], r: 'southAmerica', island: true,
    l: ['island', 'beach'], i: [0, 0, 0, 3, 2, 1, 0, 2, 3], best: [DEC, JAN, FEB, MAR, APR, MAY, JUN], ok: [JUL, AUG, SEP, OCT, NOV], c: [200, 45, 30],
    ex: [['Island-hopping boat tour', 150, 'adventure', 10], ['Snorkelling with sea lions', 100, 'adventure', 5], ['Giant tortoise reserve', 20, 'sightseeing', 3]],
    tip: 'Budget for the national park entry fee (around 200 USD per adult) on arrival.', s: 'Wildlife unlike anywhere else, close enough to touch.',
  }),

  // ---------------- Australia & Pacific ----------------
  place({
    id: 'sydney', city: 'Sydney', country: 'Australia', ap: 'SYD', at: [-33.87, 151.21], r: 'oceania',
    l: ['city', 'beach'], i: [2, 3, 2, 3, 1, 3, 2, 2, 2], best: [SEP, OCT, NOV, MAR, APR], ok: [DEC, JAN, FEB, MAY], c: [180, 45, 12],
    fest: [['New Year’s Eve fireworks', [DEC], 'Harbour Bridge fireworks, among the world’s biggest.'], ['Vivid Sydney', [MAY, JUN], 'Light installations across the harbour.']],
    ex: [['Opera House tour', 30, 'culture', 1], ['Bondi to Coogee walk', 0, 'adventure', 3], ['Blue Mountains day', 100, 'sightseeing', 10], ['Harbour Bridge climb', 200, 'adventure', 3]],
    s: 'Harbour city of beaches, the Opera House and a great food scene.',
  }),
  place({
    id: 'reef', city: 'Cairns (Great Barrier Reef)', country: 'Australia', ap: 'CNS', at: [-16.92, 145.77], r: 'oceania',
    l: ['beach', 'island'], i: [0, 1, 0, 3, 1, 1, 0, 2, 3], best: [JUN, JUL, AUG, SEP, OCT], ok: [MAY, NOV], c: [140, 40, 15],
    ex: [['Outer reef snorkel & dive cruise', 190, 'adventure', 9], ['Daintree rainforest & Cape Tribulation', 160, 'sightseeing', 11], ['Kuranda scenic railway & skyrail', 110, 'relaxing', 7]],
    tip: 'November to May is stinger season: wear a stinger suit in the sea.', s: 'Gateway to the world’s largest coral reef and the oldest rainforest.',
  }),
  place({
    id: 'queenstown', city: 'Queenstown', country: 'New Zealand', ap: 'ZQN', at: [-45.03, 168.66], r: 'oceania',
    l: ['mountains', 'lake'], i: [0, 2, 0, 3, 2, 2, 1, 2, 3], best: [DEC, JAN, FEB, MAR, JUL, AUG], ok: [NOV, APR, JUN, SEP], c: [170, 45, 20],
    ex: [['Milford Sound cruise', 160, 'sightseeing', 12], ['Bungy jump', 170, 'adventure', 3], ['Jet boat on Shotover River', 100, 'adventure', 1], ['Wine tasting in Gibbston', 80, 'relaxing', 5]],
    s: 'Adventure capital of the world, on a lake under the Remarkables.',
  }),
  place({
    id: 'fiji', city: 'Fiji (Mamanuca & Yasawa)', country: 'Fiji', ap: 'NAN', at: [-17.76, 177.44], r: 'oceania', island: true,
    l: ['beach', 'island'], i: [0, 1, 0, 2, 2, 1, 0, 3, 2], best: [MAY, JUN, JUL, AUG, SEP, OCT], ok: [APR, NOV], c: [200, 45, 20],
    ex: [['Island-hopping day cruise', 120, 'relaxing', 8], ['Snorkelling with manta rays', 90, 'adventure', 4, [MAY, JUN, JUL, AUG, SEP, OCT]], ['Village visit & kava ceremony', 40, 'culture', 3]],
    tip: 'Many island resorts include kids’ clubs and let children eat free.', s: 'Palm-fringed islands, reefs and famous Fijian hospitality.',
  }),
  place({
    id: 'borabora', city: 'Bora Bora', country: 'French Polynesia', ap: 'BOB', at: [-16.5, -151.74], r: 'oceania', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 3, 1, 1, 0, 3, 2], best: [MAY, JUN, JUL, AUG, SEP, OCT], ok: [APR, NOV], c: [550, 90, 30],
    ex: [['Lagoon tour with sharks & rays', 120, 'adventure', 4], ['4x4 island safari', 80, 'sightseeing', 3], ['Sunset catamaran', 130, 'relaxing', 2]],
    tip: 'Combine with Moorea or Tahiti nights to bring the average room price down.', s: 'Overwater bungalows in the world’s most famous lagoon.',
  }),
];
