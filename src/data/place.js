// Compact destination format shared by the catalogue files (world.js, india.js, ...).
// `place()` expands it into the full shape used in destinations.js. Conventions:
// EUR, "comfort"-level prices, interests 0–3.
//
//   i:  [museums, nightlife, monuments, famous, hiddenGems, food, shopping, relaxing, adventure]
//   c:  [hotel per room-night, food per adult-day, local transport per adult-day]
//   ex: [name, price per adult, kind, hours, months-available?]
//   fest: [name, months, note]

const INTEREST_KEYS = ['museums', 'nightlife', 'monuments', 'famous', 'hiddenGems', 'food', 'shopping', 'relaxing', 'adventure'];

export function place(p) {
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

export const [JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const ALL = [JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC];

