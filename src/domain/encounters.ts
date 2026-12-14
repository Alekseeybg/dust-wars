import { CONFIG } from 'data/config';
import { ENCOUNTERS, ENCOUNTER_CHANCE, type EncounterId } from 'data/encounters';
import { getCity } from 'data/cities';
import { getDrug } from 'data/drugs';
import type { CityId, DrugId, GameState } from 'types';
import { clamp } from 'utils/math';
import { money } from 'utils/format';
import { hashSeed, makeRng } from 'utils/rng';
import { addLot, totalHeld, groupCargo } from './cargo';
import { isFinalDay } from './debt';
import { calculateMarket } from './pricing';

type Effect = {
  cash?: number;
  health?: number;
  heat?: number;
  cargo?: { id: DrugId; qty: number; price: number };
  report?: string;
};
type Choice = { label: string; effect: Effect; alternate?: Effect };

export function encounterChance(city: CityId, heat: number) {
  return ENCOUNTER_CHANCE[city] + Math.floor(heat / 2);
}

function draw(state: GameState, purpose: string) {
  return makeRng(hashSeed('encounter', state.seed, state.day, state.cityId, purpose))();
}

export function rollEncounter(state: GameState): EncounterId | null {
  if (isFinalDay(state) || draw(state, 'chance') * 100 >= encounterChance(state.cityId, state.heat))
    return null;
  const pool = (Object.keys(ENCOUNTERS) as EncounterId[]).filter((id) => {
    if (state.recentEncounters.includes(id)) return false;
    if (id === 'rumors' && state.visitedCities.length < 2) return false;
    if (id === 'shift' && state.health.current <= 2) return false;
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
  const tips = products.map((id) => {
    const local = state.market!.prices[id];
    const direction = prices[id] > local ? 'higher' : prices[id] < local ? 'lower' : 'similar';
    return getDrug(id).name + ' ' + direction;
  });
  return {
    label: 'Ask about ' + city.name,
    effect: {
      cash: -15,
      report:
        city.name + ' compared with ' + getCity(state.cityId).name + ' today: ' + tips.join(', '),
    },
  };
}

function cargoCost(state: GameState) {
  return groupCargo(state.cargoLots).reduce((sum, group) => sum + group.totalCost, 0);
}

function offers(state: GameState, id: EncounterId): Choice[] {
  const cargoValue = cargoCost(state);
  const stake = Math.min(500, Math.max(25, Math.round((state.cash + cargoValue) * 0.025)));
  const leave = { label: 'Walk away', effect: {} };
  switch (id) {
    case 'robbery':
      return [
        { label: 'Hand over pocket money', effect: { cash: -stake } },
        { label: 'Push through the crowd', effect: { health: -3 }, alternate: {} },
        { label: 'Call for help', effect: { heat: 1 } },
      ];
    case 'stranger':
      return [
        { label: 'Take the bet', effect: { cash: -stake }, alternate: { cash: stake } },
        leave,
      ];
    case 'crate':
      return [
        {
          label: 'Take the crate',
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
          label: cargoValue ? 'Submit to inspection' : 'Cooperate',
          effect: { heat: -1, cash: -Math.min(state.cash, Math.round(cargoValue * 0.03)) },
        },
        { label: 'Make a run for it', effect: { heat: 2 }, alternate: { heat: -2 } },
      ];
    case 'merchant': {
      const qty = Math.min(3, state.capacity - totalHeld(state.cargoLots));
      const price = Math.max(1, Math.floor(state.market!.prices.acid * 0.8));
      return [
        {
          label: 'Buy the remaining stock',
          effect: { cash: -price * qty, cargo: { id: 'acid', qty, price } },
        },
        leave,
      ];
    }
    case 'rumors':
      return [rumor(state), leave];
    case 'clinic':
      return [{ label: 'Get patched up', effect: { cash: -30, health: 6 } }, leave];
    case 'shift':
      return [{ label: 'Take the shift', effect: { cash: 45, health: -2 } }, leave];
    case 'wallet':
      return [
        { label: 'Return the wallet', effect: { heat: -1 } },
        { label: 'Keep the cash', effect: { cash: Math.min(150, stake), heat: 1 } },
      ];
    case 'diner':
      return [
        { label: 'Order a hot meal', effect: { cash: -12, health: 2 } },
        { label: 'Keep a low profile', effect: { heat: -1 } },
        leave,
      ];
  }
}

function describe(effect: Effect) {
  const parts: string[] = [];
  if (effect.cash) parts.push((effect.cash > 0 ? '+' : '−') + money(Math.abs(effect.cash)));
  if (effect.cargo) parts.push('+' + effect.cargo.qty + 'g ' + getDrug(effect.cargo.id).name);
  if (effect.health) parts.push((effect.health > 0 ? '+' : '') + effect.health + ' health');
  if (effect.heat) parts.push((effect.heat > 0 ? '+' : '') + effect.heat + ' heat');
  return parts.join(' · ') || 'No change';
}

function limitEffect(state: GameState, effect: Effect) {
  return {
    ...effect,
    health: clamp(
      effect.health ?? 0,
      1 - state.health.current,
      state.health.max - state.health.current,
    ),
    heat: clamp(effect.heat ?? 0, -state.heat, CONFIG.HEAT_MAX - state.heat),
  };
}

function unavailableReason(state: GameState, effect: Effect) {
  if (state.cash + (effect.cash ?? 0) < 0) return 'Not enough cash';
  if ((effect.health ?? 0) > 0 && state.health.current === state.health.max)
    return 'Already healthy';
  if (
    (effect.heat ?? 0) > 0 &&
    state.heat === CONFIG.HEAT_MAX &&
    (effect.cargo || (effect.cash ?? 0) > 0)
  )
    return 'Heat at maximum';
  if (
    effect.cargo &&
    (effect.cargo.qty <= 0 || totalHeld(state.cargoLots) + effect.cargo.qty > state.capacity)
  )
    return 'Cargo full';
  return '';
}

function availableChoices(state: GameState, id: EncounterId) {
  return offers(state, id).map((choice) => {
    const blocked =
      unavailableReason(state, choice.effect) ||
      (choice.alternate ? unavailableReason(state, choice.alternate) : '');
    const effect = limitEffect(state, choice.effect);
    const alternate = choice.alternate && limitEffect(state, choice.alternate);
    const hint = alternate
      ? '50% ' + describe(effect) + ' · 50% ' + describe(alternate)
      : describe(effect);
    return { label: choice.label, effect, alternate, blocked, hint };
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
    choice.alternate && draw(state, 'outcome') < 0.5 ? choice.alternate : choice.effect;
  const cargo = effect.cargo;
  const message =
    choice.label + ' · ' + describe(effect) + (effect.report ? ' · ' + effect.report : '');
  return {
    message,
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
