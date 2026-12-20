import * as engine from 'domain/engine';
import { groupCargo } from 'domain/cargo';
import { weeklyPayment } from 'domain/collections';
import { tradeQuote } from 'domain/pricing';
import { createGame } from 'domain/game';
import { planTravel } from 'domain/travel';
import { encounterChoices } from 'domain/encounters';
import { CITIES } from 'data/cities';
import { DRUGS } from 'data/drugs';
import { makeRng } from 'utils/rng';
import { bankTransferLimit, transferBank } from 'domain/bank';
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
function encounter(game, mode, rng) {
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
    mode === 'longMixed'
      ? options[Math.floor(options.length * rng())]
      : options.includes(priority[id])
        ? priority[id]
        : options.at(-1);
  const outcome = engine.chooseEncounter(game, i);
  if (!outcome) throw Error(id);
}

// This strategy can use only prices the player previously observed.
function memoryPlan(game, mode, known, rng) {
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
    const options = ids
      .map((id) => {
        const seen = game.marketHistory[to][id].at(-1).price;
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

export function play(seed, mode, rules, policy = 'review', banking = false) {
  const game = createGame(seed, rules);
  let visits = 0;
  const rng = makeRng(seed + 99);
  const long = mode.startsWith('long');
  const act = (result) => {
    if (!result.ok) throw Error(result.reason);
  };
  const pay = (n) => act(engine.payDebt(game, n));
  const withdrawFor = (cashNeeded) => {
    if (!banking) return;
    const amount = Math.min(
      Math.max(0, cashNeeded - game.cash),
      bankTransferLimit(game, 'withdraw'),
    );
    if (amount) transferBank(game, 'withdraw', amount);
  };
  const totalCash = () => game.cash + (banking ? game.bank.balance : 0);
  const buy = (id, quantity) => {
    if (quantity > 0) act(engine.trade(game, 'buy', id, quantity));
  };
  const sell = (reviewingCollection = false) => {
    for (const { id, total } of groupCargo(game.cargoLots))
      act(engine.trade(game, 'sell', id, total, reviewingCollection));
  };
  if (mode.endsWith('broke')) pay(3000);
  if (mode.startsWith('thin')) pay(2900);
  for (let turn = 0; game.phase === 'survival'; turn++) {
    if (turn > game.rules.deadline) throw Error('Campaign failed to progress at day ' + game.day);
    encounter(game, mode, rng);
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
    }
    sell();
    if (totalCash() >= game.debt && (!long || day === game.rules.deadline)) {
      withdrawFor(game.debt);
      pay(game.debt);
      break;
    }
    if (day === game.rules.deadline) {
      engine.advanceDay(game);
      break;
    }
    if (mode.startsWith('partial') && game.cash > 3000) pay(game.cash - 3000);
    if (banking && game.unlockedFeatures.bank) {
      withdrawFor(3000);
      const amount = Math.min(Math.max(0, game.cash - 3000), bankTransferLimit(game, 'deposit'));
      if (amount) transferBank(game, 'deposit', amount);
    }
    if (engine.canWorkStreetJob(game)) {
      engine.workStreetJob(game);
      continue;
    }
    if (mode.endsWith('wait') && day <= 30) {
      engine.advanceDay(game);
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
        engine.advanceDay(game);
        return;
      }
      act(engine.travel(game, to));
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
      : tour.find((id) => !game.visitedCities.includes(id));
    if (explore) {
      go(explore);
      continue;
    }
    const best = memoryPlan(game, mode, known, rng);
    if (!best) {
      engine.advanceDay(game);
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
  return result;
}

export const modes =
  'memory partial basket partialBasket Medium partialMedium cautious partialCautious Limited partialLimited mistakes partialmistakes broke partialbroke thin pair thinPair fixed cheap shuffle tiny wait partialwait longMemory longMixed'.split(
    ' ',
  );
