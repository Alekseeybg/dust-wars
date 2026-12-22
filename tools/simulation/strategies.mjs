import * as engine from 'domain/engine';
import { groupCargo } from 'domain/cargo';
import { weeklyPayment } from 'domain/collections';
import { tradeQuote } from 'domain/pricing';
import { createGame } from 'domain/game';
import { planTravel } from 'domain/travel';
import { encounterChoices } from 'domain/encounters';
import { CITIES } from 'data/cities';
import { DRUGS, productBalance } from 'data/drugs';
import { CONFIG } from 'data/config';
import { MARKET_STORIES } from 'data/marketStories';
import { makeRng } from 'utils/rng';
import { bankTransferLimit, transferBank } from 'domain/bank';
import { currentHeatExperiment } from './heat-experiment.mjs';
const ids = DRUGS.map((d) => d.id);
const tour = [
  'harlem',
  'manhattan',
  'jersey',
  'staten',
  'brooklyn',
  'coney',
  'queens',
  'longisland',
];
export function encounter(game, mode, rng) {
  if (!game.pendingEncounter) return;
  const id = game.pendingEncounter,
    choices = encounterChoices(game);
  const priority = {
    robbery: 2,
    stranger: 1,
    crate: 0,
    checkpoint: 0,
    merchant: 0,
    rumors: 1,
    clinic: 0,
    shift: 0,
    wallet: 1,
    diner: game.health.current < 49 ? 0 : 1,
  };
  const options = choices.map((c, i) => i).filter((i) => !choices[i].blocked);
  const i =
    mode === 'longMixed' || mode === 'mixedChoices'
      ? options[Math.floor(options.length * rng())]
      : options.includes(priority[id])
        ? priority[id]
        : options.at(-1);
  const outcome = engine.chooseEncounter(game, i);
  if (!outcome) throw Error(id);
}

// This strategy can use only prices the player previously observed.
export function memoryPlan(game, mode, known, rng, products, readNews) {
  const prices = game.market.prices;
  const basket = mode.toLowerCase().endsWith('basket');
  const fare = (id) => planTravel(game, id).fare;
  const limit = mode.endsWith('Medium')
    ? 20
    : mode.toLowerCase().endsWith('cautious')
      ? 10
      : mode === 'tiny'
        ? 2
        : 100;
  const plans = [];
  for (const to of known) {
    const options = products
      .map((id) => {
        const observation = game.marketHistory[to][id].at(-1);
        let seen = observation.price;
        const event = game.districts[to].event;
        if (
          readNews &&
          event &&
          event.remaining > 1 &&
          event.products.includes(id) &&
          observation.day < game.day - (event.duration - event.remaining)
        ) {
          // Public headlines indicate direction and severity, not the current remote quote.
          const direction = Math.sign(MARKET_STORIES[event.id].impact);
          const estimate = event.id === 'shortage' ? 0.6 : 0.25;
          seen *= 1 + (direction * estimate * (event.remaining - 1)) / event.duration;
        }
        const units = Math.min(
          limit,
          Math.floor((game.cash - fare(to)) / prices[id]),
          game.capacity,
        );
        return { id, units, score: units * (seen - prices[id]) };
      })
      .filter((o) => o.units > 0 && o.score > 0)
      .sort((a, b) => b.score - a.score);
    let budget = game.cash - fare(to),
      room = game.capacity,
      score = -fare(to),
      order = [];
    for (const o of options.slice(0, basket ? 3 : 1)) {
      const n = Math.min(
        o.units,
        basket ? Math.ceil(game.capacity / 3) : 100,
        room,
        Math.floor(budget / prices[o.id]),
      );
      if (!n) continue;
      score += (o.score * n) / o.units;
      room -= n;
      budget -= tradeQuote(game, o.id, 'buy', n).total;
      order.push([o.id, n]);
    }
    plans.push({ to, score, order });
  }
  const ranked = plans.sort((a, b) => b.score - a.score);
  if (!mode.endsWith('Limited')) return ranked[0];
  const candidates = ranked.slice(0, 3).filter((plan) => plan.score > 0);
  // Keep the draw even on a fallback so later decisions use the same seed sequence.
  return candidates[Math.floor(rng() * candidates.length)] ?? ranked[0];
}

