import { CONFIG } from 'data/config';
import { ENCOUNTERS, ENCOUNTER_CHANCE, type EncounterId } from 'data/encounters';
import { getCity } from 'data/cities';
import { DRUGS } from 'data/drugs';

import type { FailureCode, CityId, DrugId, GameState } from 'types';
import { clamp } from 'utils/math';

import { hashSeed, makeRng } from 'utils/rng';
import { addLot, totalHeld, groupCargo } from './cargo';
import { isFinalDay } from './debt';
import { calculateMarket } from './pricing';
import { healthStatus, injuryDamage } from './health';
import { negotiatedCost, rumorProductCount, skillLevel, streetSuccessChance } from './skills';

export type Effect = {
  cash?: number;
  health?: number;
  heat?: number;
  cargo?: { id: DrugId; qty: number; price: number };
  report?: { city: CityId; local: CityId; tips: { id: DrugId; direction: string }[] };
};
export type ChoiceId =
  | 'askAbout'
  | 'walkAway'
  | 'handOverPocketMoney'
  | 'pushThroughTheCrowd'
  | 'callForHelp'
  | 'takeTheBet'
  | 'takeTheCrate'
  | 'makeARunForIt'
  | 'buyTheRemainingStock'
  | 'getPatchedUp'
  | 'takeTheShift'
  | 'returnTheWallet'
  | 'keepTheCash'
  | 'orderAHotMeal'
  | 'keepALowProfile'
  | 'submitToInspection'
  | 'cooperate';
type Choice = { label: ChoiceId; effect: Effect; alternate?: Effect };

export function encounterChance(city: CityId, heat: number) {
  return ENCOUNTER_CHANCE[city] + Math.floor(heat / 2);
}

function draw(state: GameState, purpose: string) {
  return makeRng(hashSeed('encounter', state.seed, state.day, state.cityId, purpose))();
}

export function rollEncounter(state: GameState, departureHeat = state.heat): EncounterId | null {
  if (
    isFinalDay(state) ||
    draw(state, 'chance') * 100 >= encounterChance(state.cityId, departureHeat)
  )
    return null;
  const pool = (Object.keys(ENCOUNTERS) as EncounterId[]).filter((id) => {
    if (state.recentEncounters.includes(id)) return false;
    if (id === 'rumors' && state.visitedCities.length < 2) return false;
    if (id === 'shift' && healthStatus(state.health) === 'critical') return false;
    if (id === 'diner' && state.heat === 0 && state.health.current === state.health.max)
      return false;
    // Keep at least two usable choices, including the free option.
    return availableChoices(state, id).filter((choice) => !choice.blocked).length >= 2;
  });
  return pool[Math.floor(draw(state, 'type') * pool.length)] ?? null;
}

function rumor(state: GameState): Choice {
  const others = state.visitedCities.filter((id) => id !== state.cityId);
  const city = getCity(others[Math.floor(draw(state, 'tip') * others.length)]!);
  const { prices } = calculateMarket(city.id, state.districts[city.id], state.supply);
  const products: DrugId[] = ['hash', 'acid', 'oxy'];
  const count = rumorProductCount(skillLevel(state.skills.connections.experience).level);
  const extra = DRUGS.map(({ id }) => id).filter((id) => !products.includes(id));
  const rng = makeRng(hashSeed('encounter', state.seed, state.day, state.cityId, 'rumor-products'));
  while (products.length < count && extra.length) {
    const [id] = extra.splice(Math.floor(rng() * extra.length), 1);
    if (id) products.push(id);
  }
  const tips = products.map((id) => {
    const local = state.market!.prices[id];
    const direction = prices[id] > local ? 'higher' : prices[id] < local ? 'lower' : 'similar';
    return { id, direction };
  });
  return {
    label: 'askAbout',
    effect: {
      cash: -negotiatedCost(state, 15),
      report: { city: city.id, local: state.cityId, tips },
    },
  };
}

function cargoCost(state: GameState) {
  return groupCargo(state.cargoLots).reduce((sum, group) => sum + group.totalCost, 0);
}

