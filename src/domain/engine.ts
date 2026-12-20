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
import { planTravel, revealedByVisit } from './travel';
import { advanceBankDay, unlockBank } from './bank';

function blocked(state: GameState): FailureCode | '' {
  if (state.phase === 'lost') return 'lost';
  if (state.pendingEncounter) return 'encounter';
  return '';
}

export function trade(
  state: GameState,
  direction: TradeDirection,
  drugId: DrugId,
  qty: number,
  reviewingCollection = false,
): TradeResult {
  const reason = blocked(state);
  if (reason) return { ok: false, reason };
  if (!reviewingCollection && weeklyPayment(state)?.dueNow)
    return { ok: false, reason: 'collection' };
  const plan = prepareTrade(state, direction, drugId, qty);
  if (!plan.ok) return plan;
  state.openingPrices ??= state.market?.prices ?? null;
  Object.assign(state, plan.update);
  record(state, {
    type: 'trade',
    city: state.cityId,
    direction,
    drugId,
    qty,
    total: plan.total,
    profit: plan.profit,
  });
  refreshMarket(state);
  unlockBank(state);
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
    if (invoice.dueNow && plan.paid >= invoice.remaining)
      record(state, { type: 'settled', week: invoice.week });
  }
  record(state, { type: 'payment', paid: plan.paid, remaining: state.debt });
  if (!state.debt) {
    state.phase = 'building';
    record(state, { type: 'cleared' });
  }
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
    return true;
  }
  if (choice !== 'miss') return false;
  const penalty = missedPayment(state);
  state.collections.misses = penalty.count;
  state.collections.missedDay = state.day;
  state.debt += penalty.debt;
  state.health.current -= penalty.damage;
  if (penalty.lost) state.phase = 'lost';
  record(state, { type: 'miss', penalty });
  return true;
}

function updateMarkets(state: GameState) {
  const previous = state.market;
  const { changed, stories } = advanceMarkets(state);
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

function tick(state: GameState) {
  state.debt += nextInterest(state);
  state.day++;
  advanceBankDay(state);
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
}

export function advanceDay(state: GameState) {
  if (blocked(state) || weeklyPayment(state)?.dueNow) return false;
  if (isFinalDay(state)) {
    state.phase = 'lost';
    record(state, { type: 'deadline' });
  } else tick(state);
  return true;
}

export function canWorkStreetJob(state: GameState) {
  return (
    state.phase === 'survival' &&
    !state.pendingEncounter &&
    !isFinalDay(state) &&
    !weeklyPayment(state)?.dueNow &&
    state.cash + state.bank.balance < CONFIG.JOB_CASH_LIMIT &&
    !totalHeld(state.cargoLots)
  );
}

export function workStreetJob(state: GameState) {
  if (!canWorkStreetJob(state)) return false;
  state.cash += CONFIG.JOB_PAY;
  record(state, { type: 'job', amount: CONFIG.JOB_PAY });
  tick(state);
  return true;
}

export function travel(state: GameState, destination: CityId) {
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
  state.cash -= trip.fare;
  state.cityId = destination;
  if (arrival.firstVisit) state.visitedCities.push(destination);
  // Price comparisons are meaningful only within one district.
  state.market = null;
  tick(state);
  record(state, arrival);
  state.pendingEncounter = rollEncounter(state);
  return { ...trip, ok: true as const, arrivalEvent: arrival };
}

export function chooseEncounter(state: GameState, index: number) {
  const result = resolveEncounter(state, index);
  if (!result) return;
  Object.assign(state, result.update);
  record(state, { type: 'encounter', outcome: result.outcome });
  unlockBank(state);
  return result.outcome;
}

export function debugAddMoney(state: GameState, amount: number) {
  if (blocked(state) || !Number.isSafeInteger(amount) || amount <= 0) return false;
  state.cash += amount;
  record(state, { type: 'debug', amount });
  unlockBank(state);
  return true;
}
