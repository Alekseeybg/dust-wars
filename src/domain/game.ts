import type { GameState } from 'types';
import { newCollections } from './collections';
import { newBankAccount } from './bank';
import { newHeatActivity } from './heat';
import { newHealth } from './health';
import { newReputation } from './reputation';
import { newSkills } from './skills';
import { newEquipment } from './equipment';
import { newGoals, updateGoals } from './goals';
import { getCity } from 'data/cities';
import { CONFIG } from 'data/config';
import { createDistricts } from './markets';
import { calculateMarket, emptySupply } from './pricing';
import { recordPricePoints } from './history';
import { campaignRules, type CampaignRules } from './rules';
import { TUTORIAL_BUY_PRICE } from './tutorial';

export function createGame(
  seed: number,
  overrides: Partial<CampaignRules> = {},
  tutorial = false,
): GameState {
  const rules = campaignRules(overrides);
  const city = getCity(CONFIG.START_CITY);

  const state: GameState = {
    tutorial: tutorial ? 'buy' : null,
    seed,
    day: 1,
    collections: newCollections(),
    bank: newBankAccount(),
    heatActivity: newHeatActivity(),
    cash: CONFIG.START_CASH,
    debt: rules.startingDebt,
    cityId: CONFIG.START_CITY,
    visitedCities: [CONFIG.START_CITY],
    pendingEncounter: null,
    recentEncounters: [],
    carId: 'walking',
    heat: 0,
    cargoLots: {},
    capacity: CONFIG.START_CAPACITY,
    rules,
    events: [
      { day: 1, type: 'start', city: city.id, cash: CONFIG.START_CASH },
      {
        day: 1,
        type: 'loan',
        debt: rules.startingDebt,
        deadline: rules.deadline,
        interest: rules.interestPercent,
      },
    ],
    phase: 'survival',
    unlockedFeatures: { bank: false, profile: false },
    health: newHealth(),
    reputation: newReputation(),
    skills: newSkills(),
    equipment: newEquipment(CONFIG.START_CAPACITY),
    goals: newGoals(),
    supply: emptySupply(),
    market: null,
    openingPrices: null,
    marketHistory: {},
    districts: createDistricts(seed, 1),
  };

  if (tutorial) state.districts.bronx.factors.opium = TUTORIAL_BUY_PRICE;
  refreshMarket(state);
  updateGoals(state);
  return state;
}

export function refreshMarket(state: GameState) {
  const district = state.districts[state.cityId];
  district.observedDay = state.day;
  state.market = calculateMarket(state.cityId, district, state.supply, state.openingPrices);
  state.marketHistory = recordPricePoints(state.marketHistory, state.market, state.day);
}
