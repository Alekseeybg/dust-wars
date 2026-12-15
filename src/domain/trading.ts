import type { GameState, DrugId, TradeDirection, TradeResult } from 'types';

import { addLot, removeLots, heldQty, totalHeld } from './cargo';
import { applyTradeImpact, tradeQuote } from './pricing';

type TradePlan =
  | {
      ok: true;
      update: Pick<GameState, 'cash' | 'cargoLots' | 'supply'>;
      profit: number;
      total: number;
    }
  | Extract<TradeResult, { ok: false }>;

/** Validate and calculate a trade without changing state or performing IO. */
export function prepareTrade(
  state: GameState,
  direction: TradeDirection,
  drugId: DrugId,
  qty: number,
): TradePlan {
  if (!Number.isSafeInteger(qty) || qty <= 0) return { ok: false, reason: 'invalidQty' };
  if (!state.market) return { ok: false, reason: 'market' };

  if (qty > state.capacity) return { ok: false, reason: 'capacity' };
  const { total, price } = tradeQuote(state, drugId, direction, qty);
  let cargoLots: GameState['cargoLots'];
  let profit = 0;

  if (direction === 'buy') {
    if (total > state.cash) {
      return { ok: false, reason: 'purchaseCash', amount: total };
    }
    const free = state.capacity - totalHeld(state.cargoLots);
    if (qty > free) return { ok: false, reason: 'space', amount: free };
    cargoLots = addLot(state.cargoLots, drugId, qty, price, state.day, state.cityId);
  } else {
    const held = heldQty(state.cargoLots, drugId);
    if (qty > held) return { ok: false, reason: 'held', amount: held };
    const result = removeLots(state.cargoLots, drugId, qty);
    cargoLots = result.lots;
    profit = total - result.costRemoved;
  }

  return {
    ok: true,
    update: {
      cash: direction === 'buy' ? state.cash - total : state.cash + total,
      cargoLots,
      supply: applyTradeImpact(state.supply, state.cityId, drugId, qty, direction),
    },
    profit,
    total,
  };
}
