import type { City, CityId } from 'types';

/**
 * Cities and their demand modifiers.
 *
 * x / y — map coordinates in a 1490×1055 viewBox
 * links — neighboring districts revealed on a first visit (undirected)
 * demand — per-drug multiplier before CONFIG.DEMAND_WEIGHT scales its deviation from 1.
 *   < 1 means the drug is cheap here (good buy),
 *   > 1 means it sells high here (good sell).
 *   Missing entries default to 1 (neutral).
 *
 * Distribution is thematic, not arbitrary:
 *   - Import points (Jersey Docks) are cheap for smuggled goods.
 *   - Consumer markets (Harlem, Bronx, Brooklyn) are expensive for
 *     drugs where local demand is high.
 *   - Wealthy areas (Manhattan, Long Island) command a premium.
 *   - Every drug has at least one clear cheap city and one clear
 *     expensive city, so a trading route exists for it.
 */
export const CITIES: readonly City[] = [
  {
    id: 'bronx',
    name: 'The Bronx',
    x: 920,
    y: 102,
    links: ['harlem', 'queens'],
    demand: { weed: 1.35, coke: 0.72, speed: 1.15, heroin: 1.1 },
  },
  {
    id: 'harlem',
    name: 'Harlem',
    x: 736,
    y: 213,
    links: ['bronx', 'manhattan'],
    demand: { weed: 0.78, hash: 1.25, heroin: 0.85, coke: 1.15 },
  },
  {
    id: 'manhattan',
    name: 'Manhattan',
    x: 614,
    y: 430,
    links: ['harlem', 'jersey', 'queens', 'brooklyn'],
    demand: { coke: 1.4, acid: 1.2, weed: 1.1, oxy: 1.3, heroin: 1.25 },
  },
  {
    id: 'queens',
    name: 'Queens',
    x: 1020,
    y: 455,
    links: ['bronx', 'manhattan', 'longisland', 'brooklyn'],
    demand: { shrooms: 0.75, opium: 1.25, oxy: 1.15 },
  },
  {
    id: 'longisland',
    name: 'Long Island',
    x: 1370,
    y: 500,
    links: ['queens'],
    demand: { coke: 1.3, oxy: 1.35, acid: 0.8 },
  },
  {
    id: 'brooklyn',
    name: 'Brooklyn',
    x: 765,
    y: 716,
    links: ['manhattan', 'queens', 'coney', 'staten'],
    demand: {
      speed: 0.8,
      hash: 1.15,
      shrooms: 1.1,
      weed: 0.95,
      fentanyl: 1.3,
    },
  },
  {
    id: 'coney',
    name: 'Coney Island',
    x: 664,
    y: 922,
    links: ['brooklyn'],
    demand: { heroin: 0.7, opium: 1.35, weed: 1.05 },
  },
  {
    id: 'staten',
    name: 'Staten Island',
    x: 180,
    y: 795,
    links: ['brooklyn', 'jersey'],
    demand: { weed: 1.25, shrooms: 0.8, oxy: 1.3 },
  },
  {
    id: 'jersey',
    name: 'Jersey Docks',
    x: 190,
    y: 424,
    links: ['manhattan', 'staten'],
    demand: {
      coke: 0.68,
      opium: 0.75,
      speed: 1.3,
      heroin: 0.7,
      fentanyl: 0.65,
      oxy: 0.85,
      hash: 0.85,
    },
  },
];

export const CITY_BY_ID = new Map<CityId, City>(CITIES.map((c) => [c.id, c]));

export function getCity(id: CityId): City {
  const city = CITY_BY_ID.get(id);
  if (!city) throw new Error(`Unknown city: ${id}`);
  return city;
}
