import { failureText } from './errors';
import { getCity } from 'data/cities';
import { productInSentence } from './markets';
import { getDrug } from 'data/drugs';
import { money, probability } from 'src/presentation/format';
import { encounterChoices, type Effect, type ChoiceId } from 'domain/encounters';
import type { GameState } from 'types';
import type { EncounterOutcome } from 'domain/events';
import { t } from './i18n';
import { collapseWarning } from './health';
const labels: Record<ChoiceId, string> = {
  askAbout: 'Ask about {city}',
  walkAway: 'Walk away',
  handOverPocketMoney: 'Hand over pocket money',
  pushThroughTheCrowd: 'Push through the crowd',
  callForHelp: 'Call for help',
  takeTheBet: 'Take the bet',
  takeTheCrate: 'Take the crate',
  makeARunForIt: 'Make a run for it',
  buyTheRemainingStock: 'Buy the remaining stock',
  getPatchedUp: 'Get patched up',
  takeTheShift: 'Take the shift',
  returnTheWallet: 'Return the wallet',
  keepTheCash: 'Keep the cash',
  orderAHotMeal: 'Order a hot meal',
  keepALowProfile: 'Keep a low profile',
  submitToInspection: 'Submit to inspection',
  cooperate: 'Cooperate',
};
function choiceText(label: ChoiceId, effect: Effect) {
  return t(labels[label], { city: effect.report ? t(getCity(effect.report.city).name) : '' });
}
function describe(effect: Effect) {
  const parts: string[] = [];
  if (effect.cash) parts.push((effect.cash > 0 ? '+' : '−') + money(Math.abs(effect.cash)));
  if (effect.cargo)
    parts.push(
      t('+{qty}g {name}', { qty: effect.cargo.qty, name: productInSentence(effect.cargo.id) }),
    );
  if (effect.health)
    parts.push(t('{change} health', { change: (effect.health > 0 ? '+' : '') + effect.health }));
  if (effect.heat)
    parts.push(t('{change} heat', { change: (effect.heat > 0 ? '+' : '') + effect.heat }));
  return parts.join(' · ') || t('No change');
}

export function presentChoices(state: GameState) {
  const preview = (effect: Effect) =>
    [
      describe(effect),
      effect.report ? t('{count} products in report', { count: effect.report.tips.length }) : '',
      collapseWarning(state.health, -(effect.health ?? 0)),
    ]
      .filter(Boolean)
      .join(' · ');
  return encounterChoices(state).map(({ label, effect, alternate, alternateChance, blocked }) => ({
    label: choiceText(label, effect),
    blocked: blocked ? failureText(blocked) : '',
    hint: alternate
      ? t('{firstChance} {first} · {secondChance} {second}', {
          firstChance: probability(100 - alternateChance),
          first: preview(effect),
          secondChance: probability(alternateChance),
          second: preview(alternate),
        })
      : preview(effect),
  }));
}
export function outcomeMessage({ label, effect }: EncounterOutcome) {
  const parts = [choiceText(label, effect), describe(effect)];
  if (effect.report) parts.push(rumorMessage(effect.report));
  return parts.join(' · ');
}

export function rumorMessage(report: NonNullable<Effect['report']>) {
  return t('{city} compared with {local}: {tips}', {
    city: t(getCity(report.city).name),
    local: t(getCity(report.local).name),
    tips: report.tips
      .map(({ id, direction }) =>
        t('{product} {direction}', { product: t(getDrug(id).name), direction: t(direction) }),
      )
      .join(', '),
  });
}
