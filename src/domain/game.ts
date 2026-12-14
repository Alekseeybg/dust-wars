import type { GameState } from 'types';
import { getCity } from 'data/cities';
import { CONFIG } from 'data/config';
import { createDistricts } from './markets';
import { calculateMarket, emptySupply } from './pricing';
import { recordPricePoints } from './history';
import { logSegment } from './log';
import { money } from 'utils/format';

export function createGame(seed: number): GameState {
  const city = getCity(CONFIG.START_CITY);

  const state: GameState = {
    seed,
    day: 1,
    cash: CONFIG.START_CASH,
    debt: CONFIG.START_DEBT,
    cityId: CONFIG.START_CITY,
    visitedCities: [CONFIG.START_CITY],
    discovery: null,
    pendingEncounter: null,
    recentEncounters: [],
    carId: 'walking',
    heat: 0,
    cargoLots: {},
    capacity: CONFIG.START_CAPACITY,
    log: [
      {
        day: 1,
        kind: 'info',
        segments: [
          logSegment('You step off the bus in '),
          logSegment(city.name, { bold: true }),
          logSegment(' with '),
          logSegment(money(CONFIG.START_CASH), { bold: true, color: 'gold-soft' }),
          logSegment('.'),
        ],
      },
      {
        day: 1,
        kind: 'bad',
        segments: [
          logSegment('The loan shark wants ', { color: 'wine-soft' }),
          logSegment(money(CONFIG.START_DEBT), { bold: true, color: 'wine-soft' }),
          logSegment(
            ` back by the end of day ${CONFIG.MAX_DAYS}. Interest is ${CONFIG.DAILY_INTEREST_PERCENT}% per day.`,
            { color: 'wine-soft' },
          ),
        ],
      },
    ],
    phase: 'survival',
    unlockedFeatures: { bank: false, profile: false },
    health: {
      current: CONFIG.START_HEALTH_MAX,
      max: CONFIG.START_HEALTH_MAX,
    },
    supply: emptySupply(),
    market: null,
    openingPrices: null,
    marketHistory: {},
    districts: createDistricts(seed, 1),
  };

  const district = state.districts[city.id];
  district.observedDay = state.day;
  state.market = calculateMarket(city.id, district, state.supply);
  state.marketHistory = recordPricePoints({}, state.market, state.day);
  return state;
}
