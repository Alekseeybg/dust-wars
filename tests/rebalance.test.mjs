import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONFIG } from 'data/config';
import { difficulties, normal, rulesForDifficulty } from 'data/difficulties';
import { GOALS } from 'data/goals';
import { createGame } from 'domain/game';
import * as engine from 'domain/engine';
import { weeklyPayment } from 'domain/collections';
import { tradeQuote, applyTradeImpact } from 'domain/pricing';
import { policeRisk } from 'domain/heat';
import { encounterChoices } from 'domain/encounters';
import { updateGoals } from 'domain/goals';
import { restoreCampaign, SAVE_VERSION } from 'src/services/campaignSave';

test('a broke debt-free player can rest, work and resume trading past the former deadline', () => {
  const game = createGame(12345, rulesForDifficulty(normal));
  game.phase = 'building';
  game.debt = 0;
  game.cash = 0;
  game.day = game.rules.deadline + 1;
  game.health.current = 8;
  assert.equal(engine.canWorkStreetJob(game), false);
  assert.equal(engine.recover(game, 'lieLow'), true);
  assert.equal(engine.canWorkStreetJob(game), true);
  assert.equal(engine.workStreetJob(game), true);
  assert.equal(game.cash, CONFIG.JOB_PAY);
  assert.equal(game.debt, 0);
  assert.equal(game.phase, 'building');
  assert.equal(engine.trade(game, 'buy', 'weed', 1).ok, true);
  assert.equal(engine.canWorkStreetJob(game), false);
  assert.ok(engine.travel(game, 'harlem').ok);
});

test('recovery remains constrained by liquidity, cargo, health and campaign phase', () => {
  const game = createGame(12345);
  game.cash = 0;
  game.bank.balance = CONFIG.JOB_CASH_LIMIT;
  assert.equal(engine.canWorkStreetJob(game), false);
  game.bank.balance = 0;
  assert.equal(engine.canWorkStreetJob(game), true);
  game.day = game.rules.deadline;
  assert.equal(engine.canWorkStreetJob(game), false);
  game.phase = 'lost';
  game.debt = 0;
  assert.equal(engine.canWorkStreetJob(game), false);
});

test('new preset collections differ and existing saves retain their old loan terms', () => {
  const casual = createGame(12345, rulesForDifficulty(difficulties[0]));
  const current = createGame(12345, rulesForDifficulty(normal));
  casual.day = current.day = 7;
  assert.equal(weeklyPayment(casual).target, 100);
  assert.equal(weeklyPayment(current).target, 150);
  assert.equal(weeklyPayment(current).next.amount, 225);

  const old = createGame(12345, { ...rulesForDifficulty(normal), firstPayment: 100, increase: 50 });
  const restored = restoreCampaign({
    version: SAVE_VERSION,
    previousLog: [],
    state: structuredClone(old),
  });
  assert.ok(restored);
  assert.equal(restored.state.rules.firstPayment, 100);
  assert.equal(restored.state.rules.increase, 50);
});

test('bulk sales honor a single quoted price and cannot profit from a same-day round trip', () => {
  const game = createGame(12345);
  game.cash = 10000;
  const cashBefore = game.cash;
  assert.equal(engine.trade(game, 'buy', 'fentanyl', 40).ok, true);
  const unit = tradeQuote(game, 'fentanyl', 'sell', 1);
  const full = tradeQuote(game, 'fentanyl', 'sell', 40);
  assert.equal(full.total, 40 * full.price);
  assert.ok(full.price <= unit.price);
  assert.equal(engine.trade(game, 'sell', 'fentanyl', 40).ok, true);
  assert.ok(game.cash < cashBefore);
  // The committed supply impact is identical regardless of how an order is split.
  const single = applyTradeImpact({}, 'bronx', 'fentanyl', 40, 'sell');
  const split = applyTradeImpact(
    applyTradeImpact({}, 'bronx', 'fentanyl', 20, 'sell'),
    'bronx',
    'fentanyl',
    20,
    'sell',
  );
  assert.deepEqual(single, split);
});

test('police and encounter previews reflect the new risk values', () => {
  assert.equal(policeRisk(4).chance, 3);
  assert.equal(policeRisk(6).chance, 7);
  assert.equal(policeRisk(8).chance, 12);
  assert.equal(policeRisk(10).chance, 40);
  const game = createGame(12345);
  game.pendingEncounter = 'robbery';
  const choices = encounterChoices(game);
  assert.equal(choices.find((choice) => choice.label === 'callForHelp').effect.heat, 2);
  assert.equal(
    choices.find((choice) => choice.label === 'pushThroughTheCrowd').effect.health,
    -CONFIG.HEALTH_ROBBERY_DAMAGE,
  );
});

test('reduced financial goals grant milestones from earned peaks on existing saves', () => {
  const game = createGame(12345);
  game.goals.peakBankBalance = CONFIG.GOAL_BANK_BALANCE;
  game.goals.peakWealth = CONFIG.GOAL_LIQUID_WEALTH;
  const restored = restoreCampaign({
    version: SAVE_VERSION,
    previousLog: [],
    state: structuredClone(game),
  });
  assert.ok(restored);
  for (const id of ['rainyDayFund', 'financialFreedom'])
    assert.ok(restored.state.goals.completed.includes(id));
  assert.equal(GOALS.find((goal) => goal.id === 'rainyDayFund').target, CONFIG.GOAL_BANK_BALANCE);
  assert.equal(
    GOALS.find((goal) => goal.id === 'financialFreedom').target,
    CONFIG.GOAL_LIQUID_WEALTH,
  );
  const completed = [...restored.state.goals.completed];
  updateGoals(restored.state);
  assert.deepEqual(restored.state.goals.completed, completed);
});
