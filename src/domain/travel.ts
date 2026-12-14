import { isFinalDay } from './debt';
import { CONFIG } from 'data/config';
import { CITIES, getCity } from 'data/cities';
import type { CityId, GameState } from 'types';

export type Discovery = 'locked' | 'accessible' | 'unlocked';

export function discoveryStatus(visited: readonly CityId[], id: CityId): Discovery {
  if (visited.includes(id)) return 'unlocked';
  return visited.some((from) => getCity(from).links.includes(id)) ? 'accessible' : 'locked';
}

export function revealedByVisit(visited: readonly CityId[], id: CityId) {
  return getCity(id).links.filter((next) => discoveryStatus(visited, next) === 'locked');
}

// Older saves recorded prices only in districts the player actually visited.
export function restoreVisits(state: GameState) {
  return CITIES.filter(
    (city) =>
      city.id === state.cityId ||
      (state.visitedCities?.includes(city.id) ?? !!state.marketHistory[city.id]),
  ).map((city) => city.id);
}

export function planTravel(
  state: Pick<GameState, 'cityId' | 'cash' | 'day' | 'debt' | 'visitedCities'>,
  destination: CityId,
) {
  const origin = getCity(state.cityId);
  const target = getCity(destination);
  const status = discoveryStatus(state.visitedCities, destination);
  const miles =
    Math.round(
      (Math.hypot(origin.x - target.x, origin.y - target.y) / CONFIG.MAP_UNITS_PER_MILE) * 10,
    ) / 10;
  const rawFare = CONFIG.BASE_FARE + miles * CONFIG.FARE_PER_MILE;
  const fare = Math.min(CONFIG.MAX_FARE, Math.round(rawFare / 5) * 5);
  const arrival = state.day + 1;
  let reason = '';
  if (isFinalDay(state)) reason = 'Travel takes a day. Clear your debt before leaving.';
  else if (state.cityId === destination) reason = 'You are already here.';
  else if (status === 'locked') reason = 'Visit a neighboring district to open this route.';
  else if (state.cash < fare) reason = 'Not enough cash for this fare.';
  return { ok: !reason, status, reason, fare, arrival, miles };
}

// Show the fewest connected legs without implying visits to unexplored districts.
export function travelRoute(origin: CityId, destination: CityId, visited: readonly CityId[]) {
  if (origin === destination || discoveryStatus(visited, destination) === 'locked') return [];
  const paths: CityId[][] = [[origin]];
  const seen = new Set([origin]);
  for (const path of paths) {
    const current = path.at(-1)!;
    for (const next of getCity(current).links) {
      if (next === destination) return [...path, next].map(getCity);
      if (seen.has(next) || !visited.includes(next)) continue;
      seen.add(next);
      paths.push([...path, next]);
    }
  }
  return [];
}
