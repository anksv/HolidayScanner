// More of the world's most beautiful places in Asia (outside India), the Middle East, Africa and
// Oceania, in the compact form that `place()` expands. Same conventions as world.js:
// EUR, comfort-level prices, interests 0–3.
//
//   i:  [museums, nightlife, monuments, famous, hiddenGems, food, shopping, relaxing, adventure]
//   c:  [hotel per room-night, food per adult-day, local transport per adult-day]
//   ex: [name, price per adult, kind, hours, months-available?]
//   fest: [name, months, note]

import { place, JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC } from './place.js';

export const MORE = [
  // ---- Asia ----
  place({
    id: 'bhutan', city: 'Paro & Thimphu', country: 'Bhutan', ap: 'PBH', at: [27.43, 89.42], r: 'asia',
    l: ['mountains', 'countryside'], i: [1, 0, 3, 2, 3, 1, 1, 2, 3], best: [MAR, APR, MAY, SEP, OCT, NOV], ok: [FEB, DEC], c: [120, 25, 35],
    fest: [['Paro Tsechu', [MAR, APR], 'Masked cham dances and the unveiling of a giant thangka at dawn.'], ['Thimphu Tsechu', [SEP, OCT], 'The capital’s biggest festival of sacred masked dances.']],
    ex: [['Tiger’s Nest monastery hike', 15, 'adventure', 6], ['Punakha Dzong & Dochula pass', 60, 'culture', 9], ['Thimphu sights & Buddha Dordenma', 30, 'culture', 5]],
    tip: 'A guide and driver are compulsory and a 100 USD per person per night fee is added; budget for it.', s: 'Himalayan kingdom of cliffside monasteries, prayer flags and festivals.',
  }),
  place({
    id: 'luangprabang', city: 'Luang Prabang', country: 'Laos', ap: 'LPQ', at: [19.89, 102.13], r: 'asia',
    l: ['city', 'mountains', 'countryside'], i: [1, 1, 3, 2, 3, 2, 1, 3, 2], best: [NOV, DEC, JAN, FEB], ok: [OCT, MAR], c: [50, 15, 6],
    fest: [['Pi Mai Lao (Lao New Year)', [APR], 'Water fights, sand stupas and processions through the old town.']],
    ex: [['Kuang Si waterfalls', 15, 'sightseeing', 4], ['Mekong boat to the Pak Ou caves', 20, 'sightseeing', 5], ['Lao cooking class', 35, 'culture', 5]],
    tip: 'The Laos–China railway from Vientiane takes under 2 hours and costs far less than a flight.', s: 'Gilded temples, saffron-robed monks and waterfalls on the Mekong.',
  }),
  place({
    id: 'palawan', city: 'El Nido & Coron (Palawan)', country: 'Philippines', ap: 'ENI', at: [11.18, 119.39], r: 'asia', island: true,
    l: ['beach', 'island'], i: [0, 1, 0, 3, 3, 2, 0, 3, 3], best: [JAN, FEB, MAR, APR], ok: [DEC, MAY], c: [80, 20, 12],
    ex: [['El Nido island-hopping Tour A', 25, 'relaxing', 7], ['Coron Kayangan Lake & reefs tour', 30, 'adventure', 7], ['3-day island expedition El Nido to Coron', 450, 'adventure', 72, [JAN, FEB, MAR, APR, MAY]]],
    tip: 'Flying to Puerto Princesa and taking a van to El Nido (5–6 h) is much cheaper than direct flights.', s: 'Limestone lagoons, hidden beaches and shipwreck reefs.',
  }),
  place({
    id: 'sabah', city: 'Kota Kinabalu & Kinabatangan (Borneo)', country: 'Malaysia', ap: 'BKI', at: [5.98, 116.07], r: 'asia',
    l: ['mountains', 'beach', 'countryside'], i: [1, 1, 0, 2, 3, 2, 1, 2, 3], best: [MAR, APR, MAY, JUN, JUL, AUG, SEP], ok: [FEB, OCT], c: [70, 18, 12],
    ex: [['Kinabatangan river safari (2 days)', 200, 'adventure', 48], ['Mount Kinabalu climb (2 days)', 450, 'adventure', 36], ['Sepilok orangutan centre', 15, 'sightseeing', 3], ['Tunku Abdul Rahman island hopping', 35, 'relaxing', 6]],
    tip: 'Kinabalu permits and summit huts sell out months ahead; book them before the flights.', s: 'Orangutans, pygmy elephants, rainforest rivers and Borneo’s highest peak.',
  }),
  place({
    id: 'komodo', city: 'Labuan Bajo & Komodo', country: 'Indonesia', ap: 'LBJ', at: [-8.49, 119.89], r: 'asia', island: true,
    l: ['beach', 'island'], i: [0, 1, 0, 2, 3, 1, 0, 2, 3], best: [APR, MAY, JUN, JUL, AUG, SEP], ok: [MAR, OCT, NOV], c: [80, 20, 10],
    ex: [['Komodo NP speedboat day (Padar, Pink Beach, dragons)', 100, 'adventure', 12], ['3-day liveaboard boat trip', 300, 'adventure', 60], ['Two dives with manta rays', 110, 'adventure', 6]],
    tip: 'Shared boat trips cost a fraction of private charters; park fees are paid on top.', s: 'Komodo dragons, pink beaches and world-class manta diving.',
  }),
  place({
    id: 'rajaampat', city: 'Raja Ampat', country: 'Indonesia', ap: 'SOQ', at: [-0.43, 130.82], r: 'asia', island: true,
    l: ['beach', 'island'], i: [0, 0, 0, 2, 3, 1, 0, 3, 3], best: [OCT, NOV, DEC, JAN, FEB, MAR, APR], ok: [MAY, SEP], c: [90, 15, 25],
    ex: [['Piaynemo karst viewpoint boat trip', 120, 'sightseeing', 8], ['Two-dive package', 130, 'adventure', 5], ['Manta snorkelling trip', 70, 'adventure', 4], ['Birds-of-paradise dawn walk', 25, 'adventure', 3]],
    tip: 'Local homestays include three meals, so food costs little; the marine-park permit is paid once on arrival.', s: 'The richest coral reefs on Earth among jungle-covered karst islets.',
  }),
  place({
    id: 'java', city: 'Yogyakarta, Borobudur & Bromo', country: 'Indonesia', ap: 'YIA', at: [-7.8, 110.36], r: 'asia',
    l: ['mountains', 'city', 'countryside'], i: [2, 1, 3, 3, 2, 3, 2, 1, 3], best: [MAY, JUN, JUL, AUG, SEP], ok: [APR, OCT], c: [45, 12, 8],
    fest: [['Waisak at Borobudur', [MAY, JUN], 'Buddhist full-moon procession and lantern release at the temple.']],
    ex: [['Borobudur sunrise & temple climb', 45, 'culture', 6], ['Prambanan temples', 25, 'sightseeing', 3], ['Mount Bromo sunrise jeep', 50, 'adventure', 8], ['Ijen crater blue-fire hike', 60, 'adventure', 10]],
    tip: 'Borobudur’s upper-terrace tickets are capped per day; book online a few days ahead.', s: 'Great Buddhist and Hindu temples and smoking volcanoes.',
  }),
  place({
    id: 'hokkaido', city: 'Sapporo & Niseko (Hokkaido)', country: 'Japan', ap: 'CTS', at: [43.06, 141.35], r: 'asia', island: true,
    l: ['mountains', 'city', 'countryside', 'lake'], i: [1, 2, 1, 2, 2, 3, 2, 2, 3], best: [JAN, FEB, JUL, AUG], ok: [DEC, MAR, JUN, SEP, OCT], c: [110, 35, 15],
    fest: [['Sapporo Snow Festival', [FEB], 'Giant snow and ice sculptures across the city.']],
    ex: [['Niseko powder ski day pass', 65, 'adventure', 8, [DEC, JAN, FEB, MAR]], ['Furano lavender & Biei day tour', 90, 'sightseeing', 10, [JUL]], ['Otaru canal town', 15, 'sightseeing', 6], ['Noboribetsu onsen', 40, 'relaxing', 6]],
    tip: 'A JR Hokkaido Rail Pass pays for itself with two long train trips.', s: 'Famous powder snow in winter and lavender fields in summer.',
  }),
  place({
    id: 'taipei', city: 'Taipei & Taroko Gorge', country: 'Taiwan', ap: 'TPE', at: [25.03, 121.57], r: 'asia', island: true,
    l: ['city', 'mountains'], i: [2, 2, 2, 2, 3, 3, 2, 1, 2], best: [OCT, NOV, MAR, APR], ok: [DEC, JAN, FEB, MAY], c: [90, 25, 8],
    fest: [['Taiwan Lantern Festival', [FEB, MAR], 'Huge lantern displays and sky lanterns at Pingxi.']],
    ex: [['Taroko Gorge day trip from Hualien', 80, 'sightseeing', 10], ['Jiufen & Pingxi day trip', 50, 'sightseeing', 8], ['Beitou hot springs', 20, 'relaxing', 3], ['Night-market food tour', 35, 'culture', 3]],
    tip: 'Some Taroko trails are still closed after the 2024 earthquake; check before planning the trip there.', s: 'Night markets, temples, hot springs and a marble gorge.',
  }),
  place({
    id: 'guilin', city: 'Guilin & Yangshuo', country: 'China', ap: 'KWL', at: [24.78, 110.49], r: 'asia',
    l: ['mountains', 'countryside'], i: [0, 1, 0, 3, 3, 2, 1, 3, 2], best: [APR, MAY, SEP, OCT, NOV], ok: [MAR, JUN, DEC], c: [50, 15, 8],
    ex: [['Li River cruise Guilin to Yangshuo', 60, 'sightseeing', 5], ['Bamboo raft on the Yulong River', 25, 'relaxing', 2], ['Longji rice terraces', 50, 'sightseeing', 10], ['Countryside cycling', 10, 'adventure', 4]],
    tip: 'Base yourself in Yangshuo: cheaper rooms and the karst scenery is on the doorstep.', s: 'Karst peaks along the Li River, the classic Chinese landscape.',
  }),
  place({
    id: 'beijing', city: 'Beijing & Great Wall', country: 'China', ap: 'PEK', at: [39.9, 116.4], r: 'asia',
    l: ['city', 'mountains'], i: [3, 2, 3, 3, 1, 3, 2, 1, 2], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV], c: [90, 25, 8],
    fest: [['Chinese New Year', [JAN, FEB], 'Temple fairs, lanterns and fireworks.']],
    ex: [['Mutianyu Great Wall', 45, 'sightseeing', 7], ['Forbidden City', 10, 'culture', 4], ['Summer Palace', 10, 'sightseeing', 3], ['Peking duck dinner', 35, 'culture', 2]],
    tip: 'Forbidden City tickets are sold online only, by passport, and sell out days ahead.', s: 'The Forbidden City, imperial palaces and the Great Wall.',
  }),
  place({
    id: 'uzbekistan', city: 'Samarkand & Bukhara', country: 'Uzbekistan', ap: 'SKD', at: [39.65, 66.96], r: 'asia',
    l: ['city', 'desert'], i: [2, 0, 3, 2, 3, 2, 2, 1, 1], best: [APR, MAY, SEP, OCT], ok: [MAR, JUN, NOV], c: [55, 15, 6],
    fest: [['Navruz', [MAR], 'Persian New Year with feasts and music on 21 March.']],
    ex: [['Registan & Shah-i-Zinda', 15, 'sightseeing', 4], ['Afrosiyob fast train Samarkand–Bukhara', 25, 'relaxing', 2], ['Bukhara old town walk', 20, 'culture', 4], ['Yurt camp near Aydarkul lake', 90, 'adventure', 24]],
    tip: 'Book Afrosiyob train seats as soon as sales open; they sell out in high season.', s: 'Turquoise domes and madrasas of the Silk Road.',
  }),

  // ---- Middle East ----
  place({
    id: 'abudhabi', city: 'Abu Dhabi', country: 'United Arab Emirates', ap: 'AUH', at: [24.47, 54.37], r: 'middleEast',
    l: ['city', 'desert', 'beach'], i: [3, 1, 3, 2, 1, 2, 3, 3, 2], best: [NOV, DEC, JAN, FEB, MAR], ok: [OCT, APR], c: [140, 40, 15],
    fest: [['Abu Dhabi Grand Prix', [NOV, DEC], 'Formula 1 season finale at Yas Marina.']],
    ex: [['Sheikh Zayed Grand Mosque', 0, 'culture', 2], ['Louvre Abu Dhabi', 18, 'culture', 3], ['Ferrari World', 80, 'adventure', 5], ['Desert safari with dinner', 70, 'adventure', 6]],
    tip: 'Hotels are often cheaper than in Dubai; the Grand Mosque is free with a timed booking.', s: 'The Grand Mosque, the Louvre and beaches on the Gulf.',
  }),

  // ---- Africa ----
  place({
    id: 'tanzania', city: 'Serengeti & Ngorongoro', country: 'Tanzania', ap: 'JRO', at: [-2.33, 34.83], r: 'africa',
    l: ['countryside'], i: [0, 0, 0, 3, 2, 1, 0, 2, 3], best: [JAN, FEB, JUN, JUL, AUG, SEP, OCT], ok: [MAR, NOV, DEC], c: [350, 10, 40],
    fest: [['Wildebeest calving season, southern Serengeti', [JAN, FEB], 'Half a million calves born in a few weeks, with predators close by.']],
    ex: [['4-day Serengeti & Ngorongoro safari', 1600, 'adventure', 96], ['Ngorongoro Crater game drive', 300, 'adventure', 8], ['Serengeti hot-air balloon', 550, 'adventure', 4], ['Maasai village visit', 30, 'culture', 2]],
    tip: 'Lodges are usually full-board, so food is mostly included; park fees are charged per person per day.', s: 'Endless plains, the Great Migration and the Ngorongoro Crater.',
  }),
  place({
    id: 'rwanda', city: 'Volcanoes NP & Kigali', country: 'Rwanda', ap: 'KGL', at: [-1.5, 29.63], r: 'africa',
    l: ['mountains', 'lake'], i: [1, 0, 1, 2, 3, 1, 0, 2, 3], best: [JUN, JUL, AUG, SEP, DEC, JAN, FEB], ok: [MAR, OCT, NOV], c: [200, 30, 40],
    fest: [['Kwita Izina', [SEP], 'Baby-gorilla naming ceremony in Volcanoes National Park.']],
    ex: [['Mountain gorilla trekking permit', 1400, 'adventure', 6], ['Golden monkey trek', 90, 'adventure', 4], ['Kigali Genocide Memorial', 0, 'culture', 3], ['Lake Kivu day', 30, 'relaxing', 6]],
    tip: 'Gorilla permits (1500 USD) sell out months ahead; Uganda’s Bwindi permits are about half the price.', s: 'Trekking to mountain gorillas in misty volcano forests.',
  }),
  place({
    id: 'namibia', city: 'Sossusvlei & Etosha', country: 'Namibia', ap: 'WDH', at: [-24.73, 15.29], r: 'africa',
    l: ['desert', 'countryside'], i: [0, 0, 0, 2, 3, 1, 0, 2, 3], best: [MAY, JUN, JUL, AUG, SEP, OCT], ok: [APR, NOV], c: [150, 25, 60],
    ex: [['Dune 45 & Deadvlei sunrise', 50, 'adventure', 6], ['Etosha game drive', 80, 'adventure', 6], ['Sossusvlei scenic flight', 250, 'sightseeing', 1], ['Sandboarding in Swakopmund', 50, 'adventure', 4]],
    tip: 'A self-drive 4x4 with rooftop tent and campsites cuts lodge costs sharply; transport covers the car.', s: 'Red dunes, ghostly Deadvlei and waterholes full of wildlife.',
  }),
  place({
    id: 'okavango', city: 'Okavango Delta (Maun)', country: 'Botswana', ap: 'MUB', at: [-19.99, 23.42], r: 'africa',
    l: ['countryside', 'lake'], i: [0, 0, 0, 2, 3, 0, 0, 3, 3], best: [JUN, JUL, AUG, SEP, OCT], ok: [MAY, NOV], c: [450, 10, 50],
    ex: [['Mokoro dugout-canoe excursion', 70, 'adventure', 5], ['Scenic flight over the delta', 140, 'sightseeing', 1], ['Walking safari', 60, 'adventure', 3], ['3-night fly-in camp safari', 2500, 'adventure', 72]],
    tip: 'Camps are full-board (often all-inclusive); mokoro trips from Maun cost far less than fly-in camps.', s: 'Wildlife-filled water channels explored by dugout canoe.',
  }),
  place({
    id: 'kruger', city: 'Kruger National Park', country: 'South Africa', ap: 'MQP', at: [-24.99, 31.59], r: 'africa',
    l: ['countryside'], i: [0, 0, 0, 3, 2, 1, 0, 2, 3], best: [MAY, JUN, JUL, AUG, SEP], ok: [APR, OCT], c: [150, 30, 50],
    ex: [['Guided sunrise game drive', 35, 'adventure', 3], ['Night drive', 30, 'adventure', 3], ['Bush walk with rangers', 40, 'adventure', 3], ['Panorama Route & Blyde River Canyon', 70, 'sightseeing', 9]],
    tip: 'Self-drive with nights in SANParks rest camps is the cheapest big-five safari in Africa.', s: 'Big-five safari you can do yourself, by rental car.',
  }),
  place({
    id: 'madagascar', city: 'Madagascar (Andasibe & Morondava)', country: 'Madagascar', ap: 'TNR', at: [-18.91, 47.53], r: 'africa', island: true,
    l: ['countryside', 'beach', 'island'], i: [0, 0, 0, 2, 3, 1, 0, 2, 3], best: [MAY, JUN, JUL, AUG, SEP, OCT], ok: [APR, NOV], c: [60, 15, 35],
    ex: [['Andasibe lemurs & indri walk', 30, 'adventure', 4], ['Avenue of the Baobabs at sunset', 10, 'sightseeing', 2], ['Tsingy de Bemaraha (2 days)', 250, 'adventure', 48], ['Humpback whale watching, Île Sainte-Marie', 50, 'relaxing', 3, [JUL, AUG, SEP]]],
    tip: 'Roads are slow: hire a car with driver and add a domestic flight rather than overpacking the route.', s: 'Lemurs, baobab avenues and wildlife found nowhere else.',
  }),
  place({
    id: 'fes', city: 'Fes & Chefchaouen', country: 'Morocco', ap: 'FEZ', at: [34.03, -5.0], r: 'africa',
    l: ['city', 'mountains'], i: [2, 0, 3, 2, 3, 3, 3, 1, 1], best: [MAR, APR, MAY, OCT], ok: [FEB, JUN, SEP, NOV], c: [60, 15, 8],
    fest: [['Fes Festival of World Sacred Music', [MAY, JUN], 'Concerts in palaces and squares of the medina.']],
    ex: [['Fes medina & tanneries with a licensed guide', 25, 'culture', 4], ['Chefchaouen blue-town day trip', 45, 'sightseeing', 12], ['Volubilis & Meknes', 45, 'sightseeing', 8], ['Akchour waterfalls hike', 25, 'adventure', 6]],
    tip: 'Riads in the medina cost less than hotels and include breakfast; hire guides only through the tourist office.', s: 'The world’s largest car-free medina and the blue town of the Rif.',
  }),

  // ---- Oceania ----
  place({
    id: 'melbourne', city: 'Melbourne & Great Ocean Road', country: 'Australia', ap: 'MEL', at: [-37.81, 144.96], r: 'oceania',
    l: ['city', 'beach'], i: [3, 3, 1, 2, 2, 3, 3, 2, 2], best: [NOV, DEC, JAN, FEB, MAR], ok: [OCT, APR], c: [150, 50, 12],
    fest: [['Australian Open', [JAN], 'Grand Slam tennis at Melbourne Park.'], ['Melbourne Cup', [NOV], 'The horse race that stops the nation, first Tuesday of November.']],
    ex: [['Great Ocean Road & Twelve Apostles', 110, 'sightseeing', 12], ['Phillip Island penguin parade', 90, 'sightseeing', 8], ['Yarra Valley wine tour', 110, 'relaxing', 8], ['Laneways food & coffee tour', 70, 'culture', 3]],
    tip: 'Trams in the city centre are free; rent a car for the Great Ocean Road and stay a night on the way.', s: 'Coffee, laneways, sport and Australia’s most famous coastal drive.',
  }),
  place({
    id: 'uluru', city: 'Uluru & Kata Tjuta', country: 'Australia', ap: 'AYQ', at: [-25.34, 131.04], r: 'oceania',
    l: ['desert'], i: [1, 0, 2, 3, 1, 1, 0, 2, 2], best: [MAY, JUN, JUL, AUG, SEP], ok: [APR, OCT], c: [280, 60, 30],
    ex: [['Uluru sunrise & base walk', 90, 'sightseeing', 5], ['Kata Tjuta Valley of the Winds', 80, 'adventure', 5], ['Kings Canyon rim walk day trip', 180, 'adventure', 13], ['Field of Light', 30, 'sightseeing', 2]],
    tip: 'Ayers Rock Resort is the only place to stay; its campground and lodge dorms cost a fraction of the hotels.', s: 'The great red monolith at the heart of Australia.',
  }),
  place({
    id: 'tasmania', city: 'Hobart & Cradle Mountain', country: 'Australia', ap: 'HBA', at: [-42.88, 147.33], r: 'oceania', island: true,
    l: ['mountains', 'island', 'beach', 'city'], i: [2, 1, 1, 1, 3, 3, 1, 2, 3], best: [DEC, JAN, FEB, MAR], ok: [NOV, APR], c: [140, 45, 25],
    ex: [['MONA museum', 25, 'culture', 4], ['Wineglass Bay hike', 50, 'adventure', 6], ['Cradle Mountain & Dove Lake', 30, 'adventure', 4], ['Port Arthur historic site', 30, 'culture', 4]],
    tip: 'A Holiday Pass covers all national parks for two months; a rental car is essential.', s: 'Wilderness, wild coast and Australia’s most daring museum.',
  }),
  place({
    id: 'rotorua', city: 'Rotorua & Bay of Islands', country: 'New Zealand', ap: 'ROT', at: [-38.14, 176.25], r: 'oceania',
    l: ['lake', 'countryside', 'beach'], i: [2, 1, 1, 2, 2, 2, 1, 3, 3], best: [DEC, JAN, FEB, MAR], ok: [OCT, NOV, APR], c: [130, 40, 20],
    ex: [['Te Puia geysers & Māori arts', 45, 'sightseeing', 3], ['Hāngī feast & cultural evening', 80, 'culture', 3], ['Hobbiton movie set', 65, 'sightseeing', 3], ['Bay of Islands dolphin cruise', 80, 'relaxing', 4]],
    tip: 'Kuirau Park’s bubbling mud pools and foot baths are free, right in town.', s: 'Geysers, Māori culture and the sheltered bays of the far north.',
  }),
  place({
    id: 'cookislands', city: 'Rarotonga & Aitutaki', country: 'Cook Islands', ap: 'RAR', at: [-21.21, -159.78], r: 'oceania', island: true,
    l: ['beach', 'island'], i: [0, 1, 0, 1, 3, 1, 0, 3, 2], best: [MAY, JUN, JUL, AUG, SEP, OCT], ok: [APR, NOV], c: [150, 40, 15],
    ex: [['Aitutaki day trip with lagoon cruise', 420, 'relaxing', 12], ['Cross-island hike', 40, 'adventure', 4], ['Te Vara Nui cultural show & dinner', 70, 'culture', 3], ['Muri lagoon snorkelling & kayak', 30, 'relaxing', 3]],
    tip: 'The round-island bus replaces a rental car; self-catering bungalows keep food costs down.', s: 'Quiet South Pacific lagoons without the Bora Bora price tag.',
  }),
];
