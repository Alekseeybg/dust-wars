import type { FailureCode, CityId, DrugId, GameState, TradeDirection, TradeResult } from 'types';
import { CONFIG } from 'data/config';
import { DRUGS } from 'data/drugs';
import { totalHeld } from './cargo';
import { weeklyPayment, beginCollectionDay, missedPayment } from './collections';
import { prepareDebtPayment, isFinalDay, nextInterest } from './debt';
import { resolveEncounter, rollEncounter } from './encounters';
import { record, type Arrival } from './events';
import { refreshMarket } from './game';
import { advanceMarkets } from './markets';
import { prepareTrade } from './trading';
import { effectiveFactors } from './pricing';
import { TUTORIAL_HARLEM_PRICE } from './tutorial';
import { planTravel, revealedByVisit } from './travel';
import { advanceBankDay, unlockBank } from './bank';
import { healthStatus, injuryDamage, recoveryGain, stabilizeHealth } from './health';
import { awardReputation } from './reputation';
import { awardSkillExperience, negotiatedCost } from './skills';
import { blockedAction as blocked } from './actions';
import { applyEquipment, unlockEquipmentVendors, type EquipmentAction } from './equipment';
import { purchaseRumor } from './rumors';
import { observeHealthyDay, updateGoals } from './goals';
import type { EquipmentId } from 'data/equipment';
import {
  advanceHeatDay,
  applyBankScrutiny,
  applyTradeHeat,
  coolHeat,
  personalHeatRules,
  releaseCustody,
  resolvePoliceArrival,
  tradeRiskUnits,
  updateHeatWarning,
} from './heat';

function recordProgress(state: GameState, event: Parameters<typeof record>[1]) {
  const recorded = record(state, event);
  awardReputation(state, recorded);
  awardSkillExperience(state, recorded);
  unlockEquipmentVendors(state);
}

export function changeEquipment(
  state: GameState,
  action: EquipmentAction,
  id: EquipmentId,
  reviewingCollection = false,
) {
  const event = applyEquipment(state, action, id, reviewingCollection);
  if (!event) return false;
  recordProgress(state, event);
  unlockBank(state);
  updateGoals(state);
  return true;
}

export function requestRumor(state: GameState, city: CityId) {
  const event = purchaseRumor(state, city);
  if (!event) return false;
  recordProgress(state, event);
  updateGoals(state);
  return true;
}

export function trade(
  state: GameState,
  direction: TradeDirection,
  drugId: DrugId,
  qty: number,
  reviewingCollection = false,
  heatRules = personalHeatRules,
): TradeResult {
  const reason = blocked(state);
  if (reason) return { ok: false, reason };
  if (!reviewingCollection && weeklyPayment(state)?.dueNow)
    return { ok: false, reason: 'collection' };
  const plan = prepareTrade(state, direction, drugId, qty);
  if (!plan.ok) return plan;
  state.openingPrices ??= state.market?.prices ?? null;
  Object.assign(state, plan.update);
  recordProgress(state, {
    type: 'trade',
    city: state.cityId,
    direction,
    drugId,
    qty,
    total: plan.total,
    profit: plan.profit,
  });
  refreshMarket(state);
  applyTradeHeat(state, tradeRiskUnits(drugId, qty, heatRules), heatRules);
  unlockBank(state);
  updateGoals(state);
  return { ok: true };
}

export function payDebt(state: GameState, amount = Math.min(state.cash, state.debt)) {
  const reason = blocked(state);
  if (reason) return { ok: false as const, reason };
  const plan = prepareDebtPayment(state, amount);
  if (!plan.ok) return plan;
  const invoice = weeklyPayment(state);
  Object.assign(state, plan.update);
  if (invoice && !invoice.missed) {
    state.collections.paid = Math.min(invoice.target, invoice.paid + plan.paid);
    if (invoice.remaining > 0 && plan.paid >= invoice.remaining)
      recordProgress(state, { type: 'settled', week: invoice.week });
  }
  record(state, { type: 'payment', paid: plan.paid, remaining: state.debt });
  if (!state.debt) {
    state.phase = 'building';
    recordProgress(state, { type: 'cleared' });
  }
  updateGoals(state);
  return { ok: true as const, paid: plan.paid };
}