/** Choose between selective, medium and mixed loads using remembered prices only. */
export function adaptivePlan(game, known, rng, products, readNews) {
  return ['memory', 'Medium', 'basket']
    .map((mode) => memoryPlan(game, mode, known, rng, products, readNews))
    .filter(Boolean)
    .map((plan) => ({
      ...plan,
      score: plan.order.reduce((sum, [id, quantity]) => {
        const seen = game.marketHistory[plan.to][id].at(-1).price;
        const pressure = productBalance(id).pressure;
        const impact =
          CONFIG.SELL_ORDER_IMPACT *
          pressure *
          (Math.min(quantity, CONFIG.LIGHT_VOLUME) * CONFIG.LIGHT_IMPACT_PER_GRAM +
            Math.max(0, quantity - CONFIG.LIGHT_VOLUME) * CONFIG.SUPPLY_IMPACT_PER_GRAM);
        const ask = Math.max(1, Math.round(seen / (1 + impact)));
        const sale = Math.max(1, ask - Math.max(1, Math.round(ask * CONFIG.SELL_SPREAD)));
        return sum + quantity * sale - tradeQuote(game, id, 'buy', quantity).total;
      }, -planTravel(game, plan.to).fare),
    }))
    .sort((a, b) => b.score - a.score)[0];
}

