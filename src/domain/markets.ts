import { CITIES } from 'data/cities';
import { CONFIG } from 'data/config';
import { DRUGS, getDrug, productBalance } from 'data/drugs';
import { MARKET_STORIES, type MarketStory, type MarketStoryId } from 'data/marketStories';
import type { CityId, City, DistrictMarket, DrugId, GameState, MarketEvent } from 'types';
import { hashSeed, makeRng } from 'utils/rng';
import { clamp } from 'utils/math';
import { calculateMarket, effectiveFactors } from './pricing';

export function typicalDemand(city: City) {
  const multiplier = (id: DrugId) => city.demand[id] ?? 1;
  return DRUGS.filter((d) => multiplier(d.id) > 1)
    .sort((a, b) => multiplier(b.id) - multiplier(a.id))
    .slice(0, 2);
}

function interval(seed: number, city: City, cycle: number) {
  const random = makeRng(hashSeed('interval', seed, city.id, cycle));
  return (
    CONFIG.MARKET_MIN_DAYS +
    Math.floor(random() * (CONFIG.MARKET_MAX_DAYS - CONFIG.MARKET_MIN_DAYS + 1))
  );
}

function baseline(city: City, id: DrugId) {
  return (
    getDrug(id).basePrice *
    (1 + ((city.demand[id] ?? 1) - 1) * CONFIG.DEMAND_WEIGHT * productBalance(id).demand)
  );
}

// Use the saved epoch to seed districts when upgrading legacy saves.
export function createDistricts(seed: number, day: number, legacyEpoch = 0) {
  const districts = {} as GameState['districts'];
  for (const city of CITIES) {
    const factors = {} as DistrictMarket['factors'];
    for (const drug of DRUGS) {
      const random = makeRng(hashSeed(seed, legacyEpoch, city.id, drug.id));
      factors[drug.id] =
        baseline(city, drug.id) *
        (1 + (random() * 2 - 1) * drug.volatility * CONFIG.VOLATILITY_SCALE);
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

function rollStory(random: () => number, city: City): MarketEvent | null {
  const outer = ['longisland', 'staten', 'jersey', 'coney'].includes(city.id);
  if (random() >= (outer ? CONFIG.OUTER_MARKET_EVENT_CHANCE : CONFIG.MARKET_EVENT_CHANCE))
    return null;
  const ids = Object.keys(MARKET_STORIES) as MarketStoryId[];
  const id = ids[Math.floor(random() * ids.length)]!;
  const story: MarketStory = MARKET_STORIES[id];
  const minimum = story.minimumDays ?? 1;
  const duration = minimum + Math.floor(random() * (CONFIG.MARKET_MAX_EVENT_DAYS - minimum + 1));
  let products = story.products;
  if (products === 'single') products = [DRUGS[Math.floor(random() * DRUGS.length)]!.id];
  if (products === 'affordable') {
    const affordable = DRUGS.filter((drug) => drug.tier !== 'rare');
    products = [affordable[Math.floor(random() * affordable.length)]!.id];
  }
  if (products === 'all') products = DRUGS.map((drug) => drug.id);
  return { id, products, duration, remaining: duration };
}

function refreshPrices(city: City, market: DistrictMarket, random: () => number) {
  // Sample without replacement. Volatility bounds long-term movement.
  const pool = DRUGS.filter((drug) => !market.event?.products.includes(drug.id));
  const count = Math.min(
    pool.length,
    CONFIG.MARKET_MIN_PRODUCTS +
      Math.floor(random() * (CONFIG.MARKET_MAX_PRODUCTS - CONFIG.MARKET_MIN_PRODUCTS + 1)),
  );
  for (let i = 0; i < count; i++) {
    const drug = pool.splice(Math.floor(random() * pool.length), 1)[0]!;
    const base = baseline(city, drug.id);
    const old = market.factors[drug.id];
    const direction = random() < 0.5 + (base - old) / base ? 1 : -1;
    const step = CONFIG.MARKET_MAX_STEP * (0.5 + random() / 2);
    const limit = base * drug.volatility * CONFIG.VOLATILITY_SCALE;
    market.factors[drug.id] = clamp(old * (1 + direction * step), base - limit, base + limit);
  }
}

// Called once per elapsed day, including travel. No remote observations are recorded.
export function advanceMarkets(state: GameState) {
  const changed: CityId[] = [];
  const stories: { city: CityId; story: MarketStoryId | null; product?: DrugId }[] = [];
  for (const city of CITIES) {
    const market = state.districts[city.id];
    const due = market.nextRefresh <= state.day;
    const stock = state.supply[city.id];
    if (!due && !market.event && !stock) continue;
    const before = calculateMarket(city.id, market, state.supply);
    const previous = { ...effectiveFactors(market) };
    const active = market.event;
    if (active && --active.remaining === 0) market.event = null;
    if (due) {
      market.cycle++;
      market.nextRefresh = state.day + interval(state.seed, city, market.cycle);
      const random = makeRng(hashSeed('market', state.seed, city.id, market.cycle));
      if (!active) market.event = rollStory(random, city);
      refreshPrices(city, market, random);
    }
    if (stock) {
      for (const { id } of DRUGS) {
        const level = stock[id];
        if (level === undefined) continue;
        const remaining = (level - 1) * (1 - productBalance(id).recovery);
        if (Math.abs(remaining) < 0.002) delete stock[id];
        else stock[id] = 1 + remaining;
      }
      if (!Object.keys(stock).length) delete state.supply[city.id];
    }
    const after = calculateMarket(city.id, market, state.supply);
    if (!DRUGS.some(({ id }) => before.prices[id] !== after.prices[id])) continue;
    market.previous = previous;
    market.changedDay = state.day;
    if (!active && market.event)
      stories.push({ city: city.id, story: market.event.id, product: market.event.products[0]! });
    else if (active && !market.event)
      stories.push({
        city: city.id,
        story: null,
      });
    else if (due) changed.push(city.id);
  }
  return { changed, stories };
}
