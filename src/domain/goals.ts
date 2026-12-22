import { GOALS, type Goal, type GoalId } from 'data/goals';
import { DRUG_BY_ID } from 'data/drugs';
import { SKILLS } from 'data/skills';
import type { GameState, PlayerGoals } from 'types';
import { record, type CampaignEvent } from './events';

export function newGoals(legacyTradeCount = 0): PlayerGoals {
  return {
    completed: [],
    completion: null,
    eventCursor: 0,
    tradeCount: legacyTradeCount,
    soldProducts: [],
    firstProfit: false,
    netProfit: 0,
    bestProfit: 0,
    encounters: 0,
    paidRumor: false,
    healthyDay: false,
    receivedInterest: false,
    peakBankBalance: 0,
    peakWealth: 0,
    boughtCargoKit: false,
  };
}

function trackEvent(progress: PlayerGoals, event: CampaignEvent) {
  switch (event.type) {
    case 'trade':
      progress.tradeCount++;
      if (event.direction !== 'sell') break;
      if (DRUG_BY_ID.has(event.drugId) && !progress.soldProducts.includes(event.drugId))
        progress.soldProducts.push(event.drugId);
      if (Number.isFinite(event.profit)) {
        progress.firstProfit ||= event.profit > 0;
        progress.netProfit += event.profit;
        progress.bestProfit = Math.max(progress.bestProfit, progress.netProfit);
      }
      break;
    case 'encounter':
      progress.encounters++;
      progress.paidRumor ||= !!event.outcome.effect.report && (event.outcome.effect.cash ?? 0) < 0;
      break;
    case 'rumor':
      progress.paidRumor ||= event.cost > 0;
      break;
    case 'bankInterest':
      progress.receivedInterest ||= event.amount > 0;
      progress.peakBankBalance = Math.max(progress.peakBankBalance, event.balance);
      break;
    case 'bankDeposit':
    case 'bankWithdrawal':
      progress.peakBankBalance = Math.max(progress.peakBankBalance, event.balance);
      break;
    case 'equipment':
      progress.boughtCargoKit ||= event.action === 'buy' && event.id === 'cargoKit';
      break;
  }
}

function goalValue(state: GameState, id: GoalId): number {
  const progress = state.goals;
  switch (id) {
    case 'firstProfit':
      return Number(
        progress.firstProfit ||
          state.reputation.lastProfitableDay !== null ||
          state.reputation.profitableCities.length > 0,
      );
    case 'streetTrader':
      return progress.tradeCount;
    case 'fullCatalog':
      return progress.soldProducts.length;
    case 'citywideBusiness':
      return state.reputation.profitableCities.length;
    case 'tradersFortune':
      return progress.bestProfit;
    case 'beyondBronx':
    case 'knowCity':
      return state.visitedCities.length;
    case 'wordOnStreet':
      return Number(progress.paidRumor);
    case 'streetExperience':
      return progress.encounters;
    case 'backInShape':
      return Number(progress.healthyDay);
    case 'openForBusiness':
      return Number(state.unlockedFeatures.bank);
    case 'moneyAtWork':
      return Number(progress.receivedInterest);
    case 'rainyDayFund':
      return progress.peakBankBalance;
    case 'debtFree':
      return Number(state.debt === 0 && state.phase !== 'survival');
    case 'financialFreedom':
      return progress.peakWealth;
    case 'established':
    case 'cityLegend':
      return state.reputation.points;
    case 'specialist':
      return Math.max(...SKILLS.map(({ id }) => state.skills[id].experience));
    case 'wellEquipped':
      return state.equipment.vendors.length;
    case 'heavyLoad':
      return Number(progress.boughtCargoKit || state.equipment.owned.cargoKit !== undefined);
  }
}

export function goalProgress(state: GameState, goal: Goal) {
  const complete = state.goals.completed.includes(goal.id);
  return {
    complete,
    value: complete ? goal.target : Math.min(goal.target, goalValue(state, goal.id)),
    target: goal.target,
  };
}

export function goalSummary(state: Pick<GameState, 'goals'>) {
  const completed = state.goals.completed.length;
  return { completed, total: GOALS.length, percent: Math.round((completed / GOALS.length) * 100) };
}

/** Record the condition after daily rollover and before arrival encounters. */
export function observeHealthyDay(state: GameState) {
  if (state.day > 10 && state.health.current === state.health.max && state.heat === 0)
    state.goals.healthyDay = true;
}

/** Consume only newly appended events and evaluate milestones once a command has committed. */
export function updateGoals(state: GameState, announce = true) {
  const progress = state.goals;
  for (const event of state.events.slice(progress.eventCursor)) trackEvent(progress, event);
  progress.peakBankBalance = Math.max(
    progress.peakBankBalance,
    state.bank.balance,
    state.bank.peakBalance,
  );
  progress.peakWealth = Math.max(progress.peakWealth, state.cash + state.bank.balance);
  for (const goal of GOALS) {
    if (progress.completed.includes(goal.id) || goalValue(state, goal.id) < goal.target) continue;
    progress.completed.push(goal.id);
    if (announce) record(state, { type: 'goalCompleted', goal: goal.id });
  }
  if (
    !progress.completion &&
    state.phase === 'building' &&
    progress.completed.length === GOALS.length
  ) {
    progress.completion = {
      day: state.day,
      cash: state.cash,
      bankBalance: state.bank.balance,
      tradeCount: progress.tradeCount,
      netProfit: progress.netProfit,
      acknowledged: false,
    };
  }
  progress.eventCursor = state.events.length;
}