export type CollectionChoice = 'pay' | 'extend' | 'miss';
export function resolveCollection(state: GameState, choice: CollectionChoice) {
  const invoice = weeklyPayment(state);
  if (!invoice?.dueNow || blocked(state)) return false;
  if (choice === 'pay') return payDebt(state, invoice.remaining).ok;
  if (choice === 'extend') {
    if (!invoice.canExtend) return false;
    state.collections.extensionDay = state.day + 1;
    record(state, { type: 'extension', remaining: invoice.remaining, due: state.day + 1 });
    updateGoals(state);
    return true;
  }
  if (choice !== 'miss') return false;
  missCollection(state);
  updateGoals(state);
  return true;
}

function missCollection(state: GameState) {
  const penalty = missedPayment(state);
  state.collections.misses = penalty.count;
  state.collections.missedDay = state.day;
  state.debt += penalty.debt;
  state.health.current -= penalty.damage;
  if (penalty.lost) state.phase = 'lost';
  record(state, { type: 'miss', penalty });
  stabilizeHealth(state);
  return state.phase === 'lost';
}

function updateMarkets(state: GameState) {
  const previous = state.market;
  const { changed, stories } = advanceMarkets(state);
  if (state.tutorial === 'travelHarlem' && state.cityId === 'harlem') {
    const market = state.districts.harlem;
    market.factors.opium *= TUTORIAL_HARLEM_PRICE / effectiveFactors(market).opium;
  }
  refreshMarket(state);
  const cities = changed.filter((id) => id !== state.cityId);
  if (cities.length) record(state, { type: 'remote', cities });
  for (const story of stories) record(state, { type: 'story', ...story });
  if (!changed.includes(state.cityId)) return;
  const prices = state.market?.prices;
  const changes =
    previous && prices
      ? DRUGS.map(({ id }) => ({ id, delta: prices[id] - previous.prices[id] })).filter(
          (change) => change.delta,
        )
      : null;
  record(state, { type: 'local', city: state.cityId, changes });
}

function tick(state: GameState, heatRules = personalHeatRules) {
  state.debt += nextInterest(state);
  state.day++;
  const bankReview = advanceBankDay(state);
  advanceHeatDay(state, heatRules);
  if (bankReview) applyBankScrutiny(state, bankReview, heatRules);
  state.openingPrices = null;
  const invoice = beginCollectionDay(state);
  if (invoice && (invoice.daysLeft === 0 || (invoice.daysLeft === 2 && invoice.remaining))) {
    const { remaining, due, week } = invoice;
    record(state, { type: 'collection', remaining, due, week });
  }
  const daysLeft = state.rules.deadline - state.day;
  if (state.debt && [30, 14, 7, 3, 1, 0].includes(daysLeft))
    record(state, { type: 'warning', daysLeft });
  updateMarkets(state);
  unlockBank(state);
  observeHealthyDay(state);
}

function advanceCampaignDay(state: GameState, heatRules = personalHeatRules) {
  if (isFinalDay(state)) {
    state.phase = 'lost';
    record(state, { type: 'deadline' });
    return true;
  }
  tick(state, heatRules);
  return false;
}

export function advanceDay(state: GameState, heatRules = personalHeatRules) {
  if (blocked(state) || weeklyPayment(state)?.dueNow) return false;
  advanceCampaignDay(state, heatRules);
  updateGoals(state);
  return true;
}

export type RecoveryMethod = 'lieLow' | 'treatment';

export function recoveryPlan(
  state: GameState,
  method: RecoveryMethod,
  heatRules = personalHeatRules,
) {
  const resting = method === 'lieLow';
  const gain = recoveryGain(
    state.health,
    resting ? CONFIG.HEALTH_REST_GAIN : CONFIG.HEALTH_TREATMENT_GAIN,
  );
  const heat = resting ? Math.min(state.heat, heatRules.lieLowReduction) : 0;
  const cost = resting ? 0 : negotiatedCost(state, CONFIG.HEALTH_TREATMENT_COST);
  const reason: FailureCode | '' =
    blocked(state) ||
    (weeklyPayment(state)?.dueNow ? 'collection' : '') ||
    (isFinalDay(state) ? 'deadline' : '') ||
    (!gain && !heat ? (resting ? 'rested' : 'healthy') : '') ||
    (state.cash < cost ? 'cash' : '');
  return { gain, heat, cost, reason };
}

export function recover(state: GameState, method: RecoveryMethod, heatRules = personalHeatRules) {
  const plan = recoveryPlan(state, method, heatRules);
  if (plan.reason) return false;
  state.cash -= plan.cost;
  state.health.current += plan.gain;
  if (method === 'lieLow') coolHeat(state, heatRules);
  if (plan.gain || plan.cost)
    recordProgress(state, {
      type: 'recovery',
      method,
      gain: plan.gain,
      cost: plan.cost,
      health: state.health.current,
    });
  advanceCampaignDay(state, heatRules);
  updateGoals(state);
  return true;
}

