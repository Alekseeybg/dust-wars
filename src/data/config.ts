import type { CityId } from 'types';

/**
 * All game balance constants in one place. When tuning, edit here —
 * nothing else in the codebase should hard-code these values.
 */
export const CONFIG = {
  START_CASH: 3000,
  START_DEBT: 15000,
  MAX_DAYS: 90,
  DAILY_INTEREST_PERCENT: 1,
  // Approximate distances on the illustrated map, not road mileage.
  MAP_UNITS_PER_MILE: 50,
  BASE_FARE: 5,
  FARE_PER_MILE: 2.75,
  MAX_FARE: 65,

  START_CITY: 'bronx' as CityId,
  START_CAPACITY: 100,
  START_HEALTH_MAX: 50,

  HEAT_MAX: 10,
  HEAT_WARNING_LEVEL: 6,
  PRICE_HISTORY_LIMIT: 4,

  MARKET_MIN_DAYS: 2,
  MARKET_MAX_DAYS: 5,
  MARKET_EVENT_CHANCE: 0.12,
  MARKET_MAX_EVENT_DAYS: 3,
  MARKET_MAX_STEP: 0.1,

  // Each district clears its own trade pressure every third refresh.
  SUPPLY_RESET_CYCLES: 3,
  SUPPLY_MIN: 0.5,
  SUPPLY_MAX: 2.0,
  /** Per-gram supply shift; 200g traded ≈ 10% price impact. */
  SUPPLY_IMPACT_PER_GRAM: 0.0005,
} as const;
