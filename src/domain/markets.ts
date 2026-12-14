import { CITIES } from 'data/cities';
import { CONFIG } from 'data/config';
import { DRUGS, getDrug } from 'data/drugs';
import { MARKET_STORIES, type MarketStory, type MarketStoryId } from 'data/marketStories';
import type { City, DistrictMarket, DrugId, GameState, MarketEvent } from 'types';
import { hashSeed, makeRng } from 'utils/rng';
import { clamp } from 'utils/math';
import { calculateMarket, effectiveFactors } from './pricing';

function interval(seed: number, city: City, cycle: number) {
  const random = makeRng(hashSeed('interval', seed, city.id, cycle));
  return (
    CONFIG.MARKET_MIN_DAYS +
    Math.floor(random() * (CONFIG.MARKET_MAX_DAYS - CONFIG.MARKET_MIN_DAYS + 1))
  );
}

function baseline(city: City, id: DrugId) {
  return getDrug(id).basePrice * (city.demand[id] ?? 1);
}

// Reproduce the old snapshot on upgrade. New runs start at epoch zero.
export function createDistricts(seed: number, day: number, legacyEpoch = 0) {
  const districts = {} as GameState['districts'];
  for (const city of CITIES) {
    const factors = {} as DistrictMarket['factors'];
    for (const drug of DRUGS) {
      const random = makeRng(hashSeed(seed, legacyEpoch, city.id, drug.id));
      factors[drug.id] = baseline(city, drug.id) * (1 + (random() * 2 - 1) * drug.volatility);
    }
    districts[city.id] = {
      cycle: 0,
      nextRefresh: day + interval(seed, city, 0),
      changedDay: day,
      observedDay: null,
      factors,
      previous: null,
      event: null,
    };
  }
  return districts;
}

function rollStory(random: () => number): MarketEvent | null {
  if (random() >= CONFIG.MARKET_EVENT_CHANCE) return null;
  const ids = Object.keys(MARKET_STORIES) as MarketStoryId[];
  const id = ids[Math.floor(random() * ids.length)]!;
  const story: MarketStory = MARKET_STORIES[id];
  const duration = 1 + Math.floor(random() * CONFIG.MARKET_MAX_EVENT_DAYS);
  let products = story.products;
  if (products === 'single') products = [DRUGS[Math.floor(random() * DRUGS.length)]!.id];
  if (products === 'all') products = DRUGS.map((drug) => drug.id);
  return { id, products, duration, remaining: duration };
}

export function headline(event: MarketEvent) {
  return MARKET_STORIES[event.id].headline.replace('{product}', getDrug(event.products[0]!).name);
}

function refreshPrices(city: City, market: DistrictMarket, random: () => number) {
  // Sample without replacement. Volatility bounds long-term movement.
  const pool = DRUGS.filter((drug) => !market.event?.products.includes(drug.id));
  const count = Math.min(pool.length, 3 + Math.floor(random() * 4));
  for (let i = 0; i < count; i++) {
    const drug = pool.splice(Math.floor(random() * pool.length), 1)[0]!;
    const base = baseline(city, drug.id);
    const old = market.factors[drug.id];
    const direction = random() < 0.5 + (base - old) / base ? 1 : -1;
    const step = CONFIG.MARKET_MAX_STEP * (0.5 + random() / 2);
    const limit = base * drug.volatility;
    market.factors[drug.id] = clamp(old * (1 + direction * step), base - limit, base + limit);
  }
}

// Called once per elapsed day, including travel. No remote observations are recorded.
export function advanceMarkets(state: GameState) {
  const changed: string[] = [];
  const stories: { city: string; text: string }[] = [];
  for (const city of CITIES) {
    const market = state.districts[city.id];
    const due = market.nextRefresh <= state.day;
    if (!due && !market.event) continue;
    const before = calculateMarket(city.id, market, state.supply);
    const previous = { ...effectiveFactors(market) };
    const active = market.event;
    if (active && --active.remaining === 0) market.event = null;
    if (due) {
      market.cycle++;
      market.nextRefresh = state.day + interval(state.seed, city, market.cycle);
      const random = makeRng(hashSeed('market', state.seed, city.id, market.cycle));
      if (!active) market.event = rollStory(random);
      refreshPrices(city, market, random);
      if (market.cycle % CONFIG.SUPPLY_RESET_CYCLES === 0) delete state.supply[city.id];
    }
    const after = calculateMarket(city.id, market, state.supply);
    if (!DRUGS.some(({ id }) => before.prices[id] !== after.prices[id])) continue;
    market.previous = previous;
    market.changedDay = state.day;
    if (!active && market.event) stories.push({ city: city.name, text: headline(market.event) });
    else if (active && !market.event)
      stories.push({
        city: city.name,
        text: 'The disruption has ended. Trading is back to normal.',
      });
    else changed.push(city.name);
  }
  return { changed, stories };
}
