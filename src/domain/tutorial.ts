import type { CityId, DrugId, GameState, TradeDirection } from 'types';
import { heldQty } from './cargo';

export const tutorialSteps = [
  'buy',
  'cargo',
  'openHarlem',
  'selectHarlem',
  'travelHarlem',
  'sell',
  'profit',
  'openManhattan',
  'selectManhattan',
  'travelManhattan',
  'encounter',
  'encounterResult',
  'debt',
  'status',
  'news',
  'finish',
] as const;

export type TutorialStep = (typeof tutorialSteps)[number];
export const TUTORIAL_QUANTITY = 10;
export const TUTORIAL_BUY_PRICE = 30;
export const TUTORIAL_HARLEM_PRICE = 95;

export function tutorialDestination(step: TutorialStep | null): CityId | null {
  if (step === 'selectHarlem' || step === 'travelHarlem') return 'harlem';
  if (step === 'selectManhattan' || step === 'travelManhattan') return 'manhattan';
  return null;
}

export function tutorialRoute(step: TutorialStep): 'market' | 'map' {
  return tutorialDestination(step) ? 'map' : 'market';
}

export function allowsTutorialTrade(
  step: TutorialStep | null,
  direction: TradeDirection,
  drug: DrugId,
  quantity: number,
) {
  return !step || (step === direction && drug === 'opium' && quantity === TUTORIAL_QUANTITY);
}

export function validTutorial(state: GameState) {
  const step = state.tutorial;
  if (step === null) return true;
  if (!tutorialSteps.includes(step) || state.phase !== 'survival') return false;
  const index = tutorialSteps.indexOf(step);
  const city =
    index < tutorialSteps.indexOf('sell')
      ? 'bronx'
      : index < tutorialSteps.indexOf('encounter')
        ? 'harlem'
        : 'manhattan';
  const cargo = heldQty(state.cargoLots, 'opium');
  return (
    state.cityId === city &&
    state.day === (city === 'bronx' ? 1 : city === 'harlem' ? 2 : 3) &&
    cargo === (index > 0 && index <= tutorialSteps.indexOf('sell') ? TUTORIAL_QUANTITY : 0) &&
    (step === 'encounter'
      ? state.pendingEncounter === 'wallet'
      : state.pendingEncounter === null) &&
    (step !== 'encounterResult' ||
      state.events.some((event) => event.type === 'encounter' && event.outcome.id === 'wallet'))
  );
}
