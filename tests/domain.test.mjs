import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addLot, removeLots, heldQty, totalHeld } from 'domain/cargo';
import { CONFIG } from 'data/config';
import { productBalance } from 'data/drugs';
import { createDistricts, advanceMarkets } from 'domain/markets';
import { createGame } from 'domain/game';
import { calculateMarket, applyTradeImpact, supplyAt, supplyPressure } from 'domain/pricing';

test('purchases merge only adjacent lots with matching day and price without mutating inputs', () => {
  const original = { weed: [{ qty: 10, price: 12, day: 1, cityId: 'bronx' }] };
  const merged = addLot(original, 'weed', 5, 12, 1, 'bronx');
  assert.deepEqual(merged.weed, [{ qty: 15, price: 12, day: 1, cityId: 'bronx' }]);
  const nextDay = addLot(merged, 'weed', 3, 12, 2, 'bronx');
  assert.equal(nextDay.weed.length, 2);
  assert.equal(heldQty(nextDay, 'weed'), 18);
  assert.equal(totalHeld(addLot(nextDay, 'coke', 2, 90, 2, 'bronx')), 20);
  assert.deepEqual(original, { weed: [{ qty: 10, price: 12, day: 1, cityId: 'bronx' }] });
});

test('FIFO sales preserve remaining batches and account for the actual purchase cost', () => {
  const original = {
    weed: [
      { qty: 10, price: 12, day: 1 },
      { qty: 5, price: 20, day: 2 },
    ],
  };
  const partial = removeLots(original, 'weed', 12);
  assert.equal(partial.costRemoved, 160);
  assert.deepEqual(partial.lots.weed, [{ qty: 3, price: 20, day: 2 }]);
  assert.deepEqual(removeLots(partial.lots, 'weed', 3), { lots: {}, costRemoved: 60 });
  assert.equal(original.weed[0].qty, 10);
});

test('seeded district prices are deterministic and refresh on their own schedules', () => {
  const first = createDistricts(12345, 1);
  assert.deepEqual(first, createDistricts(12345, 1));
  const game = createGame(12345);
  const city = 'brooklyn';
  const before = calculateMarket(city, first[city], {});
  assert.ok(Object.values(before.prices).every((price) => price > 0));
  assert.ok(Object.values(before.trends).every((trend) => trend === 'flat'));
  const refresh = game.districts[city].nextRefresh;
  game.day = refresh;
  advanceMarkets(game);
  assert.equal(game.districts[city].cycle, 1);
  assert.ok(game.districts[city].nextRefresh > refresh);
  const next = calculateMarket(city, game.districts[city], {});
  assert.ok(Object.values(next.prices).every((price) => price > 0));
});

test('trade pressure is immutable, city-specific and clamped at supply bounds', () => {
  const original = {};
  const bought = applyTradeImpact(original, 'brooklyn', 'weed', 100, 'buy');
  assert.equal(
    supplyAt(bought, 'brooklyn', 'weed'),
    Number((1 - 100 * CONFIG.SUPPLY_IMPACT_PER_GRAM * productBalance('weed').pressure).toFixed(8)),
  );
  assert.equal(supplyAt(bought, 'queens', 'weed'), 1);
  assert.equal(
    supplyAt(applyTradeImpact(bought, 'brooklyn', 'weed', 10000, 'buy'), 'brooklyn', 'weed'),
    CONFIG.SUPPLY_MIN,
  );
  assert.equal(
    supplyAt(applyTradeImpact(bought, 'brooklyn', 'weed', 10000, 'sell'), 'brooklyn', 'weed'),
    CONFIG.SUPPLY_MAX,
  );
  assert.deepEqual(supplyPressure(1), { amount: 0, kind: 'neutral' });
  assert.deepEqual(supplyPressure(CONFIG.SUPPLY_MIN), { amount: 1, kind: 'scarce' });
  assert.deepEqual(supplyPressure(CONFIG.SUPPLY_MAX), { amount: 1, kind: 'glutted' });
  assert.deepEqual(original, {});
});
