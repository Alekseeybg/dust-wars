import { DRUGS } from 'data/drugs';
import { RUMOR_BASE_PRICE, RUMOR_REQUEST_INTERVAL } from 'data/equipment';
import type { CityId, DrugId, FailureCode, GameState } from 'types';
import { makeRng, hashSeed } from 'utils/rng';
import { calculateMarket } from './pricing';
import { negotiatedCost, rumorProductCount, skillLevel } from './skills';
import { equippedItem } from './equipment';
import { blockedAction } from './actions';
import { weeklyPayment } from './collections';

export type RumorReport = {
  city: CityId;
  local: CityId;
  tips: { id: DrugId; direction: string }[];
};

export function createRumorReport(
  state: GameState,
  city: CityId,
  bonus = 0,
  remote = false,
): RumorReport {
  const { prices } = calculateMarket(city, state.districts[city], state.supply);
  const products: DrugId[] = ['hash', 'acid', 'oxy'];
  const count = rumorProductCount(skillLevel(state.skills.connections.experience).level) + bonus;
  const extra = DRUGS.map(({ id }) => id).filter((id) => !products.includes(id));
  const purpose = remote ? `remote-rumor-${city}` : 'rumor-products';
  const rng = makeRng(hashSeed('encounter', state.seed, state.day, state.cityId, purpose));
  while (products.length < count && extra.length) {
    const [id] = extra.splice(Math.floor(rng() * extra.length), 1);
    if (id) products.push(id);
  }
  const tips = products.map((id) => {
    const local = state.market!.prices[id];
    const direction = prices[id] > local ? 'higher' : prices[id] < local ? 'lower' : 'similar';
    return { id, direction };
  });
  return { city, local: state.cityId, tips };
}

export function rumorPlan(state: GameState, city: CityId) {
  const device = equippedItem(state, 'communication');
  const cost = negotiatedCost(state, RUMOR_BASE_PRICE);
  const nextDay =
    (state.equipment.lastRumorDay ?? -RUMOR_REQUEST_INTERVAL) + RUMOR_REQUEST_INTERVAL;
  const reason: FailureCode | '' =
    blockedAction(state) ||
    (weeklyPayment(state)?.dueNow ? 'collection' : '') ||
    (!device ? 'communicationRequired' : '') ||
    (city === state.cityId || !state.visitedCities.includes(city) ? 'rumorDestination' : '') ||
    (state.day < nextDay ? 'rumorCooldown' : '') ||
    (state.cash < cost ? 'cash' : '') ||
    (!state.market ? 'market' : '');
  return {
    reason,
    cost,
    nextDay,
    count:
      rumorProductCount(skillLevel(state.skills.connections.experience).level) +
      (device?.benefit ?? 0),
  };
}

export function purchaseRumor(state: GameState, city: CityId) {
  const plan = rumorPlan(state, city);
  if (plan.reason) return null;
  const report = createRumorReport(
    state,
    city,
    equippedItem(state, 'communication')!.benefit,
    true,
  );
  state.cash -= plan.cost;
  state.equipment.lastRumorDay = state.day;
  return { type: 'rumor' as const, report, cost: plan.cost };
}
