import type {
  DistrictMarket,
  CityId,
  DrugId,
  MarketPrices,
  PriceTrend,
  SupplyState,
  SupplyPressure,
  TradeDirection,
  GameState,
} from 'types';
import { DRUGS, productBalance } from 'data/drugs';
import { CONFIG } from 'data/config';
import { MARKET_STORIES } from 'data/marketStories';
import { clamp } from 'utils/math';
import { sellingSpread, skillLevel } from './skills';

// -----------------------------------------------------------------------------
// Supply
// -----------------------------------------------------------------------------

/**
 * Supply for a specific (city, drug). Missing entries mean neutral (1.0),
 * so callers never have to distinguish "unset" from "explicitly 1.0".
 */
export function supplyAt(supply: SupplyState, cityId: CityId, drugId: DrugId): number {
  return supply[cityId]?.[drugId] ?? 1.0;
}

// Avoid different rounding at gram boundaries for bulk and split orders.
function boundedSupply(level: number) {
  return clamp(Number(level.toFixed(8)), CONFIG.SUPPLY_MIN, CONFIG.SUPPLY_MAX);
}

/**
 * Apply the market pressure of a trade. Buying removes stock (price up),
 * selling adds stock (price down). Result is clamped to CONFIG.SUPPLY_MIN/MAX.
 *
 * Returns a new SupplyState — the input is never mutated.
 */
export function applyTradeImpact(
  supply: SupplyState,
  cityId: CityId,
  drugId: DrugId,
  qty: number,
  direction: TradeDirection,
): SupplyState {
  const citySupply = { ...(supply[cityId] ?? {}) };
  const current = citySupply[drugId] ?? 1.0;
  const delta = qty * CONFIG.SUPPLY_IMPACT_PER_GRAM * productBalance(drugId).pressure;
  const next = direction === 'buy' ? current - delta : current + delta;

  citySupply[drugId] = boundedSupply(next);
  return { ...supply, [cityId]: citySupply };
}

/**
 * Normalized distance from neutral supply, for the UI to render the
 * pressure pip row. Amount is 0..1; kind is 'scarce' (player has been
 * buying here, price up), 'glutted' (player has been selling, price
 * down), or 'neutral'.
 */
export function supplyPressure(supply: number): SupplyPressure {
  if (supply > 1.0) {
    const amount = (supply - 1.0) / (CONFIG.SUPPLY_MAX - 1.0);
    return { amount: Math.min(1, amount), kind: 'glutted' };
  }
  if (supply < 1.0) {
    const amount = (1.0 - supply) / (1.0 - CONFIG.SUPPLY_MIN);
    return { amount: Math.min(1, amount), kind: 'scarce' };
  }
  return { amount: 0, kind: 'neutral' };
}

/** Fresh supply state — everything neutral. */
export function emptySupply(): SupplyState {
  return {};
}

// -----------------------------------------------------------------------------

export function effectiveFactors(market: DistrictMarket) {
  const { event, factors } = market;
  if (!event) return factors;
  const adjusted = { ...factors };
  const impact = (MARKET_STORIES[event.id].impact * event.remaining) / event.duration;
  for (const id of event.products) adjusted[id] *= 1 + impact;
  return adjusted;
}

// Apply the lighter rate to the first band of net pressure, once across all orders.
function priceLevel(level: number, id: DrugId) {
  const offset = level - 1;
  const light = Math.min(
    Math.abs(offset),
    CONFIG.LIGHT_VOLUME * CONFIG.SUPPLY_IMPACT_PER_GRAM * productBalance(id).pressure,
  );
  return (
    level -
    Math.sign(offset) * light * (1 - CONFIG.LIGHT_IMPACT_PER_GRAM / CONFIG.SUPPLY_IMPACT_PER_GRAM)
  );
}

function spotPrice(factor: number, level: number, id: DrugId) {
  return Math.max(1, Math.round(factor / priceLevel(level, id)));
}

/** Price change between market conditions, holding player supply pressure constant. */
export function marketPriceChange(state: GameState, id: DrugId) {
  const market = state.districts[state.cityId];
  if (!market.previous) return 0;
  const level = supplyAt(state.supply, state.cityId, id);
  const previous = spotPrice(market.previous[id], level, id);
  const current = spotPrice(effectiveFactors(market)[id], level, id);
  return (current - previous) / previous;
}

// Compare the latest two market conditions at the same supply level.
// Player trades affect the pressure gauge independently of trend arrows.
export function calculateMarket(
  cityId: CityId,
  market: DistrictMarket,
  supply: SupplyState,
  opening: GameState['openingPrices'] = null,
): MarketPrices {
  const prices = {} as Record<DrugId, number>;
  const trends = {} as Record<DrugId, PriceTrend>;
  const factors = effectiveFactors(market);
  for (const { id } of DRUGS) {
    const level = supplyAt(supply, cityId, id);
    const price = spotPrice(factors[id], level, id);
    const previous = market.previous ? spotPrice(market.previous[id], level, id) : price;
    prices[id] = Math.max(price, opening?.[id] ?? price);
    trends[id] = price > previous ? 'up' : price < previous ? 'down' : 'flat';
  }
  return { cityId, epoch: market.changedDay, prices, trends };
}

// A player cannot raise their own resale price or lower their own buyback price.
export function tradeQuote(
  state: GameState,
  id: DrugId,
  direction: TradeDirection,
  quantity: number,
) {
  const ask = state.market?.prices[id] ?? 0;
  if (direction === 'buy') return { price: ask, total: ask * quantity };
  const factor = effectiveFactors(state.districts[state.cityId])[id];
  const spot = spotPrice(factor, supplyAt(state.supply, state.cityId, id), id);
  const reference = Math.min(spot, state.openingPrices?.[id] ?? spot);
  const spread = Math.max(
    1,
    Math.round(reference * sellingSpread(skillLevel(state.skills.trading.experience).level)),
  );
  const price = Math.max(1, reference - spread);
  return { price, total: price * quantity };
}