export function play(seed, mode, rules, policy = 'review', banking = false, experiment, scenario) {
  const game = createGame(seed, rules);
  const heat = experiment ?? currentHeatExperiment();
  const products = scenario?.products ?? ids;
  const exploration = scenario?.tour ?? tour;
  let visits = 0;
  const rng = makeRng(seed + 99);
  const long = mode.startsWith('long');
  const act = (result) => {
    if (!result.ok) throw Error(result.reason);
  };
  const pay = (n) => act(engine.payDebt(game, n));
  const advanceDay = () => heat.advanceDay(game);
  const transfer = (direction, amount) => {
    transferBank(game, direction, amount);
  };
  const trade = (direction, id, quantity, reviewing = false) => {
    act(engine.trade(game, direction, id, quantity, reviewing, heat.rules));
    heat.afterTrade(game);
  };
  const withdrawFor = (cashNeeded) => {
    if (!banking) return;
    const amount = Math.min(
      Math.max(0, cashNeeded - game.cash),
      bankTransferLimit(game, 'withdraw'),
    );
    if (amount) transfer('withdraw', amount);
  };
  const totalCash = () => game.cash + (banking ? game.bank.balance : 0);
  const buy = (id, quantity) => {
    if (quantity > 0) trade('buy', id, quantity);
  };
  const sell = (reviewingCollection = false) => {
    for (const { id, total } of groupCargo(game.cargoLots))
      trade('sell', id, total, reviewingCollection);
  };
  if (mode.endsWith('broke')) pay(3000);
  if (mode.startsWith('thin')) pay(2900);
  for (let turn = 0; game.phase === 'survival'; turn++) {
    if (turn > game.rules.deadline) throw Error('Campaign failed to progress at day ' + game.day);
    if (heat.serveCustodyDay(game)) continue;
    encounter(game, scenario?.encounterMode ?? mode, rng);
    heat.afterEncounter(game);
    engine.acknowledgeEmergencyTreatment(game);
    if (game.phase !== 'survival') break;
    const day = game.day;

    const invoice = weeklyPayment(game);
    if (invoice?.dueNow) {
      visits++;
      if (policy !== 'immediate' && policy !== 'ignore') {
        sell(true);
      }
      if (policy !== 'ignore') withdrawFor(invoice.remaining);
      const choice =
        policy === 'ignore'
          ? 'miss'
          : game.cash >= invoice.remaining
            ? 'pay'
            : invoice.canExtend
              ? 'extend'
              : 'miss';
      if (!engine.resolveCollection(game, choice)) throw Error('Invalid collection choice');
      if (game.phase !== 'survival') break;
      engine.acknowledgeEmergencyTreatment(game);
    }
    sell();
    const payoffReserve = day === game.rules.deadline ? 0 : (scenario?.payoffReserve ?? 0);
    if (totalCash() >= game.debt + payoffReserve && (!long || day === game.rules.deadline)) {
      withdrawFor(game.debt);
      pay(game.debt);
      break;
    }
    if (day === game.rules.deadline) {
      advanceDay();
      break;
    }
    if (scenario?.prepareDay?.(game)) continue;
    if (mode.startsWith('partial') && game.cash > 3000) pay(game.cash - 3000);
    if (banking && game.unlockedFeatures.bank) {
      withdrawFor(3000);
      const amount = Math.min(Math.max(0, game.cash - 3000), bankTransferLimit(game, 'deposit'));
      if (amount) transfer('deposit', amount);
    }
    if (engine.canWorkStreetJob(game)) {
      heat.workStreetJob(game);
      continue;
    }
    if (heat.lieLow(game)) continue;
    if (mode.endsWith('wait') && day <= 30) {
      advanceDay();
      continue;
    }
    const current = game.cityId,
      prices = game.market.prices;
    const accessible = CITIES.map((c) => c.id).filter((id) => planTravel(game, id).ok);
    const known = accessible.filter((id) => game.visitedCities.includes(id));
    const pick = (a) => a[Math.floor(rng() * a.length)];
    const fare = (id) => planTravel(game, id).fare;
    const qty = (id, to, limit = 100) =>
      Math.min(limit, game.capacity, Math.floor((game.cash - fare(to)) / prices[id]));
    const go = (to) => {
      if (!accessible.includes(to)) {
        advanceDay();
        return;
      }
      act(heat.travel(game, to));
    };
    if (mode === 'shuffle') {
      const to = pick(accessible),
        id = pick(ids);
      if (to) buy(id, qty(id, to, 10));
      go(to);
      continue;
    }
    if (mode === 'fixed' || mode === 'cheap') {
      const to = current === 'bronx' ? 'harlem' : 'bronx';
      const id = current === 'bronx' ? (mode === 'cheap' ? 'hash' : 'coke') : 'weed';
      if (accessible.includes(to)) buy(id, qty(id, to));
      go(to);
      continue;
    }
    if (mode.endsWith('mistakes') && day <= 3) {
      const to = current === 'bronx' ? 'harlem' : 'bronx';
      const id = current === 'bronx' ? 'weed' : 'coke';
      if (accessible.includes(to)) buy(id, qty(id, to));
      go(to);
      continue;
    }
    const explore = ['thinPair', 'pair'].includes(mode)
      ? known.length
        ? undefined
        : 'harlem'
      : exploration.find((id) => !game.visitedCities.includes(id));
    if (explore) {
      go(explore);
      continue;
    }
    const preferred = scenario?.targetDestination?.(game, known);
    const destinations = preferred ? [preferred] : known;
    const best = mode.toLowerCase().endsWith('adaptive')
      ? adaptivePlan(game, destinations, rng, products, scenario?.readNews)
      : memoryPlan(game, mode, destinations, rng, products, scenario?.readNews);
    if (!best) {
      advanceDay();
      continue;
    }
    for (const [id, n] of best.order) buy(id, n);
    go(best.to);
  }
  const result = {
    seed,
    mode,
    win: Number(game.phase === 'building'),
    day: game.day,
    misses: game.collections.misses,
    visits,
    cash: game.cash,
    debt: game.debt,
  };
  if (banking) {
    result.unlockDay = game.events.find((event) => event.type === 'bankUnlocked')?.day ?? 0;
    result.bank = game.bank.balance;
    result.interest = game.events
      .filter((event) => event.type === 'bankInterest')
      .reduce((sum, event) => sum + event.amount, 0);
  }
  if (experiment) Object.assign(result, experiment.summary(game));
  if (scenario) {
    const bought = game.events.filter(
      (event) => event.type === 'trade' && event.direction === 'buy',
    );
    result.purchaseGrams = bought.reduce((sum, event) => sum + event.qty, 0);
    result.premiumGrams = bought
      .filter((event) => ['heroin', 'fentanyl'].includes(event.drugId))
      .reduce((sum, event) => sum + event.qty, 0);
  }
  if (scenario?.captureState) result.state = game;
  return result;
}

export const modes =
  'memory partial basket partialBasket Medium partialMedium cautious partialCautious Limited partialLimited mistakes partialmistakes broke partialbroke thin pair thinPair fixed cheap shuffle tiny wait partialwait longMemory longMixed'.split(
    ' ',
  );