function offers(state: GameState, id: EncounterId): Choice[] {
  const cargoValue = cargoCost(state);
  const stake = Math.min(500, Math.max(25, Math.round((state.cash + cargoValue) * 0.025)));
  const leave: Choice = { label: 'walkAway', effect: {} };
  switch (id) {
    case 'robbery':
      return [
        { label: 'handOverPocketMoney', effect: { cash: -stake } },
        {
          label: 'pushThroughTheCrowd',
          effect: { health: -CONFIG.HEALTH_ROBBERY_DAMAGE },
          alternate: {},
        },
        { label: 'callForHelp', effect: { heat: 1 } },
      ];
    case 'stranger':
      return [{ label: 'takeTheBet', effect: { cash: -stake }, alternate: { cash: stake } }, leave];
    case 'crate':
      return [
        {
          label: 'takeTheCrate',
          effect: {
            cargo: {
              id: 'hash',
              qty: Math.min(2, state.capacity - totalHeld(state.cargoLots)),
              price: 0,
            },
            heat: 1,
          },
        },
        leave,
      ];
    case 'checkpoint':
      return [
        {
          label: cargoValue ? 'submitToInspection' : 'cooperate',
          effect: { heat: -1, cash: -Math.min(state.cash, Math.round(cargoValue * 0.03)) },
        },
        {
          label: 'makeARunForIt',
          effect: { heat: 2, health: -CONFIG.HEALTH_CHECKPOINT_DAMAGE },
          alternate: { heat: -2 },
        },
      ];
    case 'merchant': {
      const qty = Math.min(3, state.capacity - totalHeld(state.cargoLots));
      const price = negotiatedCost(state, Math.max(1, Math.floor(state.market!.prices.acid * 0.8)));
      return [
        {
          label: 'buyTheRemainingStock',
          effect: { cash: -price * qty, cargo: { id: 'acid', qty, price } },
        },
        leave,
      ];
    }
    case 'rumors':
      return [rumor(state), leave];
    case 'clinic':
      return [
        { label: 'getPatchedUp', effect: { cash: -negotiatedCost(state, 30), health: 6 } },
        leave,
      ];
    case 'shift':
      return [
        { label: 'takeTheShift', effect: { cash: 45, health: -CONFIG.HEALTH_SHIFT_DAMAGE } },
        leave,
      ];
    case 'wallet':
      return [
        { label: 'returnTheWallet', effect: { heat: -1 } },
        { label: 'keepTheCash', effect: { cash: Math.min(150, stake), heat: 1 } },
      ];
    case 'diner':
      return [
        { label: 'orderAHotMeal', effect: { cash: -negotiatedCost(state, 12), health: 2 } },
        { label: 'keepALowProfile', effect: { heat: -1 } },
        leave,
      ];
  }
}

function limitEffect(state: GameState, effect: Effect) {
  return {
    ...effect,
    health:
      (effect.health ?? 0) < 0
        ? -injuryDamage(state.health, -(effect.health ?? 0))
        : Math.min(effect.health ?? 0, state.health.max - state.health.current),
    heat: clamp(effect.heat ?? 0, -state.heat, CONFIG.HEAT_MAX - state.heat),
  };
}

function unavailableReason(state: GameState, effect: Effect): FailureCode | '' {
  if (
    state.pendingEncounter === 'shift' &&
    (effect.health ?? 0) < 0 &&
    healthStatus(state.health) === 'critical'
  )
    return 'injured';
  if (state.cash + (effect.cash ?? 0) < 0) return 'cash';
  if ((effect.health ?? 0) > 0 && state.health.current === state.health.max) return 'healthy';
  if (
    (effect.heat ?? 0) > 0 &&
    state.heat === CONFIG.HEAT_MAX &&
    (effect.cargo || (effect.cash ?? 0) > 0)
  )
    return 'heat';
  if (
    effect.cargo &&
    (effect.cargo.qty <= 0 || totalHeld(state.cargoLots) + effect.cargo.qty > state.capacity)
  )
    return 'full';
  return '';
}

function availableChoices(state: GameState, id: EncounterId) {
  return offers(state, id).map((choice) => {
    const blocked =
      unavailableReason(state, choice.effect) ||
      (choice.alternate ? unavailableReason(state, choice.alternate) : '');
    const effect = limitEffect(state, choice.effect);
    const alternate = choice.alternate && limitEffect(state, choice.alternate);
    const riskyEscape = choice.label === 'pushThroughTheCrowd' || choice.label === 'makeARunForIt';
    const alternateChance = riskyEscape
      ? streetSuccessChance(skillLevel(state.skills.streetSmarts.experience).level)
      : 50;
    return { label: choice.label, effect, alternate, alternateChance, blocked };
  });
}

export function encounterChoices(state: GameState) {
  return state.pendingEncounter ? availableChoices(state, state.pendingEncounter) : [];
}

export function resolveEncounter(state: GameState, index: number) {
  const id = state.pendingEncounter;
  if (!id || !Number.isInteger(index)) return null;
  const choice = encounterChoices(state)[index];
  if (!choice || choice.blocked) return null;
  const effect =
    choice.alternate && draw(state, 'outcome') * 100 < choice.alternateChance
      ? choice.alternate
      : choice.effect;
  const cargo = effect.cargo;
  return {
    outcome: { id, label: choice.label, effect },
    update: {
      cash: state.cash + (effect.cash ?? 0),
      heat: state.heat + effect.heat,
      health: { ...state.health, current: state.health.current + effect.health },
      cargoLots: cargo
        ? addLot(state.cargoLots, cargo.id, cargo.qty, cargo.price, state.day, state.cityId)
        : state.cargoLots,
      recentEncounters: [...state.recentEncounters, id].slice(-CONFIG.ENCOUNTER_COOLDOWN),
      pendingEncounter: null,
    },
  };
}
