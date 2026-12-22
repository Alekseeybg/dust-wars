import type { DrugId } from 'types';

// A single-product headline draws its product when the story starts.
export interface MarketStory {
  headline: string;
  impact: number;
  products: DrugId[] | 'single' | 'all' | 'affordable';
  minimumDays?: number;
}

export const MARKET_STORIES = {
  dealer: {
    headline: 'A new dealer flooded the streets with {product}. Sellers are cutting prices.',
    impact: -0.32,
    products: 'single',
  },
  raid: {
    headline: 'Police raided several warehouses overnight. Stocks of {product} are running low.',
    impact: 0.32,
    products: 'single',
  },
  shipment: {
    headline: 'A shipment just landed. Weed, Hash and Speed are plentiful.',
    impact: -0.264,
    products: ['weed', 'hash', 'speed'],
  },
  supplier: {
    headline: 'A supplier has disappeared. Buyers are scrambling for {product}.',
    impact: 0.28,
    products: 'single',
  },
  clash: {
    headline:
      'A turf dispute has shut down several corners. Prices are rising across the neighborhood.',
    impact: 0.14,
    products: 'all',
  },
  festival: {
    headline: 'A street festival drew a crowd. Demand for Acid and Shrooms is up.',
    impact: 0.288,
    products: ['acid', 'shrooms'],
  },
  counterfeit: {
    headline: 'Counterfeit {product} is circulating. Buyers are backing off.',
    impact: -0.3,
    products: 'single',
  },
  transport: {
    headline: 'Freight delays have squeezed supplies of Coke, Heroin and Opium.',
    impact: 0.21,
    products: ['coke', 'heroin', 'opium'],
  },
  shortage: {
    headline: 'Street supplies of {product} have dried up. Buyers are offering a premium.',
    impact: 0.78,
    products: 'affordable',
    minimumDays: 2,
  },
  surplus: {
    headline: 'A surplus of {product} has reached the streets. Sellers are offering discounts.',
    impact: -0.456,
    products: 'affordable',
    minimumDays: 2,
  },
} satisfies Record<string, MarketStory>;

export type MarketStoryId = keyof typeof MARKET_STORIES;
