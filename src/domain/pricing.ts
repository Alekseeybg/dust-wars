import type {
  DistrictMarket,
  CityId,
  DrugId,
  MarketPrices,
  PriceTrend,
  SupplyState,
  SupplyPressure,
  TradeDirection,
} from 'types';
import { DRUGS } from 'data/drugs';
import { CONFIG } from 'data/config';
import { MARKET_STORIES } from 'data/marketStories';
import { clamp } from 'utils/math';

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
  const delta = qty * CONFIG.SUPPLY_IMPACT_PER_GRAM;
  const next = direction === 'buy' ? current - delta : current + delta;

  citySupply[drugId] = clamp(next, CONFIG.SUPPLY_MIN, CONFIG.SUPPLY_MAX);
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

// Compare the latest two market conditions at the same supply level.
// Player trades affect the pressure gauge independently of trend arrows.
export function calculateMarket(
  cityId: CityId,
  market: DistrictMarket,
  supply: SupplyState,
): MarketPrices {
  const prices = {} as Record<DrugId, number>;
  const trends = {} as Record<DrugId, PriceTrend>;
  const factors = effectiveFactors(market);
  for (const { id } of DRUGS) {
    const level = supplyAt(supply, cityId, id);
    const price = Math.max(1, Math.round(factors[id] / level));
    const previous = market.previous ? Math.max(1, Math.round(market.previous[id] / level)) : price;
    prices[id] = price;
    trends[id] = price > previous ? 'up' : price < previous ? 'down' : 'flat';
  }
  return { cityId, epoch: market.changedDay, prices, trends };
}
