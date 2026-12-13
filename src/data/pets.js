// Travelling with a dog or cat: how hard each destination is, by ISO country code (see countries.js).
// Deliberately coarse, and the app tells people to check the official rules before they book.
//
// PET_ZONE   EU pet-passport countries (EU, EEA, Switzerland, UK): between two of them a pet with a
//            microchip, rabies jab and pet passport can come along by car or train.
// TAPEWORM   dogs need a vet's tapeworm treatment 1–5 days before arriving.
// STRICT     quarantine on arrival, or months of tests and permits first: left out when a pet comes.
// NO_DOGS    dogs are not allowed in at all.
// EU_LISTED  countries the EU lists as low-rabies: coming back to the EU from anywhere else needs a
//            rabies antibody test at least three months before leaving.
// STRICT_PLACES  destinations whose own rules are stricter than their country's (Hawaii).
export const PET_ZONE = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT',
  'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'NO', 'CH', 'LI', 'GB',
]);
export const TAPEWORM = new Set(['FI', 'IE', 'MT', 'NO', 'GB']);
export const STRICT = new Set(['AU', 'NZ', 'JP', 'IS', 'SG', 'HK', 'TW', 'MU', 'FJ', 'PF', 'SC', 'CK']);
export const NO_DOGS = new Set(['MV']);
export const EU_LISTED = new Set([
  'AE', 'AR', 'AU', 'BA', 'BS', 'CA', 'CL', 'CW', 'FJ', 'HK', 'JP', 'LC', 'ME', 'MK', 'MU', 'MX', 'NZ', 'PF', 'SG', 'TW', 'US', 'PR',
  ...PET_ZONE,
]);
export const STRICT_PLACES = new Set(['hawaii', 'kauai']);
