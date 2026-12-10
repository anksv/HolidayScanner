// More European and Mediterranean destinations, in the compact format described in place.js.
// Ids here must not duplicate those in destinations.js or world.js.

import { place, JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC } from './place.js';

export const EUROPE_MORE = [
  // ---------------- Mediterranean islands ----------------
  place({
    id: 'paphos', city: 'Paphos & Troodos', country: 'Cyprus', ap: 'PFO', at: [34.77, 32.42], r: 'europe', island: true,
    l: ['beach', 'island', 'mountains'], i: [2, 1, 3, 2, 2, 2, 1, 3, 2], best: [APR, MAY, JUN, SEP, OCT], ok: [MAR, JUL, AUG, NOV], c: [100, 30, 10],
    fest: [['Kataklysmos', [MAY, JUN], 'Pentecost “festival of the flood” with seafront fairs and water games in the coastal towns.'], ['Limassol Wine Festival', [AUG, SEP], 'Ten days of Cypriot wine tasting in Limassol’s municipal garden, about an hour away.']],
    ex: [['Kato Paphos mosaics & Tombs of the Kings', 10, 'culture', 3], ['Troodos mountains & painted churches', 55, 'culture', 8], ['Akamas peninsula & Blue Lagoon boat', 50, 'relaxing', 6], ['Kourion & Aphrodite’s Rock', 45, 'sightseeing', 5]],
    tip: 'Rent a car: buses to the villages are sparse, and Cyprus drives on the left like the UK.', s: 'Roman mosaics, Aphrodite’s coast and cool painted-church villages in Troodos.',
  }),
  place({
    id: 'ayianapa', city: 'Ayia Napa & Protaras', country: 'Cyprus', ap: 'LCA', at: [34.99, 34.0], r: 'europe', island: true,
    l: ['beach', 'island'], i: [0, 3, 1, 2, 1, 1, 1, 3, 2], best: [MAY, JUN, SEP, OCT], ok: [APR, JUL, AUG], c: [110, 30, 10],
    fest: [['Kataklysmos', [MAY, JUN], 'Pentecost flood festival, biggest on Larnaca’s seafront, 40 minutes away.']],
    ex: [['Cape Greco sea-cave cruise', 30, 'relaxing', 3], ['Sea-kayak & cliff jumping at Cape Greco', 45, 'adventure', 3], ['Nicosia old town & Green Line', 40, 'culture', 7], ['Famagusta & Varosha (north) tour', 55, 'sightseeing', 6]],
    tip: 'Nissi and Fig Tree Bay get packed; Konnos Bay and the Cape Greco coves are quieter.', s: 'Party resort and powder-white beaches beside Cape Greco’s sea caves.',
  }),
  place({
    id: 'gozo', city: 'Gozo', country: 'Malta', ap: 'MLA', at: [36.04, 14.24], r: 'europe', island: true,
    l: ['island', 'beach', 'countryside'], i: [1, 0, 2, 1, 3, 2, 0, 3, 2], best: [APR, MAY, JUN, SEP, OCT], ok: [MAR, JUL, AUG, NOV], c: [90, 30, 8],
    fest: [['Village festas', [JUN, JUL, AUG, SEP], 'Saints’ feasts with brass bands, processions and fireworks in Victoria and the villages.']],
    ex: [['Diving the Blue Hole & Inland Sea', 70, 'adventure', 3], ['Cittadella & Ġgantija temples', 20, 'culture', 3], ['Comino Blue Lagoon boat', 25, 'relaxing', 4], ['Kayak along the Xlendi cliffs', 45, 'adventure', 3]],
    tip: 'The Gozo Channel ferry from Ċirkewwa is paid only on the way back, and costs a few euros.', s: 'Malta’s slow, green sister island of dive sites, temples and farmhouse stays.',
  }),
  place({
    id: 'sicily', city: 'Taormina & Mount Etna', country: 'Italy', ap: 'CTA', at: [37.85, 15.29], r: 'europe', island: true,
    l: ['beach', 'island', 'mountains'], i: [2, 2, 3, 3, 1, 3, 1, 2, 2], best: [MAY, JUN, SEP, OCT], ok: [APR, JUL, AUG, NOV], c: [130, 35, 10],
    fest: [['Feast of Sant’Agata', [FEB], 'Catania’s patron-saint festival (3–5 Feb), one of the world’s largest religious processions.']],
    ex: [['Etna jeep tour & crater walk', 90, 'adventure', 7], ['Teatro Antico & Isola Bella', 20, 'sightseeing', 3], ['Syracuse & Ortigia day trip', 60, 'culture', 9], ['Alcantara gorges', 35, 'relaxing', 4]],
    tip: 'Stay in Giardini Naxos below Taormina and take the bus or cable car up for a fraction of the price.', s: 'Greek-theatre cliff town under smoking Etna, with Sicily’s food on the side.',
  }),
  place({
    id: 'sardinia', city: 'Cagliari & South Sardinia', country: 'Italy', ap: 'CAG', at: [39.22, 9.12], r: 'europe', island: true,
    l: ['beach', 'island', 'city'], i: [2, 1, 2, 1, 3, 2, 1, 3, 2], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [110, 30, 10],
    fest: [['Sant’Efisio', [MAY], 'From 1 May, costumed horsemen and ox-carts escort the saint from Cagliari to Nora.']],
    ex: [['Chia & Tuerredda beaches', 40, 'relaxing', 7], ['Su Nuraxi di Barumini nuraghe', 15, 'culture', 4], ['Villasimius snorkelling boat trip', 55, 'relaxing', 5], ['Sea-kayak at Capo Carbonara', 50, 'adventure', 4]],
    tip: 'Overnight ferries from Genoa or Livorno let you bring your own car; book early for August.', s: 'Caribbean-clear beaches, nuraghe towers and a lively, low-key capital.',
  }),
  place({
    id: 'corsica', city: 'Ajaccio & Corsica', country: 'France', ap: 'AJA', at: [41.93, 8.74], r: 'europe', island: true,
    l: ['beach', 'island', 'mountains'], i: [1, 1, 1, 1, 3, 2, 1, 2, 3], best: [MAY, JUN, SEP], ok: [JUL, AUG, OCT], c: [140, 40, 15],
    ex: [['Scandola & Calanques de Piana boat trip', 70, 'sightseeing', 8], ['Bonifacio cliffs & caves boat', 30, 'sightseeing', 2], ['Guided GR20 day stage', 90, 'adventure', 8], ['Lavezzi islands snorkelling', 55, 'relaxing', 6]],
    tip: 'You need a car, and the winding mountain roads take far longer than the map suggests.', s: 'Mountains plunging into the sea: wild coves, hiking and Napoleon’s home town.',
  }),
  place({
    id: 'mykonos', city: 'Mykonos', country: 'Greece', ap: 'JMK', at: [37.45, 25.33], r: 'europe', island: true,
    l: ['beach', 'island'], i: [1, 3, 1, 3, 0, 2, 2, 2, 1], best: [JUN, SEP], ok: [MAY, JUL, AUG, OCT], c: [280, 60, 15],
    ex: [['Delos archaeological site', 55, 'culture', 4], ['Beach-club day at Psarou', 80, 'relaxing', 6], ['Sunset sailing cruise', 110, 'relaxing', 5]],
    tip: 'Hotel prices roughly halve in early June and late September compared with July–August.', s: 'Whitewashed party island of beach clubs, windmills and the ruins of Delos.',
  }),
  place({
    id: 'rhodes', city: 'Rhodes', country: 'Greece', ap: 'RHO', at: [36.43, 28.22], r: 'europe', island: true,
    l: ['beach', 'island', 'city'], i: [2, 2, 3, 2, 1, 2, 2, 3, 1], best: [MAY, JUN, SEP, OCT], ok: [APR, JUL, AUG], c: [110, 35, 10],
    ex: [['Lindos acropolis & village', 45, 'sightseeing', 6], ['Palace of the Grand Master & Old Town', 25, 'culture', 3], ['Symi island boat trip', 50, 'relaxing', 9], ['Valley of the Butterflies', 10, 'sightseeing', 2, [JUN, JUL, AUG, SEP]]],
    tip: 'Base yourself near Rhodes Old Town and use the cheap KTEL buses to Lindos.', s: 'Medieval knights’ walled city, Lindos acropolis and long sunny beaches.',
  }),
  place({
    id: 'corfu', city: 'Corfu', country: 'Greece', ap: 'CFU', at: [39.62, 19.92], r: 'europe', island: true,
    l: ['beach', 'island', 'city'], i: [2, 2, 2, 2, 1, 2, 1, 3, 1], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [110, 35, 10],
    fest: [['Orthodox Easter', [APR, MAY], 'Corfu Town’s famous Easter: processions and pots smashed from balconies on Holy Saturday.']],
    ex: [['Paleokastritsa caves boat', 25, 'relaxing', 3], ['Achilleion palace', 12, 'culture', 2], ['Paxos & Antipaxos boat trip', 45, 'relaxing', 9], ['Mount Pantokrator hike', 40, 'adventure', 5]],
    tip: 'The north-west coast (Paleokastritsa, Agios Georgios) is calmer and better value than the southern party strips.', s: 'Venetian old town, cricket on the green and cypress-lined coves.',
  }),
  place({
    id: 'naxos', city: 'Naxos & Paros', country: 'Greece', ap: 'JNX', at: [37.1, 25.38], r: 'europe', island: true,
    l: ['beach', 'island', 'mountains'], i: [1, 1, 2, 1, 3, 3, 1, 3, 2], best: [MAY, JUN, SEP], ok: [JUL, AUG, OCT], c: [100, 30, 10],
    ex: [['Ferry hop to Paros & Naoussa', 30, 'sightseeing', 10], ['Mountain villages & kitron distillery', 45, 'culture', 6], ['Windsurf or kite lesson at Mikri Vigla', 60, 'adventure', 2], ['Small Cyclades sailing trip (Koufonisia)', 80, 'relaxing', 9]],
    tip: 'Most visitors fly to Athens or Mykonos and take the ferry; Naxos is cheaper than both Paros and Mykonos.', s: 'Big, green Cycladic island of long beaches, marble villages and farm food.',
  }),
  place({
    id: 'ibiza', city: 'Ibiza', country: 'Spain', ap: 'IBZ', at: [38.91, 1.43], r: 'europe', island: true,
    l: ['beach', 'island'], i: [1, 3, 2, 3, 1, 2, 1, 2, 1], best: [JUN, SEP], ok: [MAY, JUL, AUG, OCT], c: [200, 50, 15],
    fest: [['Club opening & closing parties', [MAY, OCT], 'The superclub season opens in late May and closes in early October.']],
    ex: [['Formentera by ferry', 60, 'relaxing', 9], ['Dalt Vila old-town walk', 15, 'culture', 2], ['Sea-kayak below Es Vedrà', 50, 'adventure', 3], ['Las Dalias hippy market', 10, 'sightseeing', 3]],
    tip: 'North-coast villages like Portinatx and Sant Joan are calmer and cheaper than Sant Antoni.', s: 'Superclubs, sunset bars, quiet north-coast coves and a UNESCO old town.',
  }),
  place({
    id: 'menorca', city: 'Menorca', country: 'Spain', ap: 'MAH', at: [39.89, 4.26], r: 'europe', island: true,
    l: ['beach', 'island', 'countryside'], i: [1, 1, 2, 1, 3, 2, 1, 3, 2], best: [MAY, JUN, SEP], ok: [JUL, AUG, OCT], c: [130, 35, 12],
    fest: [['Festes de Sant Joan', [JUN], 'Ciutadella’s 23–24 June horseback festival, with horses rearing among the crowds.']],
    ex: [['South-coast coves boat trip', 50, 'relaxing', 5], ['Kayak to Cala Turqueta', 45, 'adventure', 3], ['Ciutadella & Talayotic sites', 15, 'culture', 4], ['Cova d’en Xoroi cliff caves', 25, 'relaxing', 2]],
    tip: 'Rent a car and reach the famous south-coast coves before 10 am; the car parks fill fast.', s: 'Calm UNESCO biosphere island of pine-fringed coves and stone-age monuments.',
  }),

  // ---------------- Adriatic & Balkans ----------------
  place({
    id: 'split', city: 'Split & Hvar', country: 'Croatia', ap: 'SPU', at: [43.51, 16.44], r: 'europe',
    l: ['beach', 'city', 'island'], i: [2, 3, 3, 2, 1, 2, 1, 2, 2], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [120, 35, 10],
    fest: [['Ultra Europe', [JUL], 'Three-day electronic music festival at Split’s Poljud stadium.']],
    ex: [['Diocletian’s Palace walk', 25, 'culture', 2], ['Hvar & Pakleni islands speedboat', 80, 'relaxing', 9], ['Blue Cave & five islands', 120, 'sightseeing', 10], ['Cetina river rafting', 40, 'adventure', 4]],
    tip: 'The Jadrolinija catamaran to Hvar costs a fraction of an organised tour.', s: 'A Roman palace that became a town, plus island-hopping to glamorous Hvar.',
  }),
  place({
    id: 'kotor', city: 'Kotor', country: 'Montenegro', ap: 'TIV', at: [42.42, 18.77], r: 'europe',
    l: ['mountains', 'city', 'beach'], i: [1, 1, 3, 2, 2, 2, 1, 2, 2], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [90, 25, 6],
    fest: [['Boka Night', [AUG], 'Decorated boats parade across the bay, followed by fireworks.']],
    ex: [['City walls & San Giovanni fortress climb', 15, 'adventure', 2], ['Perast & Our Lady of the Rocks boat', 25, 'sightseeing', 3], ['Lovćen & Njeguši day trip', 50, 'culture', 6], ['Blue Cave speedboat', 50, 'relaxing', 4]],
    tip: 'Check the cruise-ship calendar: days without a ship in port are far less crowded.', s: 'Medieval walled town at the end of a fjord-like Adriatic bay.',
  }),
  place({
    id: 'ksamil', city: 'Ksamil (Albanian Riviera)', country: 'Albania', ap: 'CFU', at: [39.77, 20.0], r: 'europe',
    l: ['beach'], i: [0, 1, 2, 1, 3, 2, 0, 3, 1], best: [JUN, SEP], ok: [MAY, JUL, AUG, OCT], c: [70, 20, 6],
    ex: [['Butrint ancient city', 12, 'culture', 3], ['Blue Eye spring', 10, 'sightseeing', 3], ['Boat to the Ksamil islets', 10, 'relaxing', 2], ['Gjirokastër stone town', 40, 'sightseeing', 8]],
    tip: 'Fly into Corfu and take the 30-minute fast ferry to Sarandë; it is often cheaper than flying to Tirana.', s: 'Ionian turquoise for half the price, next to the ruins of Butrint.',
  }),
  place({
    id: 'ohrid', city: 'Lake Ohrid', country: 'North Macedonia', ap: 'OHD', at: [41.12, 20.8], r: 'europe',
    l: ['lake', 'city', 'mountains'], i: [1, 1, 3, 1, 3, 2, 0, 3, 1], best: [JUN, SEP], ok: [MAY, JUL, AUG, OCT], c: [60, 20, 5],
    fest: [['Ohrid Summer Festival', [JUL, AUG], 'Classical music, opera and theatre in churches and the ancient theatre.']],
    ex: [['St John at Kaneo & Samuel’s Fortress', 5, 'sightseeing', 3], ['Boat to St Naum monastery & springs', 15, 'relaxing', 5], ['Galičica national park hike', 30, 'adventure', 6]],
    tip: 'One of Europe’s cheapest lake holidays; St Naum is also reachable by local bus.', s: 'UNESCO lake town of Byzantine churches above one of Europe’s oldest lakes.',
  }),

  // ---------------- Mainland Mediterranean ----------------
  place({
    id: 'lakecomo', city: 'Lake Como (Bellagio & Varenna)', country: 'Italy', ap: 'MXP', at: [45.99, 9.26], r: 'europe',
    l: ['lake', 'mountains', 'countryside'], i: [1, 1, 2, 3, 1, 2, 1, 3, 1], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [190, 45, 12],
    ex: [['Villa del Balbianello & Villa Carlotta', 30, 'culture', 4], ['Ferry hop Bellagio–Varenna–Menaggio', 20, 'sightseeing', 6], ['Kayak or SUP on the lake', 30, 'adventure', 2], ['Sunset aperitivo boat', 70, 'relaxing', 2]],
    tip: 'Stay in Varenna and take the direct train from Milan rather than driving the narrow lake roads.', s: 'Villas, gardens and ferries on an Alpine lake an hour from Milan.',
  }),
  place({
    id: 'provence', city: 'Avignon & Provence', country: 'France', ap: 'MRS', at: [43.95, 4.81], r: 'europe',
    l: ['countryside', 'city'], i: [2, 1, 3, 2, 2, 3, 2, 3, 1], best: [MAY, JUN, JUL, SEP], ok: [APR, AUG, OCT], c: [140, 45, 15],
    fest: [['Festival d’Avignon', [JUL], 'One of the world’s great theatre festivals, with a huge fringe.'], ['Lavender festival, Valensole', [JUL], 'Mid-July celebration as the lavender plateau peaks.']],
    ex: [['Valensole & Sénanque lavender fields', 70, 'sightseeing', 9, [JUN, JUL]], ['Pont du Gard', 15, 'sightseeing', 3], ['Luberon hill villages (Gordes, Roussillon)', 60, 'sightseeing', 8], ['Châteauneuf-du-Pape wine tasting', 60, 'culture', 4]],
    tip: 'Plan village days around market days, such as L’Isle-sur-la-Sorgue’s Sunday market.', s: 'Papal palace, lavender plateaus, Roman ruins and market towns.',
  }),
  place({
    id: 'nice', city: 'Nice & Monaco', country: 'France', ap: 'NCE', at: [43.7, 7.27], r: 'europe',
    l: ['beach', 'city'], i: [2, 2, 2, 3, 1, 2, 3, 2, 1], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG, OCT], c: [200, 50, 10],
    fest: [['Nice Carnival', [FEB], 'Two weeks of parades and flower battles on the Promenade.'], ['Cannes Film Festival', [MAY], 'The world’s most famous film festival, 30 minutes along the coast.'], ['Monaco Grand Prix', [MAY, JUN], 'Formula 1 on the streets of Monte Carlo; hotel prices soar.']],
    ex: [['Monaco & Èze village', 60, 'sightseeing', 6], ['Cannes & Antibes', 40, 'sightseeing', 7], ['Matisse & Chagall museums', 15, 'culture', 3], ['Sea-kayak to Villefranche', 45, 'adventure', 3]],
    tip: 'Cheap regional trains and buses link the whole coast from Cannes to Menton; stay in Nice, not Monaco.', s: 'Azure-coast promenades, Monaco glamour and hilltop villages.',
  }),
  place({
    id: 'granada', city: 'Granada', country: 'Spain', ap: 'GRX', at: [37.18, -3.6], r: 'europe',
    l: ['city', 'mountains'], i: [2, 2, 3, 3, 1, 3, 1, 1, 1], best: [APR, MAY, OCT], ok: [JAN, FEB, MAR, JUN, SEP, NOV, DEC], c: [100, 30, 5],
    fest: [['Semana Santa', [MAR, APR], 'Holy Week processions through the old town.'], ['Cruces de Mayo', [MAY], 'Flower-decked crosses and street parties on 3 May.']],
    ex: [['Alhambra & Generalife', 20, 'culture', 3], ['Flamenco in a Sacromonte cave', 35, 'culture', 1], ['Albaicín & Mirador de San Nicolás walk', 15, 'sightseeing', 2], ['Sierra Nevada skiing', 60, 'adventure', 7, [DEC, JAN, FEB, MAR]]],
    tip: 'Book Alhambra tickets weeks ahead; most bars still serve a free tapa with each drink.', s: 'The Alhambra, the Moorish lanes of the Albaicín and free tapas with every drink.',
  }),

  // ---------------- Alps ----------------
  place({
    id: 'salzburg', city: 'Salzburg & Hallstatt', country: 'Austria', ap: 'SZG', at: [47.8, 13.04], r: 'europe',
    l: ['city', 'lake', 'mountains'], i: [3, 1, 3, 3, 1, 2, 2, 2, 1], best: [MAY, JUN, SEP, DEC], ok: [JAN, FEB, APR, JUL, AUG, OCT], c: [150, 40, 10],
    fest: [['Salzburg Festival', [JUL, AUG], 'World-class opera, concerts and drama; book months ahead.'], ['Christmas markets', [DEC], 'Christkindlmarkt on the cathedral and Residenz squares.']],
    ex: [['Hallstatt & Salzkammergut lakes', 70, 'sightseeing', 9], ['Sound of Music tour', 50, 'sightseeing', 4], ['Hohensalzburg fortress & Mozart’s birthplace', 30, 'culture', 3], ['Eagle’s Nest, Berchtesgaden', 60, 'sightseeing', 6, [MAY, JUN, JUL, AUG, SEP, OCT]]],
    tip: 'The Salzburg Card covers the fortress, Mozart houses, most museums and city buses.', s: 'Mozart’s baroque city, with Hallstatt’s lakeside village nearby.',
  }),
  place({
    id: 'zermatt', city: 'Zermatt', country: 'Switzerland', ap: 'ZRH', at: [46.02, 7.75], r: 'europe',
    l: ['mountains'], i: [1, 2, 1, 3, 1, 2, 1, 2, 3], best: [JAN, FEB, MAR, JUL, AUG], ok: [APR, JUN, SEP, DEC], c: [280, 70, 20],
    fest: [['Zermatt Unplugged', [APR], 'Acoustic music festival in tents and mountain huts at the end of ski season.']],
    ex: [['Gornergrat railway', 130, 'sightseeing', 3], ['Matterhorn Glacier Paradise', 120, 'sightseeing', 3], ['Ski pass (one day)', 95, 'adventure', 7, [DEC, JAN, FEB, MAR, APR]], ['Five Lakes Walk from Sunnegga', 35, 'relaxing', 4, [JUL, AUG, SEP]]],
    tip: 'A Swiss Half Fare Card halves the Gornergrat and many lift tickets.', s: 'Car-free Alpine village under the Matterhorn, with year-round glacier skiing.',
  }),

  // ---------------- North & west ----------------
  place({
    id: 'skye', city: 'Scottish Highlands & Isle of Skye', country: 'United Kingdom', ap: 'INV', at: [57.27, -6.21], r: 'europe', island: true,
    l: ['mountains', 'island', 'lake'], i: [1, 0, 2, 2, 2, 1, 0, 2, 3], best: [MAY, JUN, SEP], ok: [APR, JUL, AUG], c: [140, 40, 20],
    fest: [['Skye Highland Games', [AUG], 'Piping, dancing and heavy events in Portree in early August.']],
    ex: [['Old Man of Storr & Quiraing guided day', 60, 'adventure', 8], ['Eilean Donan Castle', 15, 'sightseeing', 1], ['Talisker distillery tour', 25, 'culture', 1], ['Loch Ness & Urquhart Castle cruise', 40, 'sightseeing', 3]],
    tip: 'Skye’s beds sell out by spring; book early, and pack midge repellent for summer.', s: 'Lochs, castles and the jagged ridges and fairy pools of Skye.',
  }),
  place({
    id: 'ireland', city: 'Dublin & West Coast', country: 'Ireland', ap: 'DUB', at: [53.35, -6.26], r: 'europe', island: true,
    l: ['city', 'countryside'], i: [2, 3, 2, 2, 1, 2, 2, 1, 2], best: [MAY, JUN, JUL, AUG, SEP], ok: [MAR, APR, OCT], c: [170, 45, 12],
    fest: [['St Patrick’s Festival', [MAR], 'Parade and five days of music and céilís around 17 March.'], ['Bloomsday', [JUN], 'Joyce fans in Edwardian dress retrace Ulysses on 16 June.']],
    ex: [['Cliffs of Moher & the Burren', 70, 'sightseeing', 12], ['Guinness Storehouse', 30, 'culture', 2], ['Book of Kells at Trinity College', 20, 'culture', 2], ['Wicklow mountains & Glendalough', 40, 'sightseeing', 8]],
    tip: 'For the west, rent a car and base in Galway or Doolin rather than doing a 12-hour day trip from Dublin.', s: 'Pubs, literary Dublin and wild Atlantic cliffs on the west coast.',
  }),
  place({
    id: 'lofoten', city: 'Lofoten Islands', country: 'Norway', ap: 'LKN', at: [68.15, 13.61], r: 'europe', island: true,
    l: ['island', 'mountains', 'beach'], i: [1, 0, 1, 2, 3, 2, 0, 2, 3], best: [JUN, JUL, AUG], ok: [FEB, MAR, SEP], c: [180, 50, 20],
    ex: [['Reinebringen summit hike', 0, 'adventure', 4, [JUN, JUL, AUG, SEP]], ['Trollfjord sea-eagle boat safari', 90, 'sightseeing', 3], ['Northern lights photo tour', 120, 'sightseeing', 4, [SEP, OCT, NOV, DEC, JAN, FEB, MAR]], ['Arctic surf lesson at Unstad', 110, 'adventure', 3]],
    tip: 'Self-catering rorbu fishing cabins and supermarket food halve the cost of a famously pricey trip.', s: 'Arctic peaks rising from white beaches; midnight sun or northern lights.',
  }),
  place({
    id: 'stockholm', city: 'Stockholm', country: 'Sweden', ap: 'ARN', at: [59.33, 18.07], r: 'europe',
    l: ['city', 'island'], i: [3, 2, 2, 2, 1, 2, 2, 2, 1], best: [MAY, JUN, JUL, AUG], ok: [SEP, DEC], c: [170, 50, 10],
    fest: [['Midsummer', [JUN], 'Maypole dancing, herring and flower crowns, best at Skansen or in the archipelago.'], ['St Lucia Day', [DEC], 'Candlelit processions on 13 December.']],
    ex: [['Vasa Museum', 20, 'culture', 2], ['Gamla Stan & Royal Palace', 20, 'sightseeing', 3], ['Archipelago boat to Vaxholm or Sandhamn', 30, 'relaxing', 6], ['Archipelago kayaking', 70, 'adventure', 5, [JUN, JUL, AUG]]],
    tip: 'An SL travel card also covers the commuter ferries to Djurgården and the inner archipelago.', s: 'Capital on 14 islands with a 30,000-island archipelago on its doorstep.',
  }),
  place({
    id: 'bruges', city: 'Bruges', country: 'Belgium', ap: 'BRU', at: [51.21, 3.22], r: 'europe',
    l: ['city'], i: [2, 1, 3, 2, 1, 3, 2, 2, 0], best: [APR, MAY, JUN, SEP, DEC], ok: [MAR, JUL, AUG, OCT], c: [140, 45, 5],
    fest: [['Procession of the Holy Blood', [MAY], 'UNESCO-listed medieval pageant on Ascension Day.'], ['Christmas market', [DEC], 'Markt and Simon Stevinplein squares, with an ice rink.']],
    ex: [['Canal boat tour', 15, 'relaxing', 1], ['Belfry climb', 15, 'sightseeing', 1], ['Brewery tour & chocolate tasting', 30, 'culture', 3], ['Ghent day trip', 15, 'sightseeing', 6]],
    tip: 'Stay the night: the day-trippers leave by early evening and the canals empty out.', s: 'Canal-laced medieval town of belfries, chocolate and Belgian beer.',
  }),

  // ---------------- Türkiye ----------------
  place({
    id: 'cappadocia', city: 'Göreme (Cappadocia)', country: 'Türkiye', ap: 'NAV', at: [38.64, 34.83], r: 'europe',
    l: ['countryside', 'desert'], i: [1, 0, 2, 3, 2, 2, 1, 2, 3], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, JUL, AUG, NOV], c: [90, 25, 10],
    ex: [['Sunrise hot-air balloon flight', 220, 'adventure', 3], ['Göreme Open-Air Museum', 20, 'culture', 2], ['Derinkuyu underground city & Ihlara valley', 50, 'sightseeing', 8], ['Sunset ATV ride', 40, 'adventure', 2]],
    tip: 'Balloons are often grounded by wind; book for your first morning so you can rebook.', s: 'Fairy-chimney valleys, cave hotels and sunrise balloon flights.',
  }),
];
