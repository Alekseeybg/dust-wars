import type { CityId } from 'types';

/**
 * All game balance constants in one place. When tuning, edit here —
 * nothing else in the codebase should hard-code these values.
 */
export const CONFIG = {
  START_CASH: 3000,
  START_DEBT: 15000,
  MAX_DAYS: 90,
  COLLECTION_INTERVAL: 7,
  FIRST_PAYMENT: 100,
  PAYMENT_INCREASE: 50,
  MISSED_PAYMENT_LIMIT: 5,
  DAILY_INTEREST_PERCENT: 1,
  // Approximate distances on the illustrated map, not road mileage.
  MAP_UNITS_PER_MILE: 50,
  BASE_FARE: 5,
  FARE_PER_MILE: 4,
  MAX_FARE: 100,

  START_CITY: 'bronx' as CityId,
  START_CAPACITY: 40,
  START_HEALTH_MAX: 50,

  HEAT_MAX: 10,
  HEAT_WARNING_LEVEL: 6,
  PRICE_HISTORY_LIMIT: 4,

  MARKET_MIN_DAYS: 2,
  MARKET_MAX_DAYS: 5,
  MARKET_EVENT_CHANCE: 0.18,
  OUTER_MARKET_EVENT_CHANCE: 0.27,
  MARKET_MAX_EVENT_DAYS: 3,
  MARKET_MAX_STEP: 0.1,

  DEMAND_WEIGHT: 0.65,
  VOLATILITY_SCALE: 0.6,
  SELL_SPREAD: 0.05,
  SUPPLY_MIN: 0.55,
  SUPPLY_MAX: 1.65,
  LIGHT_VOLUME: 20,
  LIGHT_IMPACT_PER_GRAM: 0.0005,
  SUPPLY_IMPACT_PER_GRAM: 0.0018,
  SUPPLY_RECOVERY: 0.16,
  JOB_CASH_LIMIT: 200,
  JOB_PAY: 100,
  ENCOUNTER_COOLDOWN: 3,
} as const;
