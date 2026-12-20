import { CONFIG } from 'data/config';
import { productBalance } from 'data/drugs';
import type { ConfiscatedCargo, DrugId, GameState, HeatActivity } from 'types';
import { groupCargo, removeLots, totalHeld } from './cargo';
import { isFinalDay } from './debt';
import { record } from './events';
import { hashSeed, makeRng } from 'utils/rng';

// The simulator can supply alternatives without changing the saved campaign or the live defaults.
export interface HeatRules {
  tradeVolume: number;
  dailyCap: number;
  decayInterval: number;
  lieLowReduction: number;
  policeScale: number;
  confiscationReduction: number;
  arrestChance: number;
  custodyDays: number;
  scrutiny: boolean;
  weightedTrades: boolean;
}

export const personalHeatRules: Readonly<HeatRules> = {
  tradeVolume: CONFIG.HEAT_TRADE_VOLUME,
  dailyCap: CONFIG.HEAT_DAILY_TRADE_CAP,
  decayInterval: CONFIG.HEAT_DECAY_INTERVAL,
  lieLowReduction: CONFIG.HEAT_LIE_LOW_REDUCTION,
  policeScale: 1,
  confiscationReduction: 0,
  arrestChance: CONFIG.HEAT_ARREST_CHANCE,
  custodyDays: CONFIG.HEAT_CUSTODY_DAYS,
  scrutiny: true,
  weightedTrades: true,
};

export const legacyHeatRules: Readonly<HeatRules> = {
  ...personalHeatRules,
  dailyCap: 0,
  decayInterval: 0,
  policeScale: 0,
  arrestChance: 0,
  scrutiny: false,
  weightedTrades: false,
};

export function newHeatActivity(): HeatActivity {
  return { tradeProgress: 0, tradeHeatToday: 0, warningPending: null, policeNotice: null };
}

export function heatTier(level: number) {
  if (level >= CONFIG.HEAT_MAX) return 'critical';
  if (level >= CONFIG.HEAT_WARNING_LEVEL) return 'high';
  if (level >= 4) return 'elevated';
  return 'low';
}

export function updateHeatWarning(state: GameState, previous: number) {
  const tier = heatTier(state.heat);
  if (tier !== 'critical' && state.heatActivity.warningPending === 'critical')
    state.heatActivity.warningPending = null;
  if (state.heat < CONFIG.HEAT_WARNING_LEVEL) state.heatActivity.warningPending = null;
  if (state.heat === CONFIG.HEAT_MAX && previous < CONFIG.HEAT_MAX)
    state.heatActivity.warningPending = 'critical';
  else if (state.heat >= CONFIG.HEAT_WARNING_LEVEL && previous < CONFIG.HEAT_WARNING_LEVEL)
    state.heatActivity.warningPending = 'high';
}

function changeHeat(state: GameState, delta: number) {
  const previous = state.heat;
  state.heat = Math.min(CONFIG.HEAT_MAX, Math.max(0, previous + delta));
  updateHeatWarning(state, previous);
  return state.heat - previous;
}

function recordHeat(state: GameState, delta: number, cause: 'trade' | 'decay' | 'lieLow') {
  const applied = changeHeat(state, delta);
  if (applied) record(state, { type: 'heatChanged', cause, delta: applied, level: state.heat });
  return applied;
}

export function tradeExposure(
  state: Pick<GameState, 'heatActivity'>,
  quantity: number,
  rules = personalHeatRules,
) {
  const { tradeProgress, tradeHeatToday } = state.heatActivity;
  const total = tradeProgress + quantity;
  const earned = Math.min(
    Math.floor(total / rules.tradeVolume),
    Math.max(0, rules.dailyCap - tradeHeatToday),
  );
  return { earned, progress: total % rules.tradeVolume };
}

export function tradeRiskUnits(id: DrugId, quantity: number, rules = personalHeatRules) {
  return quantity * (rules.weightedTrades ? productBalance(id).heat : 1);
}