export function canLieLow(state: GameState) {
  return !recoveryPlan(state, 'lieLow').reason;
}

export function lieLow(state: GameState, heatRules = personalHeatRules) {
  return recover(state, 'lieLow', heatRules);
}

export function acknowledgeEmergencyTreatment(state: GameState) {
  if (state.health.emergencyNotice === null) return false;
  state.health.emergencyNotice = null;
  return true;
}

export function acknowledgePoliceStop(state: GameState) {
  if (state.heatActivity.policeNotice?.kind !== 'stop') return false;
  state.heatActivity.policeNotice = null;
  return true;
}

// Each custody day uses the same market, interest, bank and deadline rollover as ordinary play.
export function serveCustodyDay(state: GameState, heatRules = personalHeatRules) {
  const notice = state.heatActivity.policeNotice;
  if (notice?.kind !== 'arrest' || !notice.custodyRemaining || state.phase === 'lost') return false;
  let lost = weeklyPayment(state)?.dueNow ? missCollection(state) : false;
  if (!lost) lost = advanceCampaignDay(state, heatRules);
  notice.custodyRemaining--;
  if (lost) state.heatActivity.policeNotice = null;
  else if (!notice.custodyRemaining) releaseCustody(state);
  updateGoals(state);
  return true;
}

export function canWorkStreetJob(state: GameState) {
  return (
    !blocked(state) &&
    healthStatus(state.health) !== 'critical' &&
    !isFinalDay(state) &&
    !weeklyPayment(state)?.dueNow &&
    state.cash + state.bank.balance < CONFIG.JOB_CASH_LIMIT &&
    !totalHeld(state.cargoLots)
  );
}

export function workStreetJob(state: GameState, heatRules = personalHeatRules) {
  if (!canWorkStreetJob(state)) return false;
  state.cash += CONFIG.JOB_PAY;
  const damage = injuryDamage(state.health, CONFIG.HEALTH_JOB_DAMAGE);
  state.health.current -= damage;
  recordProgress(state, { type: 'job', amount: CONFIG.JOB_PAY, damage });
  stabilizeHealth(state);
  if (state.phase !== 'lost') tick(state, heatRules);
  updateGoals(state);
  return true;
}

export function travel(state: GameState, destination: CityId, heatRules = personalHeatRules) {
  const trip = planTravel(state, destination);
  const reason = blocked(state) || (weeklyPayment(state)?.dueNow ? 'collection' : trip.reason);
  if (reason) return { ...trip, ok: false as const, reason };
  const arrival: Arrival = {
    type: 'arrival',
    origin: state.cityId,
    destination,
    firstVisit: trip.status === 'accessible',
    routes: revealedByVisit(state.visitedCities, destination),
    interest: nextInterest(state),
    fare: trip.fare,
    miles: trip.miles,
  };
  const departureHeat = state.heat;
  state.cash -= trip.fare;
  state.cityId = destination;
  if (arrival.firstVisit) state.visitedCities.push(destination);
  // Price comparisons are meaningful only within one district.
  state.market = null;
  tick(state, heatRules);
  recordProgress(state, arrival);
  if (state.tutorial === 'travelManhattan') {
    state.pendingEncounter = 'wallet';
  } else if (
    state.tutorial !== 'travelHarlem' &&
    !resolvePoliceArrival(state, departureHeat, heatRules)
  )
    state.pendingEncounter = rollEncounter(state, departureHeat);
  updateGoals(state);
  return { ...trip, ok: true as const, arrivalEvent: arrival };
}

export function chooseEncounter(state: GameState, index: number) {
  if (state.phase === 'lost' || state.health.emergencyNotice !== null) return;
  const result = resolveEncounter(state, index);
  if (!result) return;
  const previousHeat = state.heat;
  Object.assign(state, result.update);
  updateHeatWarning(state, previousHeat);
  recordProgress(state, { type: 'encounter', outcome: result.outcome });
  stabilizeHealth(state);
  unlockBank(state);
  updateGoals(state);
  return result.outcome;
}

export function debugAddMoney(state: GameState, amount: number) {
  if (blocked(state) || !Number.isSafeInteger(amount) || amount <= 0) return false;
  state.cash += amount;
  record(state, { type: 'debug', amount });
  unlockBank(state);
  updateGoals(state);
  return true;
}
