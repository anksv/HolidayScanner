// Destinations across India, in the compact form that `place()` expands into the same shape as
// the entries in destinations.js. Goa, Kerala (destinations.js), Rajasthan and Ladakh (world.js)
// live elsewhere and are not repeated here. Same conventions: EUR, comfort-level prices,
// interests 0–3.
//
//   i:  [museums, nightlife, monuments, famous, hiddenGems, food, shopping, relaxing, adventure]
//   c:  [hotel per room-night, food per adult-day, local transport per adult-day]
//   ex: [name, price per adult, kind, hours, months-available?]
//   fest: [name, months, note]

import { place, JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC } from './place.js';

export const INDIA = [
  // North: plains and Himalaya
  place({
    id: 'varanasi', city: 'Varanasi', country: 'India', ap: 'VNS', at: [25.32, 83.01], r: 'asia',
    l: ['city'], i: [1, 1, 3, 3, 1, 3, 2, 1, 0], best: [OCT, NOV, DEC, JAN, FEB], ok: [MAR, SEP], c: [50, 12, 6],
    fest: [['Dev Deepawali', [NOV], 'Ghats lit with a million oil lamps on Kartik Purnima.']],
    ex: [['Sunrise boat along the ghats', 8, 'sightseeing', 2], ['Ganga Aarti at Dashashwamedh Ghat', 5, 'culture', 2], ['Sarnath Buddhist site', 15, 'culture', 4], ['Old city street-food walk', 20, 'culture', 3]],
    tip: 'Watch the evening aarti from a boat: cheaper than a rooftop seat and closer.', s: 'Ancient pilgrimage city of ghats, cremation fires and evening aarti on the Ganges.',
  }),
  place({
    id: 'rishikesh', city: 'Rishikesh & Haridwar', country: 'India', ap: 'DED', at: [30.09, 78.27], r: 'asia',
    l: ['mountains'], i: [0, 1, 2, 2, 1, 1, 1, 3, 3], best: [OCT, NOV, MAR, APR], ok: [FEB, MAY, SEP, DEC], c: [45, 10, 6],
    fest: [['International Yoga Festival', [MAR], 'A week of classes and talks at the ashrams by the river.']],
    ex: [['White-water rafting on the Ganges', 20, 'adventure', 3, [OCT, NOV, DEC, JAN, FEB, MAR, APR, MAY, JUN]], ['Har Ki Pauri evening aarti, Haridwar', 10, 'culture', 4], ['Drop-in yoga & meditation class', 8, 'relaxing', 2], ['Bungee jump at Mohan Chatti', 45, 'adventure', 4]],
    tip: 'Ashram stays include meals and yoga classes for less than a hotel room.', s: 'Yoga capital on the Ganges with rafting, ashrams and the aarti at Haridwar.',
  }),
  place({
    id: 'manali', city: 'Manali', country: 'India', ap: 'KUU', at: [32.24, 77.19], r: 'asia',
    l: ['mountains'], i: [0, 2, 1, 2, 1, 1, 1, 2, 3], best: [MAY, JUN, SEP, OCT], ok: [MAR, APR, NOV, DEC, JAN, FEB], c: [50, 12, 12],
    fest: [['Kullu Dussehra', [OCT], 'Week-long fair with valley deities paraded through Kullu.']],
    ex: [['Atal Tunnel, Sissu & Rohtang Pass', 40, 'sightseeing', 8, [MAY, JUN, JUL, AUG, SEP, OCT]], ['Paragliding at Solang Valley', 30, 'adventure', 2], ['Old Manali & Hadimba temple', 5, 'culture', 3], ['Kasol & Parvati Valley day trip', 35, 'sightseeing', 9]],
    tip: 'Rohtang Pass needs an online permit per vehicle; book it a few days ahead.', s: 'Himalayan base for snow, paragliding and trips through the Atal Tunnel.',
  }),
  place({
    id: 'dharamshala', city: 'Dharamshala & McLeod Ganj', country: 'India', ap: 'DHM', at: [32.24, 76.32], r: 'asia',
    l: ['mountains'], i: [1, 1, 2, 2, 2, 2, 1, 3, 2], best: [MAR, APR, MAY, OCT, NOV], ok: [JUN, SEP, DEC], c: [40, 10, 8],
    ex: [['Triund ridge trek', 15, 'adventure', 7, [MAR, APR, MAY, JUN, SEP, OCT, NOV]], ['Tsuglagkhang temple & Tibet Museum', 3, 'culture', 2], ['Paragliding at Bir Billing', 35, 'adventure', 4, [MAR, APR, MAY, OCT, NOV]], ['Norbulingka Institute', 5, 'culture', 2]],
    tip: 'Shared taxis and the Dharamshala ropeway beat private cabs on the steep road up.', s: 'Seat of the Dalai Lama: Tibetan monasteries, cafés and the Triund trek.',
  }),
  place({
    id: 'spiti', city: 'Spiti Valley (Kaza)', country: 'India', ap: 'KUU', at: [32.23, 78.07], r: 'asia',
    l: ['mountains', 'desert'], i: [0, 0, 2, 0, 3, 0, 0, 1, 3], best: [JUN, JUL, AUG, SEP], ok: [OCT], c: [40, 12, 25],
    ex: [['Key Monastery & Kibber village', 25, 'culture', 5], ['Chandratal Lake', 60, 'adventure', 10, [JUN, JUL, AUG, SEP]], ['Langza, Hikkim & Komic villages', 30, 'sightseeing', 5], ['Pin Valley', 40, 'sightseeing', 8]],
    tip: 'Carry cash and enter via Shimla and Kinnaur to acclimatise gradually; ATMs are scarce.', s: 'Remote cold desert of cliff-top monasteries, fossil villages and empty roads.',
  }),
  place({
    id: 'kashmir', city: 'Srinagar & Gulmarg', country: 'India', ap: 'SXR', at: [34.08, 74.80], r: 'asia',
    l: ['mountains', 'lake'], i: [1, 0, 2, 2, 1, 3, 3, 3, 2], best: [APR, MAY, JUN, SEP, OCT], ok: [MAR, JUL, AUG, DEC, JAN, FEB], c: [60, 15, 12],
    fest: [['Tulip Festival', [APR], 'Asia’s largest tulip garden in bloom above Dal Lake.']],
    ex: [['Shikara ride on Dal Lake', 10, 'relaxing', 2], ['Gulmarg Gondola to Apharwat', 25, 'sightseeing', 6], ['Skiing day at Gulmarg', 50, 'adventure', 6, [JAN, FEB, MAR]], ['Pahalgam day trip', 40, 'sightseeing', 10]],
    tip: 'Houseboat rates usually include breakfast and dinner; compare before booking a hotel.', s: 'Houseboats on Dal Lake, Mughal gardens and Gulmarg’s snowy slopes.',
  }),
  place({
    id: 'amritsar', city: 'Amritsar', country: 'India', ap: 'ATQ', at: [31.63, 74.87], r: 'asia',
    l: ['city'], i: [1, 0, 3, 2, 1, 3, 2, 1, 0], best: [OCT, NOV, FEB, MAR], ok: [DEC, JAN, APR], c: [45, 10, 6],
    fest: [['Baisakhi', [APR], 'Punjabi harvest and Sikh new year, centred on the Golden Temple.']],
    ex: [['Golden Temple at night & langar kitchen', 2, 'culture', 3], ['Wagah border ceremony', 15, 'culture', 4], ['Partition Museum', 3, 'culture', 2], ['Punjabi food walk', 15, 'culture', 3]],
    tip: 'The Golden Temple’s langar serves free meals to everyone, around the clock.', s: 'The Golden Temple, its free community kitchen and the Wagah border ceremony.',
  }),
  place({
    id: 'delhi', city: 'Delhi', country: 'India', ap: 'DEL', at: [28.61, 77.21], r: 'asia',
    l: ['city'], i: [3, 2, 3, 3, 1, 3, 3, 0, 0], best: [OCT, FEB, MAR], ok: [NOV, DEC, JAN, APR], c: [80, 15, 8],
    fest: [['Republic Day Parade', [JAN], 'Military and cultural parade down Kartavya Path on 26 January.']],
    ex: [['Old Delhi rickshaw & food tour', 25, 'culture', 4], ['Humayun’s Tomb & Qutub Minar', 15, 'sightseeing', 5], ['Akshardham temple', 5, 'culture', 3], ['Lodhi Garden & Hauz Khas walk', 5, 'relaxing', 3]],
    tip: 'The metro reaches most sights cheaply; check air quality before travelling in Nov–Jan.', s: 'Mughal monuments, Old Delhi bazaars and Lutyens’ boulevards.',
  }),
  place({
    id: 'corbett', city: 'Jim Corbett National Park', country: 'India', ap: 'PGH', at: [29.53, 78.77], r: 'asia',
    l: ['countryside'], i: [0, 0, 0, 2, 1, 1, 0, 2, 3], best: [FEB, MAR, APR, MAY], ok: [NOV, DEC, JAN, JUN, OCT], c: [80, 15, 15],
    ex: [['Jeep safari (Bijrani or Jhirna zone)', 45, 'adventure', 4], ['Dhikala forest lodge overnight', 120, 'adventure', 24, [NOV, DEC, JAN, FEB, MAR, APR, MAY, JUN]], ['Garjiya temple & Kosi river', 5, 'relaxing', 2], ['Corbett Museum, Kaladhungi', 2, 'culture', 1]],
    tip: 'Book safari permits on the official park website as soon as dates open.', s: 'India’s oldest national park, with tiger safaris in the Himalayan foothills.',
  }),
  // Central and west
  place({
    id: 'khajuraho', city: 'Khajuraho & Orchha', country: 'India', ap: 'HJR', at: [24.85, 79.93], r: 'asia',
    l: ['countryside'], i: [1, 0, 3, 2, 2, 1, 1, 2, 1], best: [OCT, NOV, DEC, JAN, FEB, MAR], ok: [SEP], c: [45, 10, 10],
    fest: [['Khajuraho Dance Festival', [FEB], 'Classical dance performed against the lit western temples.']],
    ex: [['Western group of temples', 10, 'sightseeing', 3], ['Orchha forts & riverside cenotaphs', 40, 'sightseeing', 10], ['Panna tiger reserve safari', 50, 'adventure', 5, [OCT, NOV, DEC, JAN, FEB, MAR, APR, MAY, JUN]], ['Light & sound show', 5, 'culture', 1]],
    s: 'Carved medieval temples of Khajuraho and the riverside palaces of Orchha.',
  }),
  place({
    id: 'ranthambore', city: 'Ranthambore', country: 'India', ap: 'JAI', at: [26.02, 76.50], r: 'asia',
    l: ['countryside'], i: [0, 0, 2, 2, 1, 1, 0, 2, 3], best: [OCT, NOV, MAR, APR], ok: [DEC, JAN, FEB, MAY, JUN], c: [90, 15, 10],
    ex: [['Jeep (gypsy) tiger safari', 40, 'adventure', 3, [OCT, NOV, DEC, JAN, FEB, MAR, APR, MAY, JUN]], ['Canter safari', 20, 'adventure', 3, [OCT, NOV, DEC, JAN, FEB, MAR, APR, MAY, JUN]], ['Ranthambore Fort & Ganesh temple', 3, 'sightseeing', 3]],
    tip: 'Gypsy seats sell out first: book on the official forest site well ahead.', s: 'Tiger reserve around a 10th-century hilltop fort.',
  }),
  place({
    id: 'kutch', city: 'Rann of Kutch (Bhuj)', country: 'India', ap: 'BHJ', at: [23.25, 69.67], r: 'asia',
    l: ['desert', 'countryside'], i: [1, 0, 1, 1, 3, 1, 2, 2, 1], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [70, 12, 15],
    fest: [['Rann Utsav', [NOV, DEC, JAN, FEB], 'Tent city with folk music and full-moon nights on the salt flats.']],
    ex: [['White Rann at sunset', 15, 'sightseeing', 5, [NOV, DEC, JAN, FEB, MAR]], ['Craft villages of Bhujodi & Hodka', 25, 'culture', 6], ['Dholavira Harappan site', 60, 'culture', 12], ['Kalo Dungar viewpoint', 20, 'sightseeing', 4]],
    tip: 'The festival tent city is pricey; stay in Bhuj or a village homestay and drive out.', s: 'Vast white salt desert with craft villages and the Rann Utsav tent city.',
  }),
  place({
    id: 'mumbai', city: 'Mumbai', country: 'India', ap: 'BOM', at: [19.08, 72.88], r: 'asia',
    l: ['city', 'beach'], i: [2, 3, 2, 3, 1, 3, 3, 1, 1], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [100, 18, 10],
    fest: [['Ganesh Chaturthi', [AUG, SEP], 'Ten days of street processions ending with idols carried to the sea.']],
    ex: [['Elephanta Caves by ferry', 15, 'sightseeing', 5], ['Dharavi walking tour', 15, 'culture', 3], ['Bollywood studio tour', 50, 'culture', 5], ['Street-food tour', 25, 'culture', 3]],
    tip: 'Local trains are very cheap outside rush hour; hotels outside South Mumbai cost less.', s: 'India’s film and finance capital: colonial architecture, street food and sea fronts.',
  }),
  place({
    id: 'ellora', city: 'Ajanta & Ellora (Aurangabad)', country: 'India', ap: 'IXU', at: [19.88, 75.34], r: 'asia',
    l: ['countryside'], i: [1, 0, 3, 2, 1, 1, 0, 1, 1], best: [NOV, DEC, JAN, FEB], ok: [JUL, AUG, SEP, OCT, MAR], c: [45, 10, 10],
    ex: [['Ajanta caves day trip', 35, 'sightseeing', 10], ['Ellora caves & Kailasa temple', 25, 'sightseeing', 6], ['Daulatabad Fort & Bibi Ka Maqbara', 20, 'sightseeing', 5]],
    tip: 'Ajanta is closed on Mondays and Ellora on Tuesdays; plan the two days around that.', s: 'Rock-cut Buddhist, Hindu and Jain caves, including the vast Kailasa temple.',
  }),
  place({
    id: 'gokarna', city: 'Gokarna', country: 'India', ap: 'GOI', at: [14.55, 74.32], r: 'asia',
    l: ['beach'], i: [0, 1, 1, 1, 3, 1, 0, 3, 2], best: [NOV, DEC, JAN, FEB, MAR], ok: [OCT, APR], c: [35, 10, 6],
    ex: [['Beach trek: Kudle to Paradise beach', 5, 'adventure', 5], ['Mahabaleshwar temple', 2, 'culture', 1], ['Scuba dive at Netrani Island', 80, 'adventure', 10, [NOV, DEC, JAN, FEB, MAR, APR]], ['Yana rock formations', 30, 'sightseeing', 6]],
    s: 'Temple town with quieter beaches linked by cliff paths.',
  }),
  // South
  place({
    id: 'hampi', city: 'Hampi', country: 'India', ap: 'VDY', at: [15.34, 76.46], r: 'asia',
    l: ['countryside'], i: [1, 1, 3, 2, 3, 1, 0, 2, 2], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [35, 10, 8],
    ex: [['Vittala temple & stone chariot', 7, 'sightseeing', 4], ['Coracle ride on the Tungabhadra', 5, 'relaxing', 1], ['Bouldering session', 30, 'adventure', 3], ['Bicycle tour of the royal centre', 10, 'sightseeing', 5]],
    tip: 'Rent a bicycle or moped: the ruins spread over 25 km² and autos charge per stop.', s: 'Boulder-strewn ruins of the Vijayanagara empire’s capital.',
  }),
  place({
    id: 'hyderabad', city: 'Hyderabad', country: 'India', ap: 'HYD', at: [17.39, 78.49], r: 'asia',
    l: ['city'], i: [2, 2, 3, 2, 1, 3, 3, 1, 0], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [60, 12, 8],
    ex: [['Golconda Fort & sound-and-light show', 10, 'sightseeing', 4], ['Charminar & Laad Bazaar walk', 10, 'culture', 3], ['Qutb Shahi tombs', 3, 'sightseeing', 2], ['Ramoji Film City', 25, 'sightseeing', 8]],
    s: 'Qutb Shahi forts and tombs, pearl bazaars and famous biryani.',
  }),
  place({
    id: 'mysuru', city: 'Mysuru & Coorg', country: 'India', ap: 'MYQ', at: [12.30, 76.64], r: 'asia',
    l: ['city', 'mountains', 'countryside'], i: [2, 1, 3, 2, 1, 2, 2, 2, 1], best: [OCT, NOV, DEC, JAN, FEB], ok: [MAR, SEP], c: [50, 12, 10],
    fest: [['Mysuru Dasara', [SEP, OCT], 'Ten days of royal pageantry with the palace lit every night.']],
    ex: [['Mysore Palace', 5, 'sightseeing', 2], ['Coorg coffee-plantation tour', 20, 'culture', 4], ['Dubare elephant camp', 10, 'sightseeing', 3], ['Srirangapatna & Brindavan Gardens', 20, 'sightseeing', 6]],
    tip: 'Sleep in a Coorg plantation homestay; meals are usually included.', s: 'Royal palace city and the coffee-estate hills of Coorg.',
  }),
  place({
    id: 'ooty', city: 'Ooty & Coonoor (Nilgiris)', country: 'India', ap: 'CJB', at: [11.41, 76.70], r: 'asia',
    l: ['mountains', 'lake'], i: [1, 0, 1, 2, 1, 1, 1, 3, 1], best: [FEB, MAR, APR, MAY], ok: [DEC, JAN, JUN, SEP, OCT], c: [50, 12, 10],
    fest: [['Ooty Flower Show', [MAY], 'Annual show in the Government Botanical Garden.']],
    ex: [['Nilgiri Mountain Railway', 10, 'sightseeing', 5], ['Tea factory & Doddabetta Peak', 10, 'sightseeing', 4], ['Boating on Ooty Lake', 3, 'relaxing', 1], ['Mudumalai wildlife safari', 15, 'adventure', 3]],
    tip: 'Book the toy train on IRCTC weeks ahead; first class sells out in May.', s: 'Nilgiri hill station of tea estates and a rack-and-pinion toy train.',
  }),
  place({
    id: 'pondicherry', city: 'Pondicherry & Auroville', country: 'India', ap: 'PNY', at: [11.93, 79.83], r: 'asia',
    l: ['beach', 'city'], i: [1, 1, 1, 2, 2, 3, 1, 3, 1], best: [DEC, JAN, FEB, MAR], ok: [NOV, APR], c: [50, 15, 8],
    ex: [['Auroville & Matrimandir viewing point', 5, 'culture', 4], ['French Quarter heritage walk', 10, 'culture', 2], ['Scuba dive off Pondicherry', 60, 'adventure', 4], ['Paradise Beach by boat', 5, 'relaxing', 4]],
    tip: 'Rent a scooter for Auroville and the beaches; flights are few, Chennai is 3 h by road.', s: 'French-colonial quarter, Auroville and Tamil coastal food.',
  }),
  place({
    id: 'madurai', city: 'Madurai & Tamil temple towns', country: 'India', ap: 'IXM', at: [9.93, 78.12], r: 'asia',
    l: ['city'], i: [1, 0, 3, 2, 2, 2, 2, 1, 0], best: [DEC, JAN, FEB], ok: [NOV, MAR], c: [40, 10, 10],
    fest: [['Pongal', [JAN], 'Tamil harvest festival in mid-January.'], ['Chithirai Festival', [APR, MAY], 'Celestial wedding of Meenakshi, with huge chariot processions.']],
    ex: [['Meenakshi temple & night ceremony', 5, 'culture', 3], ['Rameswaram & Pamban bridge', 45, 'sightseeing', 12], ['Thanjavur Brihadeeswarar temple', 50, 'sightseeing', 12], ['Thirumalai Nayak Palace', 3, 'culture', 2]],
    s: 'Towering Dravidian temples, from Meenakshi in Madurai to Rameswaram.',
  }),
  place({
    id: 'varkala', city: 'Varkala & Kovalam', country: 'India', ap: 'TRV', at: [8.73, 76.71], r: 'asia',
    l: ['beach'], i: [0, 1, 1, 1, 2, 2, 1, 3, 1], best: [DEC, JAN, FEB, MAR], ok: [NOV, APR], c: [45, 12, 8],
    ex: [['Ayurvedic massage', 25, 'relaxing', 2], ['Surf lesson', 25, 'adventure', 2], ['Kayaking in Kappil backwaters', 15, 'relaxing', 2], ['Padmanabhaswamy temple & Trivandrum', 20, 'culture', 6]],
    tip: 'Many cliff-top guesthouses close in the monsoon; the season runs Nov–Apr.', s: 'Laid-back cliff-top beach town with Ayurveda and surfing.',
  }),
  place({
    id: 'andaman', city: 'Havelock & Port Blair (Andaman)', country: 'India', ap: 'IXZ', at: [11.97, 92.99], r: 'asia', island: true,
    l: ['beach', 'island'], i: [1, 0, 1, 2, 2, 1, 0, 3, 3], best: [NOV, DEC, JAN, FEB, MAR, APR], ok: [OCT, MAY], c: [80, 15, 15],
    ex: [['Scuba dive off Havelock (Swaraj Dweep)', 70, 'adventure', 4], ['Radhanagar Beach', 5, 'relaxing', 4], ['Cellular Jail light & sound show', 5, 'culture', 2], ['Neil Island day trip', 40, 'sightseeing', 10]],
    tip: 'Book the Port Blair–Havelock ferry ahead in peak season; seats sell out.', s: 'Turquoise water, coral reefs and Radhanagar beach in the Bay of Bengal.',
  }),
  place({
    id: 'lakshadweep', city: 'Agatti & Bangaram (Lakshadweep)', country: 'India', ap: 'AGX', at: [10.82, 72.18], r: 'asia', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 1, 3, 1, 0, 3, 2], best: [NOV, DEC, JAN, FEB, MAR, APR], ok: [OCT, MAY], c: [120, 20, 10],
    ex: [['Snorkelling in Agatti lagoon', 25, 'adventure', 3], ['Scuba dive', 70, 'adventure', 3], ['Lagoon kayaking', 15, 'relaxing', 2], ['Bangaram island day trip', 60, 'sightseeing', 8]],
    tip: 'An entry permit is required; book the trip and permit together through a licensed operator.', s: 'Remote coral atolls with lagoons, reached by permit and small flights.',
  }),
  // East and north-east
  place({
    id: 'kolkata', city: 'Kolkata', country: 'India', ap: 'CCU', at: [22.57, 88.36], r: 'asia',
    l: ['city'], i: [3, 2, 2, 2, 2, 3, 2, 1, 0], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [60, 12, 6],
    fest: [['Durga Puja', [SEP, OCT], 'Thousands of art pandals; the city celebrates for five nights.']],
    ex: [['Victoria Memorial & heritage walk', 10, 'culture', 3], ['Kumartuli & flower market at dawn', 10, 'culture', 3], ['Bengali food & sweets walk', 20, 'culture', 3], ['Sundarbans two-day boat trip', 120, 'adventure', 36, [OCT, NOV, DEC, JAN, FEB, MAR]]],
    s: 'Colonial-era capital of art, literature, sweets and the Durga Puja.',
  }),
  place({
    id: 'darjeeling', city: 'Darjeeling', country: 'India', ap: 'IXB', at: [27.04, 88.26], r: 'asia',
    l: ['mountains', 'countryside'], i: [1, 1, 1, 2, 1, 2, 1, 3, 1], best: [MAR, APR, MAY, OCT, NOV], ok: [DEC, FEB, JUN, SEP], c: [50, 12, 10],
    ex: [['Tiger Hill sunrise over Kangchenjunga', 8, 'sightseeing', 3], ['Darjeeling Himalayan Railway joy ride', 15, 'sightseeing', 2], ['Tea estate tour & tasting', 10, 'culture', 3], ['Ghoom monastery & Batasia Loop', 10, 'sightseeing', 3]],
    tip: 'Shared jeeps from Bagdogra or Siliguri cost a fraction of a private car.', s: 'Tea-garden hill town with Kangchenjunga views and a UNESCO toy train.',
  }),
  place({
    id: 'sikkim', city: 'Gangtok (Sikkim)', country: 'India', ap: 'IXB', at: [27.33, 88.61], r: 'asia',
    l: ['mountains', 'lake'], i: [1, 1, 1, 1, 3, 1, 1, 2, 3], best: [MAR, APR, MAY, OCT, NOV], ok: [DEC, FEB, JUN, SEP], c: [50, 12, 15],
    ex: [['Tsomgo Lake day trip', 35, 'sightseeing', 8], ['Rumtek Monastery', 15, 'culture', 4], ['North Sikkim: Lachung & Yumthang Valley', 120, 'adventure', 36, [MAR, APR, MAY, JUN, OCT, NOV]], ['Gangtok ropeway & MG Marg', 5, 'relaxing', 2]],
    tip: 'Foreigners need a free Inner Line permit; North Sikkim trips must go through a registered agent.', s: 'Buddhist monasteries, alpine lakes and Kangchenjunga views around tidy Gangtok.',
  }),
  place({
    id: 'meghalaya', city: 'Shillong & Cherrapunji', country: 'India', ap: 'SHL', at: [25.58, 91.89], r: 'asia',
    l: ['mountains', 'countryside', 'lake'], i: [0, 1, 0, 1, 3, 1, 0, 2, 3], best: [OCT, NOV, DEC, JAN, FEB, MAR], ok: [APR, SEP], c: [45, 12, 15],
    ex: [['Double-decker root bridge trek, Nongriat', 15, 'adventure', 6], ['Dawki river & Mawlynnong village', 40, 'sightseeing', 10], ['Nohkalikai Falls & Mawsmai Cave', 30, 'sightseeing', 7], ['Laitlum Canyons', 20, 'sightseeing', 4]],
    tip: 'Flights into Shillong are few; Guwahati (GAU) is a 3 h shared taxi away.', s: 'Living root bridges, waterfalls and clear rivers in the rainiest hills on Earth.',
  }),
  place({
    id: 'kaziranga', city: 'Kaziranga (Assam)', country: 'India', ap: 'JRH', at: [26.58, 93.17], r: 'asia',
    l: ['countryside'], i: [0, 0, 0, 2, 2, 1, 0, 2, 2], best: [NOV, DEC, JAN, FEB, MAR], ok: [APR], c: [60, 15, 15],
    ex: [['Jeep safari in the central range', 40, 'adventure', 3, [NOV, DEC, JAN, FEB, MAR, APR]], ['Tea garden visit', 10, 'culture', 2], ['Majuli river-island day trip', 60, 'culture', 12]],
    tip: 'The park is closed roughly May to October; early-morning safaris see the most rhinos.', s: 'Grasslands home to two-thirds of the world’s one-horned rhinos.',
  }),
  place({
    id: 'kohima', city: 'Kohima (Nagaland)', country: 'India', ap: 'DMU', at: [25.67, 94.11], r: 'asia',
    l: ['mountains', 'countryside'], i: [1, 0, 1, 1, 3, 1, 1, 1, 2], best: [OCT, NOV, DEC, MAR, APR], ok: [JAN, FEB, MAY], c: [45, 12, 15],
    fest: [['Hornbill Festival', [DEC], 'Ten days of Naga tribal dance, food and music at Kisama, 1–10 December.']],
    ex: [['Hornbill Festival day at Kisama', 10, 'culture', 8, [DEC]], ['Dzükou Valley trek', 40, 'adventure', 10], ['Khonoma green village', 25, 'culture', 5], ['Kohima War Cemetery', 2, 'sightseeing', 2]],
    tip: 'Book Hornbill stays months ahead; Kigwema village homestays are walking distance to Kisama.', s: 'Naga hill capital, home to the Hornbill Festival and Dzükou Valley treks.',
  }),
];
