// Home cities travellers can start from, and the hubs an exact location is matched to.
// `europe` marks cities with a usable rail link to the European network, which is what makes a
// train an option at all. `tz` lists IANA time zones whose people most likely live near this city;
// the page uses it to pre-select a home city without asking for location access.
export const ORIGINS = [
  // Germany & neighbours
  { id: 'BER', city: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.4, europe: true, tz: ['Europe/Berlin'] },
  { id: 'HAM', city: 'Hamburg', country: 'Germany', lat: 53.55, lon: 9.99, europe: true },
  { id: 'MUC', city: 'Munich', country: 'Germany', lat: 48.14, lon: 11.58, europe: true },
  { id: 'FRA', city: 'Frankfurt', country: 'Germany', lat: 50.11, lon: 8.68, europe: true },
  { id: 'CGN', city: 'Cologne', country: 'Germany', lat: 50.94, lon: 6.96, europe: true },
  { id: 'STR', city: 'Stuttgart', country: 'Germany', lat: 48.78, lon: 9.18, europe: true },
  { id: 'DUS', city: 'Düsseldorf', country: 'Germany', lat: 51.23, lon: 6.78, europe: true },
  { id: 'AMS', city: 'Amsterdam', country: 'Netherlands', lat: 52.37, lon: 4.9, europe: true, tz: ['Europe/Amsterdam'] },
  { id: 'BRU', city: 'Brussels', country: 'Belgium', lat: 50.85, lon: 4.35, europe: true, tz: ['Europe/Brussels', 'Europe/Luxembourg'] },
  { id: 'PAR', city: 'Paris', country: 'France', lat: 48.86, lon: 2.35, europe: true, tz: ['Europe/Paris', 'Europe/Monaco'] },
  { id: 'LON', city: 'London', country: 'United Kingdom', lat: 51.51, lon: -0.13, europe: true, tz: ['Europe/London'] },
  { id: 'MAN', city: 'Manchester', country: 'United Kingdom', lat: 53.48, lon: -2.24, europe: true },
  { id: 'DUB', city: 'Dublin', country: 'Ireland', lat: 53.35, lon: -6.26, europe: false, tz: ['Europe/Dublin'] },
  { id: 'ZRH', city: 'Zurich', country: 'Switzerland', lat: 47.38, lon: 8.54, europe: true, tz: ['Europe/Zurich'] },
  { id: 'VIE', city: 'Vienna', country: 'Austria', lat: 48.21, lon: 16.37, europe: true, tz: ['Europe/Vienna'] },
  { id: 'PRG', city: 'Prague', country: 'Czechia', lat: 50.08, lon: 14.44, europe: true, tz: ['Europe/Prague'] },
  { id: 'WAW', city: 'Warsaw', country: 'Poland', lat: 52.23, lon: 21.01, europe: true, tz: ['Europe/Warsaw'] },
  { id: 'CPH', city: 'Copenhagen', country: 'Denmark', lat: 55.68, lon: 12.57, europe: true, tz: ['Europe/Copenhagen'] },
  { id: 'STO', city: 'Stockholm', country: 'Sweden', lat: 59.33, lon: 18.07, europe: true, tz: ['Europe/Stockholm'] },
  { id: 'OSL', city: 'Oslo', country: 'Norway', lat: 59.91, lon: 10.75, europe: true, tz: ['Europe/Oslo'] },
  { id: 'HEL', city: 'Helsinki', country: 'Finland', lat: 60.17, lon: 24.94, europe: false, tz: ['Europe/Helsinki'] },
  { id: 'MAD', city: 'Madrid', country: 'Spain', lat: 40.42, lon: -3.7, europe: true, tz: ['Europe/Madrid'] },
  { id: 'BCN', city: 'Barcelona', country: 'Spain', lat: 41.39, lon: 2.17, europe: true },
  { id: 'LIS', city: 'Lisbon', country: 'Portugal', lat: 38.72, lon: -9.14, europe: true, tz: ['Europe/Lisbon'] },
  { id: 'ROM', city: 'Rome', country: 'Italy', lat: 41.9, lon: 12.5, europe: true, tz: ['Europe/Rome'] },
  { id: 'MIL', city: 'Milan', country: 'Italy', lat: 45.46, lon: 9.19, europe: true },
  { id: 'BUD', city: 'Budapest', country: 'Hungary', lat: 47.5, lon: 19.04, europe: true, tz: ['Europe/Budapest'] },
  { id: 'ATH', city: 'Athens', country: 'Greece', lat: 37.98, lon: 23.73, europe: false, tz: ['Europe/Athens'] },
  { id: 'IST', city: 'Istanbul', country: 'Türkiye', lat: 41.01, lon: 28.98, europe: false, tz: ['Europe/Istanbul'] },
  // Middle East & Africa
  { id: 'DXB', city: 'Dubai', country: 'United Arab Emirates', lat: 25.2, lon: 55.27, europe: false, tz: ['Asia/Dubai', 'Asia/Muscat'] },
  { id: 'DOH', city: 'Doha', country: 'Qatar', lat: 25.29, lon: 51.53, europe: false, tz: ['Asia/Qatar', 'Asia/Bahrain'] },
  { id: 'RUH', city: 'Riyadh', country: 'Saudi Arabia', lat: 24.71, lon: 46.68, europe: false, tz: ['Asia/Riyadh', 'Asia/Kuwait'] },
  { id: 'TLV', city: 'Tel Aviv', country: 'Israel', lat: 32.09, lon: 34.78, europe: false, tz: ['Asia/Jerusalem'] },
  { id: 'CAI', city: 'Cairo', country: 'Egypt', lat: 30.04, lon: 31.24, europe: false, tz: ['Africa/Cairo'] },
  { id: 'NBO', city: 'Nairobi', country: 'Kenya', lat: -1.29, lon: 36.82, europe: false, tz: ['Africa/Nairobi'] },
  { id: 'LOS', city: 'Lagos', country: 'Nigeria', lat: 6.52, lon: 3.38, europe: false, tz: ['Africa/Lagos'] },
  { id: 'JNB', city: 'Johannesburg', country: 'South Africa', lat: -26.2, lon: 28.05, europe: false, tz: ['Africa/Johannesburg'] },
  // South Asia
  { id: 'DEL', city: 'Delhi', country: 'India', lat: 28.61, lon: 77.21, europe: false, tz: ['Asia/Kolkata', 'Asia/Calcutta'] },
  { id: 'BOM', city: 'Mumbai', country: 'India', lat: 19.08, lon: 72.88, europe: false },
  { id: 'BLR', city: 'Bengaluru', country: 'India', lat: 12.97, lon: 77.59, europe: false },
  { id: 'MAA', city: 'Chennai', country: 'India', lat: 13.08, lon: 80.27, europe: false },
  { id: 'HYD', city: 'Hyderabad', country: 'India', lat: 17.39, lon: 78.49, europe: false },
  { id: 'CCU', city: 'Kolkata', country: 'India', lat: 22.57, lon: 88.36, europe: false },
  { id: 'AMD', city: 'Ahmedabad', country: 'India', lat: 23.02, lon: 72.57, europe: false },
  { id: 'COK', city: 'Kochi', country: 'India', lat: 9.93, lon: 76.27, europe: false },
  { id: 'KHI', city: 'Karachi', country: 'Pakistan', lat: 24.86, lon: 67.0, europe: false, tz: ['Asia/Karachi'] },
  { id: 'DAC', city: 'Dhaka', country: 'Bangladesh', lat: 23.81, lon: 90.41, europe: false, tz: ['Asia/Dhaka'] },
  { id: 'CMB', city: 'Colombo', country: 'Sri Lanka', lat: 6.93, lon: 79.86, europe: false, tz: ['Asia/Colombo'] },
  // East & South-East Asia
  { id: 'SIN', city: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82, europe: false, tz: ['Asia/Singapore'] },
  { id: 'KUL', city: 'Kuala Lumpur', country: 'Malaysia', lat: 3.14, lon: 101.69, europe: false, tz: ['Asia/Kuala_Lumpur'] },
  { id: 'BKK', city: 'Bangkok', country: 'Thailand', lat: 13.76, lon: 100.5, europe: false, tz: ['Asia/Bangkok'] },
  { id: 'HKG', city: 'Hong Kong', country: 'Hong Kong', lat: 22.32, lon: 114.17, europe: false, tz: ['Asia/Hong_Kong', 'Asia/Macau'] },
  { id: 'SHA', city: 'Shanghai', country: 'China', lat: 31.23, lon: 121.47, europe: false, tz: ['Asia/Shanghai'] },
  { id: 'TYO', city: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.69, europe: false, tz: ['Asia/Tokyo'] },
  { id: 'SEL', city: 'Seoul', country: 'South Korea', lat: 37.57, lon: 126.98, europe: false, tz: ['Asia/Seoul'] },
  // Oceania
  { id: 'SYD', city: 'Sydney', country: 'Australia', lat: -33.87, lon: 151.21, europe: false, tz: ['Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane'] },
  { id: 'PER', city: 'Perth', country: 'Australia', lat: -31.95, lon: 115.86, europe: false, tz: ['Australia/Perth'] },
  { id: 'AKL', city: 'Auckland', country: 'New Zealand', lat: -36.85, lon: 174.76, europe: false, tz: ['Pacific/Auckland'] },
  // Americas
  { id: 'NYC', city: 'New York', country: 'United States', lat: 40.71, lon: -74.01, europe: false, tz: ['America/New_York', 'America/Detroit'] },
  { id: 'CHI', city: 'Chicago', country: 'United States', lat: 41.88, lon: -87.63, europe: false, tz: ['America/Chicago'] },
  { id: 'DEN', city: 'Denver', country: 'United States', lat: 39.74, lon: -104.99, europe: false, tz: ['America/Denver', 'America/Phoenix'] },
  { id: 'LAX', city: 'Los Angeles', country: 'United States', lat: 34.05, lon: -118.24, europe: false, tz: ['America/Los_Angeles'] },
  { id: 'MIA', city: 'Miami', country: 'United States', lat: 25.76, lon: -80.19, europe: false },
  { id: 'YYZ', city: 'Toronto', country: 'Canada', lat: 43.65, lon: -79.38, europe: false, tz: ['America/Toronto'] },
  { id: 'YVR', city: 'Vancouver', country: 'Canada', lat: 49.28, lon: -123.12, europe: false, tz: ['America/Vancouver'] },
  { id: 'MEX', city: 'Mexico City', country: 'Mexico', lat: 19.43, lon: -99.13, europe: false, tz: ['America/Mexico_City'] },
  { id: 'GRU', city: 'São Paulo', country: 'Brazil', lat: -23.55, lon: -46.63, europe: false, tz: ['America/Sao_Paulo'] },
  { id: 'EZE', city: 'Buenos Aires', country: 'Argentina', lat: -34.6, lon: -58.38, europe: false, tz: ['America/Argentina/Buenos_Aires', 'America/Buenos_Aires'] },
  { id: 'BOG', city: 'Bogotá', country: 'Colombia', lat: 4.71, lon: -74.07, europe: false, tz: ['America/Bogota'] },
  { id: 'LIM', city: 'Lima', country: 'Peru', lat: -12.05, lon: -77.04, europe: false, tz: ['America/Lima'] },
];

// The home city that most likely matches a device's time zone, or null.
export function originForTimeZone(tz) {
  return ORIGINS.find((o) => o.tz?.includes(tz)) ?? null;
}