export function applyTradeHeat(state: GameState, quantity: number, rules = personalHeatRules) {
  if (!rules.dailyCap) return;
  const { earned, progress } = tradeExposure(state, quantity, rules);
  state.heatActivity.tradeProgress = progress;
  state.heatActivity.tradeHeatToday += earned;
  recordHeat(state, earned, 'trade');
}

export function advanceHeatDay(state: GameState, rules = personalHeatRules) {
  state.heatActivity.tradeHeatToday = 0;
  if (rules.decayInterval && (state.day - 1) % rules.decayInterval === 0)
    recordHeat(state, -1, 'decay');
}

export function coolHeat(state: GameState, rules = personalHeatRules) {
  return recordHeat(state, -rules.lieLowReduction, 'lieLow');
}

export function applyBankScrutiny(
  state: GameState,
  review: { repeatedDeposits: boolean; highBalance: boolean },
  rules = personalHeatRules,
) {
  if (!rules.scrutiny || (!review.repeatedDeposits && !review.highBalance)) return;
  const delta = changeHeat(state, 1);
  record(state, { type: 'bankScrutiny', ...review, delta });
}

export type PoliceRisk = { kind: 'stop' | 'arrest'; chance: number; confiscation: number };
export function policeRisk(level: number, rules = personalHeatRules): PoliceRisk | null {
  if (level >= CONFIG.HEAT_MAX)
    return rules.arrestChance
      ? { kind: 'arrest', chance: rules.arrestChance, confiscation: 100 }
      : null;
  const tier = CONFIG.POLICE_TIERS.find(({ minimum }) => level >= minimum);
  return tier && rules.policeScale
    ? {
        kind: 'stop',
        chance: tier.chance * rules.policeScale,
        confiscation: Math.max(0, tier.confiscation - rules.confiscationReduction),
      }
    : null;
}

function confiscate(state: GameState, percent: number): ConfiscatedCargo[] {
  const target = Math.ceil((totalHeld(state.cargoLots) * percent) / 100);
  const shares = groupCargo(state.cargoLots).map((group) => {
    const exact = (group.total * percent) / 100;
    return { id: group.id, qty: Math.floor(exact), fraction: exact % 1 };
  });
  let remainder = target - shares.reduce((sum, share) => sum + share.qty, 0);
  shares.sort((a, b) => b.fraction - a.fraction);
  const confiscated: ConfiscatedCargo[] = [];
  for (const share of shares) {
    if (remainder > 0) {
      share.qty++;
      remainder--;
    }
    if (!share.qty) continue;
    const removed = removeLots(state.cargoLots, share.id, share.qty);
    state.cargoLots = removed.lots;
    confiscated.push({ id: share.id, qty: share.qty, cost: removed.costRemoved });
  }
  return confiscated;
}

/** Departure Heat determines the advertised risk; the roll uses an independent seeded stream. */
export function resolvePoliceArrival(
  state: GameState,
  departureHeat: number,
  rules = personalHeatRules,
) {
  const risk = policeRisk(departureHeat, rules);
  if (!risk || isFinalDay(state)) return false;
  const roll =
    makeRng(hashSeed('experimental-police', state.seed, state.day, state.cityId))() * 100;
  if (roll >= risk.chance) return false;
  const cargo = confiscate(state, risk.confiscation);
  const custodyDays = risk.kind === 'arrest' ? rules.custodyDays : 0;
  state.heatActivity.policeNotice = { kind: risk.kind, cargo, custodyRemaining: custodyDays };
  state.pendingEncounter = null;
  record(state, {
    type: risk.kind === 'arrest' ? 'arrest' : 'policeStop',
    city: state.cityId,
    cargo,
    custodyDays,
  });
  return true;
}

export function releaseCustody(state: GameState) {
  changeHeat(state, Math.min(state.heat, CONFIG.HEAT_RELEASE_LEVEL) - state.heat);
  state.heatActivity.policeNotice = null;
  record(state, { type: 'released', level: state.heat });
}
