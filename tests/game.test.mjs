import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPinia, disposePinia, setActivePinia } from 'pinia';
import { useGameStore } from 'stores/game';
import { CONFIG } from 'data/config';
import { normal } from 'data/difficulties';
import { tradeQuote, applyTradeImpact } from 'domain/pricing';
import { SAVE_VERSION } from 'src/services/campaignSave';
import { saved } from './helpers/browser.mjs';

async function newCampaign() {
  const game = useGameStore();
  assert.equal(await game.openCampaign(normal), true);
  return game;
}

test('a new game starts with the configured balances, market and history', async () => {
  const game = await newCampaign();
  assert.equal(game.cash, CONFIG.START_CASH);
  assert.equal(game.debt, CONFIG.START_DEBT);
  assert.equal(game.cityId, CONFIG.START_CITY);
  assert.equal(game.day, 1);
  assert.equal(game.cargoUsed, 0);
  assert.equal(game.market.cityId, game.cityId);
});

test('buy and sell update cash, FIFO cargo, pressure, log and persisted state together', async () => {
  const game = await newCampaign();
  const purchasePrice = game.market.prices.weed;
  assert.deepEqual(game.buy('weed', 20), { ok: true });
  assert.equal(game.cash, CONFIG.START_CASH - purchasePrice * 20);
  assert.equal(game.heldQty('weed'), 20);
  assert.deepEqual(game.supply, applyTradeImpact({}, game.cityId, 'weed', 20, 'buy'));
  const salePrice = tradeQuote(game, 'weed', 'sell', 5).price;
  assert.deepEqual(game.sell('weed', 5), { ok: true });
  assert.equal(game.cash, CONFIG.START_CASH - purchasePrice * 20 + salePrice * 5);
  assert.equal(game.heldQty('weed'), 15);
  const persisted = JSON.parse(saved.get('dust-wars:save'));
  assert.equal(persisted.version, SAVE_VERSION);
  for (const [key, value] of Object.entries(persisted.state))
    assert.deepEqual(value, JSON.parse(JSON.stringify(game[key])));
});

test('rejected trades leave game state and storage untouched', async () => {
  const game = await newCampaign();
  const initial = JSON.stringify(game.$state);
  const initialSave = saved.get('dust-wars:save');
  assert.equal(game.buy('weed', 0).ok, false);
  assert.equal(game.buy('weed', game.capacity + 1).ok, false);
  assert.equal(game.buy('heroin', 100000).ok, false);
  assert.equal(game.sell('weed', 1).ok, false);
  assert.equal(JSON.stringify(game.$state), initial);
  assert.equal(saved.get('dust-wars:save'), initialSave);
});

test('selling the entire holding deletes its cargo entry', async () => {
  const game = await newCampaign();
  game.buy('weed', 20);
  game.sell('weed', 20);
  assert.deepEqual(game.cargoLots, {});
  assert.equal(game.cargoUsed, 0);
});

test('day advancement refreshes district markets and bounds local history', async () => {
  const game = await newCampaign();
  for (let i = 0; i < 12; i++) {
    if (game.weekly?.dueNow) game.resolveCollection('pay');
    game.advanceDay();
  }
  assert.equal(game.day, 13);
  assert.ok(game.districts[game.cityId].cycle > 0);
  for (const points of Object.values(game.marketHistory[game.cityId]))
    assert.ok(points.length <= CONFIG.PRICE_HISTORY_LIMIT);
});

test('current saves restore and recalculated markets match the live run', async () => {
  const game = await newCampaign();
  game.buy('weed', 10);
  game.advanceDay();
  const snapshot = JSON.parse(saved.get('dust-wars:save')).state;
  game.leave();
  if (navigator.locks) await navigator.locks.request('dust-wars:save', () => {});
  const restoredPinia = createPinia();
  setActivePinia(restoredPinia);
  const restored = useGameStore();
  assert.equal(restored.status, 'ready');
  assert.equal(await restored.openCampaign(), true, `save problem: ${restored.problem}`);
  for (const [key, value] of Object.entries(snapshot))
    assert.deepEqual(JSON.parse(JSON.stringify(restored[key])), value);
  restored.leave();
  disposePinia(restoredPinia);
});

test('reset replaces the entire run and persists a fresh save', async () => {
  const game = await newCampaign();
  game.buy('weed', 10);
  game.advanceDay();
  game.reset();
  assert.equal(game.day, 1);
  assert.equal(game.cash, CONFIG.START_CASH);
  assert.deepEqual(game.cargoLots, {});
  assert.equal(game.log.length, 2);
  assert.equal(JSON.parse(saved.get('dust-wars:save')).state.day, 1);
});
