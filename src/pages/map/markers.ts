import type { City, CityId } from 'types';
// Marker positions in the artwork. Fares use the independent coordinates in data/cities.
const markers: Record<CityId, { x: number; y: number }> = {
  bronx: { x: 920, y: 102 },
  harlem: { x: 736, y: 213 },
  manhattan: { x: 614, y: 430 },
  queens: { x: 1020, y: 455 },
  longisland: { x: 1370, y: 500 },
  brooklyn: { x: 765, y: 716 },
  coney: { x: 664, y: 922 },
  staten: { x: 180, y: 795 },
  jersey: { x: 190, y: 424 },
};
export function mapMarker(city: City) {
  return { ...city, ...markers[city.id] };
}