function wealthDelta(event: CampaignEvent): number {
  switch (event.type) {
    case 'trade':
      return event.direction === 'buy' ? -event.total : event.total;
    case 'payment':
      return -event.paid;
    case 'arrival':
      return -event.fare;
    case 'bankInterest':
    case 'job':
    case 'debug':
      return event.amount;
    case 'recovery':
    case 'emergencyTreatment':
    case 'rumor':
      return -event.cost;
    case 'encounter':
      return event.outcome.effect.cash ?? 0;
    case 'equipment':
      return event.action === 'buy' ? -event.amount : event.action === 'sell' ? event.amount : 0;
    default:
      return 0;
  }
}

/** Transfers do not change combined cash and savings. Work backward from the saved balance. */
function historicalPeakWealth(state: GameState) {
  let wealth = state.cash + state.bank.balance;
  let best = wealth;
  for (let index = state.events.length - 1; index >= 0; index--) {
    const change = wealthDelta(state.events[index]!);
    if (!Number.isFinite(change)) break;
    wealth -= change;
    if (wealth < 0) break;
    best = Math.max(best, wealth);
  }
  return best;
}

function rolloverEvent(event: CampaignEvent) {
  if (event.type === 'heatChanged') return event.cause === 'decay';
  return [
    'bankInterest',
    'bankScrutiny',
    'collection',
    'warning',
    'remote',
    'story',
    'local',
    'bankUnlocked',
  ].includes(event.type);
}

/** Reconstruct daily health and Heat only when the structured history starts with the campaign. */
function historicalHealthyDay(state: GameState) {
  if (state.events[0]?.type !== 'start') return false;
  let health = state.health.max;
  let heat = 0;
  let day = 1;
  let pendingRollover = false;
  let achieved = false;
  const healthy = () => health === state.health.max && heat === 0;
  function finishRollover() {
    if (pendingRollover && day > 10 && healthy()) achieved = true;
    pendingRollover = false;
  }
  for (const event of state.events) {
    if (event.day > day) {
      finishRollover();
      if (event.day > day + 1 && event.day - 1 > 10 && healthy()) achieved = true;
      day = event.day;
      pendingRollover = true;
    }
    if (pendingRollover && !rolloverEvent(event)) finishRollover();
    switch (event.type) {
      case 'heatChanged':
      case 'released':
        heat = event.level;
        break;
      case 'bankScrutiny':
        heat += event.delta;
        break;
      case 'encounter':
        health += event.outcome.effect.health ?? 0;
        heat += event.outcome.effect.heat ?? 0;
        break;
      case 'job':
        health -= event.damage ?? 0;
        break;
      case 'miss':
        health -= event.penalty.damage ?? 0;
        break;
      case 'recovery':
      case 'emergencyTreatment':
        health = event.health;
        break;
      case 'healthLost':
        health = 0;
        break;
    }
  }
  finishRollover();
  if (state.day > day && state.day > 10 && healthy()) achieved = true;
  return achieved && health === state.health.current && heat === state.heat;
}

export function restoreGoals(state: GameState, legacyTradeCount = 0) {
  state.goals = newGoals(legacyTradeCount);
  state.goals.peakWealth = historicalPeakWealth(state);
  state.goals.healthyDay = historicalHealthyDay(state);
  updateGoals(state, false);
}

export function validGoals(state: GameState) {
  const progress = state.goals;
  const count = (value: number) => Number.isSafeInteger(value) && value >= 0;
  if (!progress || !Array.isArray(progress.completed) || !Array.isArray(progress.soldProducts))
    return false;
  const completion = progress.completion;
  if (
    completion !== null &&
    (!completion ||
      progress.completed.length !== GOALS.length ||
      state.phase === 'survival' ||
      !count(completion.day) ||
      completion.day < 1 ||
      completion.day > state.day ||
      !count(completion.cash) ||
      !count(completion.bankBalance) ||
      !count(completion.tradeCount) ||
      completion.tradeCount > progress.tradeCount ||
      !Number.isSafeInteger(completion.netProfit) ||
      typeof completion.acknowledged !== 'boolean')
  )
    return false;
  return (
    new Set(progress.completed).size === progress.completed.length &&
    progress.completed.every((id) => GOALS.some((goal) => goal.id === id)) &&
    new Set(progress.soldProducts).size === progress.soldProducts.length &&
    progress.soldProducts.every((id) => DRUG_BY_ID.has(id)) &&
    count(progress.eventCursor) &&
    progress.eventCursor <= state.events.length &&
    [
      progress.tradeCount,
      progress.bestProfit,
      progress.encounters,
      progress.peakBankBalance,
      progress.peakWealth,
    ].every(count) &&
    Number.isSafeInteger(progress.netProfit) &&
    progress.bestProfit >= progress.netProfit &&
    [
      progress.firstProfit,
      progress.paidRumor,
      progress.healthyDay,
      progress.receivedInterest,
      progress.boughtCargoKit,
    ].every((value) => typeof value === 'boolean')
  );
}
